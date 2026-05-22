import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Search, Sparkles } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    instruction: "Press the mic button and speak your crop and district name",
    example: "Example: 'Potato in Agra' or 'Onion in Nashik'",
    listening: "Listening... Speak now",
    inputFallback: "Or type the crop and district here:",
    placeholderCrop: "Crop name (e.g. Potato)",
    placeholderDistrict: "District (e.g. Agra)",
    searchBtn: "Search"
  },
  hi: {
    instruction: "माइक बटन दबाएं और अपनी फसल और जिले का नाम बोलें",
    example: "जैसे: 'आगरा में आलू' या 'नासिक में प्याज'",
    listening: "सुन रहा हूँ... बोलिए",
    inputFallback: "या फसल और जिला यहाँ लिखें:",
    placeholderCrop: "फसल का नाम (उदा. आलू)",
    placeholderDistrict: "जिला (उदा. आगरा)",
    searchBtn: "खोजें"
  },
  gu: {
    instruction: "માઇક દબાવો અને તમારી ફસલ તેમજ જીલ્લાનું નામ બોલો",
    example: "જેમ કે: 'આણંદમાં ટામેટા' અથવા 'ગોંડલમાં ડુંગળી'",
    listening: "સાંભળી રહ્યો છું... બોલો",
    inputFallback: "અથવા ફસલ અને જીલ્લો અહીં લખો:",
    placeholderCrop: "ફસલનું નામ (દા.ત. બટાકા)",
    placeholderDistrict: "જીલ્લો (દા.ત. આણંદ)",
    searchBtn: "શોધો"
  },
  mr: {
    instruction: "माईक दाबा आणि तुमच्या शेतीमालाचे व जिल्ह्याचे नाव बोला",
    example: "उदा: 'नाशिकमध्ये कांदा' किंवा 'पुण्यात टोमॅटो'",
    listening: "ऐकत आहे... बोला",
    inputFallback: "किंवा पीक आणि जिल्हा येथे लिहा:",
    placeholderCrop: "पिकाचे नाव (उदा. कांदा)",
    placeholderDistrict: "जिल्हा (उदा. पुणे)",
    searchBtn: "शोधा"
  }
};

export default function VoiceInput({ lang, onResult }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [manualCrop, setManualCrop] = useState("");
  const [manualDistrict, setManualDistrict] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  const recognitionRef = useRef(null);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.hi;

  useEffect(() => {
    // Check browser compatibility for SpeechRecognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      
      // Select appropriate Indic language code for Chrome speech engine
      if (lang === 'gu') rec.lang = 'gu-IN';
      else if (lang === 'mr') rec.lang = 'mr-IN';
      else if (lang === 'en') rec.lang = 'en-IN';
      else rec.lang = 'hi-IN';

      rec.onstart = () => {
        setIsListening(true);
        setErrorMsg("");
      };

      rec.onresult = (event) => {
        const currentTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join("");
        setTranscript(currentTranscript);
      };

      rec.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === 'not-allowed') {
          setErrorMsg(lang === 'en' ? "Microphone permission denied. Please type manually." : "माइक की अनुमति नहीं है। कृपया मैन्युअल रूप से टाइप करें।");
        } else {
          setErrorMsg(lang === 'en' ? "Could not understand voice. Please try again." : "आवाज़ समझ नहीं आई। कृपया दोबारा प्रयास करें।");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      console.warn("Speech Recognition not supported in this browser.");
    }
  }, [lang]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setErrorMsg("यह ब्राउज़र वॉयस इनपुट का समर्थन नहीं करता है। कृपया नीचे लिखे विकल्प का उपयोग करें।");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setTranscript("");
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCrop && manualDistrict) {
      onResult({
        text: `${manualCrop} in ${manualDistrict}`,
        manual: true,
        crop: manualCrop.trim(),
        district: manualDistrict.trim()
      });
    }
  };

  // When speech successfully registers and completes listening, fire parser pipeline
  useEffect(() => {
    if (!isListening && transcript.trim().length > 1) {
      // Small timeout to allow user to see final transcript before processing
      const timeout = setTimeout(() => {
        onResult({ text: transcript, manual: false });
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isListening, transcript]);

  return (
    <div className="voice-section">
      <h2 className="mic-instruction">
        {isListening ? t.listening : t.instruction}
      </h2>
      
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '32px' }}>
        {t.example}
      </p>

      <div className={`mic-circle-outer ${isListening ? 'listening' : ''}`}>
        <div className="mic-pulse-ring-1"></div>
        <div className="mic-pulse-ring-2"></div>
        <button className="mic-button" onClick={toggleListening}>
          {isListening ? <Mic size={40} /> : <MicOff size={40} />}
        </button>
      </div>

      {isListening && (
        <div className="visualizer-container">
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
          <div className="visualizer-bar"></div>
        </div>
      )}

      <div className={`transcript-box ${transcript ? 'has-text' : ''}`}>
        {transcript || (isListening ? "Listening..." : "🌾 " + t.instruction)}
      </div>

      {errorMsg && (
        <div style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '20px', fontWeight: '500' }}>
          {errorMsg}
        </div>
      )}

      {/* Manual Input Fallback */}
      <div style={{ width: '100%', marginTop: '16px', borderTop: '1px solid rgba(15, 62, 38, 0.08)', paddingTop: '24px' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          <Search size={12} /> {t.inputFallback}
        </p>
        
        <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder={t.placeholderCrop}
              value={manualCrop}
              onChange={(e) => setManualCrop(e.target.value)}
              required
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(15, 62, 38, 0.12)',
                fontSize: '14px',
                fontFamily: 'inherit'
              }}
            />
            <input
              type="text"
              placeholder={t.placeholderDistrict}
              value={manualDistrict}
              onChange={(e) => setManualDistrict(e.target.value)}
              required
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(15, 62, 38, 0.12)',
                fontSize: '14px',
                fontFamily: 'inherit'
              }}
            />
          </div>
          
          <button
            type="submit"
            className="btn btn-secondary"
            style={{
              padding: '10px',
              fontSize: '13px',
              background: 'rgba(15, 62, 38, 0.03)',
              border: '1px solid rgba(15, 62, 38, 0.08)',
              color: 'var(--primary)'
            }}
          >
            <Sparkles size={14} style={{ color: 'var(--secondary)' }} /> {t.searchBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
