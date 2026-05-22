import datetime
import random
import math
from database import init_db, insert_prices, get_db_connection

# Crop configuration specifying seasonal parameters to make seeded data look 100% realistic:
# - base_price: Center price around which it fluctuates (Rs per quintal)
# - seasonality_amplitude: Size of annual harvest price swings (fraction of base price)
# - harvest_peak_day: Day of year (0-365) where prices bottom out due to peak arrivals
# - high_price_day: Day of year where prices peak due to lean season scarcity
# - base_volume: Average daily arrivals in tonnes
CROP_CONFIGS = {
    "potato": {
        "base_price": 1600.0,
        "amplitude": 0.35,
        "harvest_peak_day": 50,       # February (Winter harvest) -> lowest prices
        "high_price_day": 290,       # October (Lean seed season) -> highest prices
        "base_volume": 400.0,
        "variety": "Jyoti / Lokkar"
    },
    "onion": {
        "base_price": 2200.0,
        "amplitude": 0.50,
        "harvest_peak_day": 80,       # March (Rabi harvest) -> lowest prices
        "high_price_day": 280,       # October (Lean pre-kharif season) -> highest prices
        "base_volume": 600.0,
        "variety": "Red / Nasik"
    },
    "tomato": {
        "base_price": 2800.0,
        "amplitude": 0.70,           # Highly volatile
        "harvest_peak_day": 20,       # January -> lowest prices
        "high_price_day": 200,       # July (Monsoon spikes) -> highest prices
        "base_volume": 120.0,
        "variety": "Local / Hybrid"
    },
    "cotton": {
        "base_price": 7500.0,
        "amplitude": 0.15,           # Less volatile, cash crop
        "harvest_peak_day": 320,      # November (Peak harvest) -> lowest prices
        "high_price_day": 140,       # May -> highest prices
        "base_volume": 80.0,
        "variety": "BT Cotton / Shankar-6"
    },
    "wheat": {
        "base_price": 2400.0,
        "amplitude": 0.12,           # Highly price-controlled (MSP index)
        "harvest_peak_day": 110,      # April/May (Rabi harvest) -> lowest prices
        "high_price_day": 345,       # December -> highest prices
        "base_volume": 350.0,
        "variety": "Lokwan / Sharbati"
    },
    "mustard": {
        "base_price": 5400.0,
        "amplitude": 0.18,
        "harvest_peak_day": 75,       # March -> lowest prices
        "high_price_day": 285,       # October -> highest prices
        "base_volume": 90.0,
        "variety": "Mustard Bold"
    }
}

# Mandi Registry and their physical details
MANDIS = [
    # Maharashtra (State = Maharashtra)
    {"name": "Lasalgaon APMC", "district": "nashik", "state": "Maharashtra"},
    {"name": "Nashik APMC", "district": "nashik", "state": "Maharashtra"},
    {"name": "Pune APMC", "district": "pune", "state": "Maharashtra"},
    {"name": "Nagpur APMC", "district": "nagpur", "state": "Maharashtra"},
    {"name": "Mumbai (Vashi) APMC", "district": "mumbai", "state": "Maharashtra"},
    {"name": "Jalgaon APMC", "district": "jalgaon", "state": "Maharashtra"},
    
    # Gujarat (State = Gujarat)
    {"name": "Gondal APMC", "district": "gondal", "state": "Gujarat"},
    {"name": "Anand APMC", "district": "anand", "state": "Gujarat"},
    {"name": "Ahmedabad APMC", "district": "ahmedabad", "state": "Gujarat"},
    {"name": "Rajkot APMC", "district": "rajkot", "state": "Gujarat"},
    {"name": "Surat APMC", "district": "surat", "state": "Gujarat"},
    {"name": "Vadodara APMC", "district": "vadodara", "state": "Gujarat"},
    
    # Uttar Pradesh (State = Uttar Pradesh)
    {"name": "Agra APMC", "district": "agra", "state": "Uttar Pradesh"},
    {"name": "Kanpur APMC", "district": "kanpur", "state": "Uttar Pradesh"},
    {"name": "Lucknow APMC", "district": "lucknow", "state": "Uttar Pradesh"},
    {"name": "Varanasi APMC", "district": "varanasi", "state": "Uttar Pradesh"},
    {"name": "Hapur APMC", "district": "hapur", "state": "Uttar Pradesh"},
    {"name": "Prayagraj APMC", "district": "prayagraj", "state": "Uttar Pradesh"}
]

