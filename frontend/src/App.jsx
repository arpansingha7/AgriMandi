import React, { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw, Languages, Info, Check, X, Edit, Loader, Compass } from 'lucide-react';
import LanguageSelect from './components/LanguageSelect';
import VoiceInput from './components/VoiceInput';
import MandiList from './components/MandiList';
import ForecastChart from './components/ForecastChart';

const BACKEND_URL = "http://127.0.0.1:8000";

const TRANSLATIONS = {
  en: {
    title: "AgriMandi",
    confirmTitle: "Confirm Details",
    confirmDesc: "We captured these details by voice. Is this correct?",
    cropLabel: "Crop:",
    districtLabel: "District:",
    confirmBtn: "Yes, View Rates",
    editBtn: "Edit / Change",
    backBtn: "Back",
    loadingText: "Loading market rates and forecast...",
    parsingText: "Understanding your voice...",
    placeholderCrop: "Crop name (e.g. Potato)",
    placeholderDistrict: "District (e.g. Agra)"
  },
  hi: {
    title: "कृषि मंडी",
    confirmTitle: "पुष्टि करें",
    confirmDesc: "आवाज़ से हमें यह मिला। क्या यह सही है?",
    cropLabel: "फसल:",
    districtLabel: "जिला:",
    confirmBtn: "हाँ, भाव देखें",
    editBtn: "सुधारें / बदलें",
    backBtn: "पीछे",
    loadingText: "मंडी दरें और पूर्वानुमान लोड हो रहा है...",
    parsingText: "आपकी आवाज़ समझ रहे हैं...",
    placeholderCrop: "फसल का नाम (उदा. आलू)",
    placeholderDistrict: "जिला (उदा. आगरा)"
  },
  gu: {
    title: "એગ્રી મંડી",
    confirmTitle: "પુષ્ટિ કરો",
    confirmDesc: "અમને વૉઇસ દ્વારા આ વિગતો મળી. શું તે સાચી છે?",
    cropLabel: "ફસલ:",
    districtLabel: "જીલ્લો:",
    confirmBtn: "હા, ભાવ જુઓ",
    editBtn: "સુધારો / બદલો",
    backBtn: "પાછા",
    loadingText: "બજાર ભાવો અને અનુમાન લોડ થઈ રહ્યું છે...",
    parsingText: "તમારો અવાજ સમજી રહ્યા છીએ...",
    placeholderCrop: "ફસલનું નામ (દા.ત. બટાકા)",
    placeholderDistrict: "જીલ્લો (દા.ત. આણંદ)"
  },
  mr: {
    title: "अॅग्री मंडी",
    confirmTitle: "खात्री करा",
    confirmDesc: "आम्हाला आवाजाद्वारे ही माहिती मिळाली. ती बरोबर आहे का?",
    cropLabel: "पीक:",
    districtLabel: "जिल्हा:",
    confirmBtn: "होय, दर पहा",
    editBtn: "बदला / दुरुस्त करा",
    backBtn: "मागे",
    loadingText: "बाजार भाव आणि अंदाज लोड होत आहे...",
    parsingText: "तुमचा आवाज समजून घेत आहोत...",
    placeholderCrop: "पिकाचे नाव (उदा. कांदा)",
    placeholderDistrict: "जिल्हा (उदा. पुणे)"
  }
};

