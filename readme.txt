================================================================================
                     AGRIMANDI - AI PRESENTATION GENERATOR
================================================================================

Copy and paste the entire prompt below into any AI LLM (such as Google Gemini,
Claude, or ChatGPT) to automatically generate a professional, slide-by-slide
PowerPoint presentation (PPT) outline, complete with speaker notes and bullet points.

--------------------------------------------------------------------------------
Copy From Here:
--------------------------------------------------------------------------------
You are an expert Pitch Deck Designer and Business Presentation Consultant. Your goal is to generate a comprehensive, highly persuasive, slide-by-slide PowerPoint presentation (PPT) blueprint for "AgriMandi", a voice-first AI price intelligence platform for Indian farmers. 

The presentation must look professional, technically sound, and extremely appealing to hackathon judges, agricultural researchers, and potential investors.

Structure your response into:
1. SLIDE TITLE
2. VISUAL LAYOUT & CHART DIRECTIONS (What graphic, icon, or diagram goes on the slide)
3. SLIDE CONTENT BULLET POINTS (Concise, high-impact data points)
4. SPEAKER NOTES (The detailed script the presenter should read aloud)

---

### PRESENTATION BLUEPRINT INSTRUCTIONS & CONTEXT

#### 1. Core Stacks and Architecture Used
*   **Backend**: Python FastAPI, Uvicorn, SQLite database.
*   **Machine Learning**: On-the-fly trained Scikit-learn RandomForestRegressor, Pandas, Numpy, Math.
*   **Frontend**: React (Vite), Lucide-React icons, 100% custom Vanilla CSS (Sleek Glassmorphism design system).
*   **NLP Parser**: Speech Recognition (Hindi, Gujarati, Marathi, English) + Hybrid parser (offline phonetic dictionary matchers + online Google Gemini Flash API fallback).
*   **Data Visualization**: Pure Vector SVG-generated dynamic time-series forecasts with expanding confidence interval shading.
*   **Speech Synthesis**: Native HTML5 Web Speech Text-to-Speech (TTS) reading advice aloud in regional accents.

#### 2. Directory Tree
```text
AgriMandi/
├── backend/
│   ├── main.py (FastAPI application mapping all endpoints)
│   ├── database.py (SQLite price query models)
│   ├── geodata.py (Haversine coordinates calculator for 18 district hubs)
│   ├── parser.py (Hybrid phonetic & Gemini transcript parser)
│   ├── forecaster.py (Out-of-sample Random Forest regressor with bounds)
│   ├── data_seeder.py (Generates 3 years of daily seasonal histories, 118k records)
│   └── agrimandi.db (Local SQLite file)
└── frontend/
    ├── src/
    │   ├── App.jsx (React dashboard state router)
    │   ├── index.css (Custom glassmorphic agrarian styling sheet)
    │   └── components/
    │       ├── LanguageSelect.jsx (Sleek splash language selector)
    │       ├── VoiceInput.jsx (Pulsing mic recorder & voice captures)
    │       ├── MandiList.jsx (Transport freight cost rerankers)
    │       └── ForecastChart.jsx (SVG Chart & Speech Synthesis announcer)
    └── index.html (SEO-optimized entry point)
```

---

### SLIDE-BY-SLIDE PRESENTATION OUTLINE

Please output the slide blueprint following this structured sequence:

#### Slide 1: Cover & Intro
*   **Title**: AgriMandi
*   **Subtitle**: Voice-First Price Intelligence & Forecast Platform for Indian Farmers
*   **Visual**: A premium dark forest green slide with a clean glassmorphic card overlay, a glowing microphone icon, and the tagline "Know the right price and forecast of your crop by voice command."

#### Slide 2: The Heart of the Problem
*   **The Pain Point**: The Information Asymmetry Gap.
*   **Context**: India has 140 million farm households. Most sell at a loss to local middlemen because they lack access to real-time price comparisons across distant markets.
*   **The Loss**: Suppressed selling prices cost Indian farmers ₹1-2 Lakh Crore annually in lost payouts. 
*   **The UX Barrier**: Current government platforms (Agmarknet, eNAM) are text-heavy, complex, and lack localized audio interfaces, alienating non-literate or regional farmers.

#### Slide 3: The Solution - AgriMandi
*   **Key Pillar 1: Voice-First Native NLP**: Just speak to the app in your regional language (Hindi, Gujarati, Marathi, English).
*   **Key Pillar 2: Freight-Adjusted Mandi Comparison**: Reranks nearest markets by *Net Realization* (Mandi price minus exact freight cost) instead of raw market price.
*   **Key Pillar 3: Machine Learning Time-Series Forecaster**: Provides 14-day price projections with confidence bounds and smart action alerts ("Sell Now", "Wait & Hold").

#### Slide 4: Multi-Lingual Hybrid Voice NLP
*   **Speech-to-Text**: Chrome's webkitSpeechRecognition capturing regional dialects.
*   **Phonetic Dictionary Matching (Offline-First)**: Parses regional synonyms (e.g. "aloo" / "bataka" / "batata" to Potato; "kanda" / "dungri" to Onion) completely offline with zero latency.
*   **Gemini AI Fallback (Online)**: Integrates Google Gemini 2.5 Flash to semantically parse complex, colloquial sentences if internet is available.

#### Slide 5: Real-Time Freight Realization Model
*   **The Formula**: Net Realization = Market Modal Price - (Distance * Vehicle Transport Rate).
*   **Geospatial Coordination**: Utilizes a highly precise Haversine distance formula to calculate absolute roadway kilometers between the farmer's district center and nearest mandi hubs.
*   **Vehicle Cost Selectors**: Dynamic frontend selectors that let farmers choose their actual shipping vehicle (Tractor Trolley @ ₹2.5/km, Pick-up @ ₹4.0/km, Heavy Truck @ ₹1.5/km) and immediately updates rankings.

#### Slide 6: The Machine Learning Predictor
*   **Algorithm**: On-the-fly trained RandomForestRegressor.
*   **Features Engine**: Feeds 8 rolling features (price lag 1/2/7/14, 7-day rolling mean, month, day of week, and volume lag 1).
*   **Recursive Forecasting**: Performs iterative out-of-sample multi-step forecasts for a 14-day horizon.
*   **Uncertainty Bounds**: Generates statistical confidence interval bands that widen as they project further into the future.

#### Slide 7: Technical Stack & Architecture
*   **Core Systems Diagram**: Detail how Frontend React communicates with Python FastAPI, which queries SQLite, feeds NumPy arrays into Scikit-learn, and returns JSON payloads.
*   **Directory Integrity**: Show the organized directory structure of the code, illustrating a beautifully decoupled codebase built for rapid deployments.

#### Slide 8: Why AgriMandi is a Game-Changer
*   **Zero-Latency Resilience**: Fully operational locally, defaulting to robust offline-first phonetic matchers.
*   **Premium Visual Design**: Premium glassmorphic styles, micro-animations, and fluid transitions that feel extremely high-end.
*   **Farmer Inclusivity**: Real-time localized voice synthesizers read market actions aloud to the farmer, completely bypassing literacy hurdles.
--------------------------------------------------------------------------------
