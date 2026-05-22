# AgriMandi

**Voice-first price intelligence & forecasting platform for Indian farmers.**

AgriMandi helps farmers compare mandi prices across nearby markets, compute freight-adjusted net realization, and forecast future commodity prices using on-device machine learning.

---

## Why AgriMandi

Indian farmers often sell produce based on local mandi price quotes, without a clear view of nearby market alternatives or transport costs. AgriMandi solves this with:

- **Voice-first input in regional languages** (Hindi, Gujarati, Marathi, English)
- **Freight-aware mandi ranking** that maximizes net farmer realization
- **14-day price forecasts** with actionable signals
- **Fast local inference** using Python, SQLite, and scikit-learn
- **Responsive React + Vite dashboard** for easy interaction

---

## Key Features

- **Voice-powered query parsing**: Uses a hybrid parser with offline phonetic matching and optional Google Gemini fallback.
- **Real-time mandi comparison**: Ranks mandis by net realization after deducting transport cost.
- **Multiple vehicle transport cost models**: Tractor, pickup, and heavy truck.
- **ML forecasting engine**: Recursive RandomForestRegressor for commodity price projection.
- **Accessible UI**: Custom glassmorphism styling, speech synthesis, and clean dashboard experience.

---

## Architecture

The repository is organized into:

- `backend/` - FastAPI service, ML model, parser, database logic, and data seeding utilities.
- `frontend/` - React app powered by Vite, voice input, market list, and forecast chart.
- `backend/agrimandi.db` - Local SQLite dataset used by the API.

### Core backend flow

1. Frontend sends voice transcript or query to the FastAPI backend.
2. Backend uses `parser.py` to extract commodity and district.
3. `database.py` retrieves today’s mandi prices from SQLite.
4. `geodata.py` calculates driving distances using Haversine-based mapping.
5. `forecaster.py` trains a local RandomForest and returns 14-day forecasts.

---

## API Endpoints

The backend exposes the following endpoints:

### Health check

- `GET /`
- Response: `{"status":"online","service":"AgriMandi API","version":"1.0.0"}`

### Parse voice transcript

- `POST /api/parse-voice`
- Payload:
  ```json
  {
    "text": "Onion price in Nashik",
    "lang": "hi"
  }
  ```
- Response includes parsed crop and district fields.

### Compare mandi prices

- `GET /api/mandi-comparison`
- Query parameters:
  - `crop` (e.g. `Onion`)
  - `district` (e.g. `Nashik`)
  - `vehicle` (`tractor`, `pickup`, or `truck`)

Example:

```http
GET /api/mandi-comparison?crop=Onion&district=Nashik&vehicle=tractor
```

Response includes a ranked list of nearby mandis with:

- market modal price
- transport cost per quintal
- net realization per quintal
- distance to the mandi

### Forecast commodity prices

- `GET /api/forecast`
- Query parameters:
  - `crop` (e.g. `Onion`)
  - `mandi` (e.g. `Lasalgaon APMC`)
  - `lang` (optional, default `hi`)

Example:

```http
GET /api/forecast?crop=Onion&mandi=Lasalgaon%20APMC&lang=hi
```

Response includes a 14-day forecast payload with predicted prices and actionable guidance.

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+ (or 3.10+)
- Git

### Backend setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Frontend setup

```powershell
cd frontend
npm install
```

---

## Run locally

### Start the backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Start the frontend

```powershell
cd frontend
npm run dev
```

Open the local URL shown by Vite in your browser.

---

## Recommended workflow

1. Start backend API server.
2. Start frontend development server.
3. Use voice input to ask for crop price and location.
4. Review mandi ranking and forecast chart.

---

## Development Notes

- `data_seeder.py` builds the initial historical dataset.
- `database.py` contains price lookup and query logic.
- `parser.py` contains crop/district extraction and fallback matching.
- `forecaster.py` trains a price model on the fly for forecasts.

---

## Project Status

This implementation is a prototype designed for rapid hackathon validation and local experimentation. It can be extended into a production-ready platform by adding:

- real mandi price API integration
- persistent managed database
- authentication and authorization
- cloud deployment pipeline
- mobile-friendly PWA support

---

## Repository

Hosted on GitHub:

`https://github.com/arpansingha7/AgriMandi`