export default function App() {
  const [lang, setLang] = useState(null);
  const [appState, setAppState] = useState("SPLASH"); // SPLASH, LISTENING, PARSING, CONFIRMING, DASHBOARD
  const [originalTranscript, setOriginalTranscript] = useState("");
  const [parsedCrop, setParsedCrop] = useState("");
  const [parsedDistrict, setParsedDistrict] = useState("");
  const [isEditingConfirm, setIsEditingConfirm] = useState(false);
  
  const [vehicle, setVehicle] = useState("tractor");
  const [mandiRankings, setMandiRankings] = useState([]);
  const [selectedMandi, setSelectedMandi] = useState("");
  const [forecastData, setForecastData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");

  const t = TRANSLATIONS[lang] || TRANSLATIONS.hi;

  // Handles Splash Screen Language Selection
  const handleLanguageSelect = (code) => {
    setLang(code);
    setAppState("LISTENING");
  };

  // Handles the resulting text from SpeechRecognition/Manual search
  const handleVoiceResult = async (payload) => {
    if (payload.manual) {
      setParsedCrop(payload.crop);
      setParsedDistrict(payload.district);
      setAppState("CONFIRMING");
      return;
    }

    setOriginalTranscript(payload.text);
    setAppState("PARSING");
    setLoadingMsg(t.parsingText);

    try {
      const response = await fetch(`${BACKEND_URL}/api/parse-voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: payload.text, lang: lang })
      });
      
      if (!response.ok) throw new Error("Voice parse failed");
      
      const data = await response.json();
      
      // Seed fallback default matches if NLP yields nulls
      setParsedCrop(data.parsed_crop || "Onion");
      setParsedDistrict(data.parsed_district || "Nashik");
      setAppState("CONFIRMING");
    } catch (error) {
      console.error(error);
      setParsedCrop("Onion");
      setParsedDistrict("Nashik");
      setAppState("CONFIRMING");
    }
  };

  // Triggers today's mandi comparison and initializes the dashboard
  const handleConfirmSubmit = async () => {
    setIsLoading(true);
    setLoadingMsg(t.loadingText);
    
    try {
      // 1. Fetch Mandi comparison cards
      const compRes = await fetch(
        `${BACKEND_URL}/api/mandi-comparison?crop=${encodeURIComponent(parsedCrop)}&district=${encodeURIComponent(parsedDistrict)}&vehicle=${vehicle}`
      );
      
      if (!compRes.ok) {
        throw new Error("No pricing data found for this combination");
      }
      
      const compData = await compRes.json();
      setMandiRankings(compData.mandi_rankings);
      
      // 2. Set default active selected mandi to the ranked #1 Best Realization APMC!
      const bestMandi = compData.mandi_rankings[0].mandi_name;
      setSelectedMandi(bestMandi);
      
      // 3. Fetch 14-day ML forecast for the Best APMC
      const foreRes = await fetch(
        `${BACKEND_URL}/api/forecast?crop=${encodeURIComponent(parsedCrop)}&mandi=${encodeURIComponent(bestMandi)}&lang=${lang}`
      );
      
      if (!foreRes.ok) throw new Error("Forecast failed");
      
      const foreData = await foreRes.json();
      setForecastData(foreData);
      
      setAppState("DASHBOARD");
    } catch (err) {
      alert(err.message || "Failed to load records. Check backend server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Re-ranks prices dynamically when vehicle configuration is toggled
  const handleVehicleChange = async (newVehicle) => {
    setVehicle(newVehicle);
    setIsLoading(true);
    
    try {
      const compRes = await fetch(
        `${BACKEND_URL}/api/mandi-comparison?crop=${encodeURIComponent(parsedCrop)}&district=${encodeURIComponent(parsedDistrict)}&vehicle=${newVehicle}`
      );
      
      if (!compRes.ok) throw new Error("Pricing refresh failed");
      
      const compData = await compRes.json();
      setMandiRankings(compData.mandi_rankings);
      
      // Retain selection if still in ranking, otherwise default to new #1
      const exists = compData.mandi_rankings.some(x => x.mandi_name === selectedMandi);
      if (!exists) {
        const bestMandi = compData.mandi_rankings[0].mandi_name;
        setSelectedMandi(bestMandi);
        
        // Refresh forecast for new #1
        const foreRes = await fetch(
          `${BACKEND_URL}/api/forecast?crop=${encodeURIComponent(parsedCrop)}&mandi=${encodeURIComponent(bestMandi)}&lang=${lang}`
        );
        if (foreRes.ok) {
          const foreData = await foreRes.json();
          setForecastData(foreData);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // Handles manual selection of other mandis from comparison cards
  const handleSelectMandi = async (mandiName) => {
    setSelectedMandi(mandiName);
    setIsLoading(true);
    
    try {
      const foreRes = await fetch(
        `${BACKEND_URL}/api/forecast?crop=${encodeURIComponent(parsedCrop)}&mandi=${encodeURIComponent(mandiName)}&lang=${lang}`
      );
      if (!foreRes.ok) throw new Error("Forecast refresh failed");
      
      const foreData = await foreRes.json();
      setForecastData(foreData);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (appState === "DASHBOARD") {
      setAppState("LISTENING");
      setMandiRankings([]);
      setForecastData(null);
    } else if (appState === "CONFIRMING") {
      setAppState("LISTENING");
    } else if (appState === "LISTENING") {
      setAppState("SPLASH");
      setLang(null);
    }
  };

  return (
    <div className="app-container">
      {/* Universal header banner */}
      <header className="app-header">
        <div className="app-logo">
          <div className="logo-icon">अ</div>
          <div className="logo-text">Agri<span>Mandi</span></div>
        </div>
        {lang && (
          <button 
            onClick={() => setAppState("SPLASH")}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}
          >
            <Languages size={14} />
            {lang.toUpperCase()}
          </button>
        )}
      </header>

      {/* Primary loading screen */}
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(255,255,255,0.85)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(4px)'
        }}>
          <Loader className="animate-spin" size={40} style={{ color: 'var(--secondary)', marginBottom: '16px' }} />
          <p style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '15px' }}>{loadingMsg}</p>
        </div>
      )}

      {/* State Router */}
      {appState === "SPLASH" && (
        <LanguageSelect onSelect={handleLanguageSelect} />
      )}

      {appState === "LISTENING" && (
        <>
          <button onClick={handleBack} className="btn btn-secondary" style={{ width: 'fit-content', padding: '6px 12px', fontSize: '12px', marginBottom: '20px' }}>
            <ArrowLeft size={12} /> {t.backBtn}
          </button>
          <VoiceInput lang={lang} onResult={handleVoiceResult} />
        </>
      )}

      {appState === "PARSING" && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
          <RefreshCw className="animate-spin" size={40} style={{ color: 'var(--secondary)', marginBottom: '16px' }} />
          <p style={{ fontWeight: '500', color: 'var(--primary)' }}>{t.parsingText}</p>
        </div>
      )}

      {appState === "CONFIRMING" && (
        <div className="glass-card" style={{ animation: 'fadeIn 0.4s ease-out' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>{t.confirmTitle}</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>{t.confirmDesc}</p>

          <div className="glass-card parsed-card" style={{ background: 'white', marginBottom: '24px' }}>
            {isEditingConfirm ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>{t.cropLabel}</label>
                  <input
                    type="text"
                    value={parsedCrop}
                    onChange={(e) => setParsedCrop(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid rgba(15, 62, 38, 0.12)',
                      fontSize: '14px',
                      marginTop: '4px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>{t.districtLabel}</label>
                  <input
                    type="text"
                    value={parsedDistrict}
                    onChange={(e) => setParsedDistrict(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid rgba(15, 62, 38, 0.12)',
                      fontSize: '14px',
                      marginTop: '4px'
                    }}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="parsed-field">
                  <span className="parsed-label">{t.cropLabel}</span>
                  <span className="parsed-val">{parsedCrop}</span>
                </div>
                <div className="parsed-field">
                  <span className="parsed-label">{t.districtLabel}</span>
                  <span className="parsed-val">{parsedDistrict}</span>
                </div>
              </>
            )}
          </div>

          <div className="btn-group">
            <button className="btn btn-secondary" onClick={() => setIsEditingConfirm(!isEditingConfirm)}>
              <Edit size={16} /> {isEditingConfirm ? "Done" : t.editBtn}
            </button>
            <button className="btn btn-primary" onClick={handleConfirmSubmit}>
              <Check size={16} /> {t.confirmBtn}
            </button>
          </div>
          
          <button onClick={handleBack} className="btn btn-secondary" style={{ width: '100%', marginTop: '12px', padding: '12px' }}>
            {t.backBtn}
          </button>
        </div>
      )}

      {appState === "DASHBOARD" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.5s ease-out' }}>
          {/* Back search navigation */}
          <button onClick={handleBack} className="btn btn-secondary" style={{ width: 'fit-content', padding: '6px 12px', fontSize: '12px' }}>
            <ArrowLeft size={12} /> Search Again
          </button>

          {/* Mandi re-ranked list comparison */}
          <MandiList
            rankings={mandiRankings}
            selectedMandi={selectedMandi}
            onSelectMandi={handleSelectMandi}
            vehicle={vehicle}
            onVehicleChange={handleVehicleChange}
            lang={lang}
          />

          {/* ML Vector Time-Series Forecast Chart & Recommendation read-out */}
          {forecastData && (
            <ForecastChart
              forecastData={forecastData}
              lang={lang}
            />
          )}
        </div>
      )}
    </div>
  );
}