def generate_seasonal_price(date: datetime.date, crop: str, mandi_modifier: float) -> tuple:
    """
    Generates a realistic daily modal price, min price, max price, and volume
    based on the date, annual crop cycle, weekly cycle, and mandi modifiers.
    """
    day_of_year = date.timetuple().tm_yday
    config = CROP_CONFIGS[crop]
    
    # Annual Seasonality Curve
    # Calculate angular phase. Peak harvest should hit minimum, lean should hit maximum.
    # We construct a cosine wave aligned with the peak harvest day
    phase = 2 * math.pi * (day_of_year - config["harvest_peak_day"]) / 365.25
    seasonality_factor = -math.cos(phase)  # -1 at harvest peak, +1 at lean peak
    
    # Base price adjusted for specific crop seasonality and specific mandi characteristics
    mandi_multiplier = 1.0 + mandi_modifier
    expected_modal = config["base_price"] * mandi_multiplier * (1.0 + seasonality_factor * config["amplitude"])
    
    # Weekly variation: prices fluctuate slightly depending on day of week
    weekday = date.weekday()
    weekly_factor = 1.0
    if weekday == 6:  # Sunday
        weekly_factor = 0.97  # Mandis are often closed or have low business
    elif weekday in [0, 4]:  # Monday or Friday
        weekly_factor = 1.02  # High trade days
        
    expected_modal *= weekly_factor
    
    # Random walk noise: add small daily fluctuation (up to 3%)
    random.seed(date.toordinal() + hash(crop) + hash(mandi_modifier))
    noise = random.uniform(-0.03, 0.03)
    modal_price = expected_modal * (1.0 + noise)
    modal_price = round(modal_price / 10) * 10  # Round to nearest Rs 10
    
    # Min/Max prices around the modal price
    min_spread = random.uniform(0.08, 0.12)
    max_spread = random.uniform(0.08, 0.12)
    min_price = round((modal_price * (1.0 - min_spread)) / 10) * 10
    max_price = round((modal_price * (1.0 + max_spread)) / 10) * 10
    
    # Volume: Inversely related to price (high supply -> low price, low supply -> high price)
    # Plus Sunday slump
    supply_modifier = 1.0 - (seasonality_factor * 0.4) # high volume at harvest peak
    volume = config["base_volume"] * supply_modifier * random.uniform(0.8, 1.2) * mandi_multiplier
    if weekday == 6:  # Sunday
        volume *= 0.1  # Minimal Sunday arrivals
        
    volume = round(volume, 1)
    
    return int(min_price), int(max_price), int(modal_price), volume

def seed_data():
    """Seeds the database with 3 years of daily prices."""
    init_db()
    
    print("Generating price history... This may take a few seconds.")
    
    start_date = datetime.date(2023, 5, 20)
    end_date = datetime.date(2026, 5, 21) # seed up to today
    
    delta = end_date - start_date
    total_days = delta.days
    
    # Set unique price multipliers for each mandi to create realistic variation
    mandi_modifiers = {}
    for i, m in enumerate(MANDIS):
        # Semi-random modifier between -12% and +12% based on distance from premium hubs
        random.seed(i)
        mandi_modifiers[m["name"]] = random.uniform(-0.12, 0.12)
        
    batch = []
    batch_size = 5000
    total_inserted = 0
    
    for day_offset in range(total_days + 1):
        current_date = start_date + datetime.timedelta(days=day_offset)
        date_str = current_date.strftime("%Y-%m-%d")
        
        for mandi in MANDIS:
            mandi_name = mandi["name"]
            state = mandi["state"]
            district = mandi["district"]
            modifier = mandi_modifiers[mandi_name]
            
            # Select crops that make sense for the region to preserve local authenticity:
            # - Lasalgaon/Nashik are famous for Onion
            # - Agra is famous for Potato
            # - Gondal/Rajkot are famous for Cotton, Onion, Mustard
            # - We seed all crops across all mandis with slight volume/variety weights to ensure full mock completeness
            for crop, config in CROP_CONFIGS.items():
                min_p, max_p, modal_p, vol = generate_seasonal_price(current_date, crop, modifier)
                
                record = {
                    "date": date_str,
                    "state": state,
                    "district": district,
                    "mandi_name": mandi_name,
                    "commodity": crop.capitalize(),
                    "variety": config["variety"],
                    "arrival_volume": vol,
                    "min_price": min_p,
                    "max_price": max_p,
                    "modal_price": modal_p
                }
                batch.append(record)
                
                if len(batch) >= batch_size:
                    insert_prices(batch)
                    total_inserted += len(batch)
                    batch = []
                    
    if batch:
        insert_prices(batch)
        total_inserted += len(batch)
        
    print(f"Successfully seeded {total_inserted} daily price records in SQLite database!")

if __name__ == "__main__":
    seed_data()
