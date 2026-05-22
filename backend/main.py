import os
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from database import init_db, get_today_prices
from parser import parse_voice_transcript
from geodata import get_distance_to_mandi
from forecaster import train_and_forecast

app = FastAPI(title="AgriMandi API", description="AI Mandi price intelligence platform for Indian farmers.")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits all origins for easy hackathon and local deployment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Vehicle transport rates (Rs per quintal per kilometer)
VEHICLE_RATES = {
    "tractor": 2.5,        # Tractor Trolley - cheap local
    "pickup": 4.0,         # Tempo / Chhota Hathi - fast, medium cost
    "truck": 1.5           # Heavy Commercial Truck - very cheap for bulk, long-range
}

class VoiceRequest(BaseModel):
    text: str
    lang: str = "hi"

@app.on_event("startup")
def startup_event():
    """Initializes the database and seeds it if database file doesn't exist or is empty."""
    from database import DB_PATH
    db_exists = os.path.exists(DB_PATH)
    
    init_db()
    
    if not db_exists:
        print("Database not found. Seeding initial historical data...")
        from data_seeder import seed_data
        try:
            seed_data()
        except Exception as e:
            print(f"Error during automatic seeding: {e}")
    else:
        # Check if database has records
        import sqlite3
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM mandi_prices")
        count = cursor.fetchone()[0]
        conn.close()
        if count == 0:
            print("Database table empty. Seeding initial historical data...")
            from data_seeder import seed_data
            seed_data()

@app.get("/")
def read_root():
    return {"status": "online", "service": "AgriMandi API", "version": "1.0.0"}

@app.post("/api/parse-voice")
def parse_voice(payload: VoiceRequest):
    """
    Parses a raw speech-to-text transcript into a structured commodity and district.
    Uses Gemini API if available, falls back to local fuzzy matcher.
    """
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Voice transcript cannot be empty.")
        
    result = parse_voice_transcript(payload.text)
    return {
        "original_transcript": payload.text,
        "language": payload.lang,
        "parsed_crop": result["crop"],
        "parsed_district": result["district"]
    }

@app.get("/api/mandi-comparison")
def get_mandi_comparison(
    crop: str = Query(..., description="Crop/Commodity name (e.g. Onion, Potato, Tomato)"),
    district: str = Query(..., description="Farmer's home district center (e.g. Anand, Nashik, Agra)"),
    vehicle: str = Query("tractor", description="Vehicle type: 'tractor', 'pickup', or 'truck'")
):
    """
    Fetches today's prices in the three nearest mandis for the given crop,
    computes exact transport costs, and ranks them by net farmer realization.
    """
    crop_std = crop.strip().capitalize()
    district_std = district.strip().lower()
    
    if vehicle not in VEHICLE_RATES:
        vehicle = "tractor"
        
    rate_per_km = VEHICLE_RATES[vehicle]
    
    # Query today's prices
    prices = get_today_prices(crop_std, district_std)
    
    if not prices:
        raise HTTPException(
            status_code=404, 
            detail=f"No active market prices found for commodity '{crop_std}' near district '{district_std.capitalize()}'."
        )
        
    comparison_cards = []
    
    for row in prices:
        mandi_name = row["mandi_name"]
        
        # Compute distance to mandi
        distance = get_distance_to_mandi(district_std, mandi_name)
        
        # Calculate transport cost per quintal
        transport_cost = round(distance * rate_per_km, 1)
        
        # Compute net realization (Mandi Modal Price - Transport Cost)
        net_realization = round(row["modal_price"] - transport_cost, 1)
        
        comparison_cards.append({
            "mandi_name": mandi_name,
            "district": row["district"].capitalize(),
            "state": row["state"],
            "variety": row["variety"],
            "arrival_volume": row["arrival_volume"],
            "min_price": int(row["min_price"]),
            "max_price": int(row["max_price"]),
            "modal_price": int(row["modal_price"]),
            "distance_km": distance,
            "transport_cost_per_q": transport_cost,
            "net_realization_per_q": net_realization
        })
        
    # Rank cards by net realization (highest payout to the farmer first!)
    comparison_cards = sorted(comparison_cards, key=lambda x: x["net_realization_per_q"], reverse=True)
    
    return {
        "crop": crop_std,
        "district": district_std.capitalize(),
        "vehicle_type": vehicle,
        "rate_per_km_q": rate_per_km,
        "mandi_rankings": comparison_cards
    }

@app.get("/api/forecast")
def get_price_forecast(
    crop: str = Query(..., description="Commodity (e.g. Onion, Potato, Tomato)"),
    mandi: str = Query(..., description="APMC Mandi name (e.g. Lasalgaon APMC, Agra APMC)"),
    lang: str = Query("hi", description="Language code: 'hi', 'gu', 'mr', or 'en'")
):
    """
    Trains an ML forecaster on history for the crop-mandi pair,
    and returns a 14-day forecast with action recommendations.
    """
    crop_std = crop.strip().capitalize()
    
    # Mandi coordinates keys are always lowercase for matching
    mandi_std = mandi.strip()
    
    try:
        forecast_payload = train_and_forecast(crop_std, mandi_std, lang)
        return forecast_payload
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Forecasting service encountered an error for {crop_std} at {mandi_std}: {e}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
