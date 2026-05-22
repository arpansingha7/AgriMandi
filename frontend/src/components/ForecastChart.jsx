import React, { useState, useEffect } from 'react';
import { LineChart, Calendar, VolumeX, Volume2, ShieldAlert } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    chartTitle: "14-Day Mandi Price Forecast",
    historyLegend: "Past Days",
    forecastLegend: "Forecast (Expected)",
    confidenceLegend: "Confidence Interval",
    today: "Today",
    days14: "14 Days Later",
    speakBtn: "Listen to Advice"
  },
  hi: {
    chartTitle: "14-दिन का मंडी भाव पूर्वानुमान",
    historyLegend: "बीते दिन",
    forecastLegend: "पूर्वानुमान (अनुमान)",
    confidenceLegend: "संभावित सीमा",
    today: "आज",
    days14: "14 दिन बाद",
    speakBtn: "आवाज़ में सुनें"
  },
  gu: {
    chartTitle: "14-દિવસ બજાર ભાવી અનુમાન",
    historyLegend: "ભૂતકાળના દિવસો",
    forecastLegend: "અનુમાનિત ભાવો",
    confidenceLegend: "સંભવિત મર્યાદા",
    today: "આજે",
    days14: "14 દિવસ પછી",
    speakBtn: "અવાજ સાંભળો"
  },
  mr: {
    chartTitle: "14-दिवसांचा बाजार अंदाज",
    historyLegend: "मागील दिवस",
    forecastLegend: "अंदाजित दर",
    confidenceLegend: "संभाव्य मर्यादा",
    today: "आज",
    days14: "14 दिवसांनंतर",
    speakBtn: "आवाज ऐका"
  }
};

export default function ForecastChart({ forecastData, lang }) {
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.hi;

  const {
    commodity,
    mandi,
    today_price,
    forecast_price_7d,
    price_change_7d,
    price_change_percent_7d,
    recommendation_code,
    recommendation,
    explanation,
    history,
    forecast
  } = forecastData;

  // Web Speech Synthesis logic for voice readout
  const speakRecommendation = () => {
    if ('speechSynthesis' in window) {
      if (isPlayingVoice) {
        window.speechSynthesis.cancel();
        setIsPlayingVoice(false);
        return;
      }

      // Format text to read out clearly
      let speechText = "";
      if (lang === 'en') {
        const cleanExplanation = explanation
          .replace(/₹/g, "Rupees ")
          .replace(/-/g, "minus ");
        speechText = `For ${commodity} in ${mandi}, our advice is: ${recommendation}. ${cleanExplanation}`;
      } else {
        const cleanExplanation = explanation
          .replace(/₹/g, "रुपये ")
          .replace(/-/g, "माइनस ");
        speechText = `${commodity} के लिए ${mandi} में हमारी सलाह है: ${recommendation}। ${cleanExplanation}`;
      }
      
      const utterance = new SpeechSynthesisUtterance(speechText);
      
      // Set language code
      if (lang === 'gu') utterance.lang = 'gu-IN';
      else if (lang === 'mr') utterance.lang = 'mr-IN';
      else if (lang === 'en') utterance.lang = 'en-IN';
      else utterance.lang = 'hi-IN';

      // Set voice properties
      utterance.rate = 0.9;
      utterance.pitch = 1.0;

      utterance.onend = () => {
        setIsPlayingVoice(false);
      };

      utterance.onerror = () => {
        setIsPlayingVoice(false);
      };

      setIsPlayingVoice(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Voice readout not supported in this browser.");
    }
  };

  // Stop speaking if component unmounts
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // --- SVG Chart Calculations ---
  // Combine history and forecast to build a single plotting frame
  const combined = [...history, ...forecast];
  const prices = combined.map(item => item.modal_price);
  const lowerBounds = combined.map(item => item.lower_bound || item.modal_price);
  const upperBounds = combined.map(item => item.upper_bound || item.modal_price);

  const minPrice = Math.min(...lowerBounds) * 0.95;
  const maxPrice = Math.max(...upperBounds) * 1.05;
  const priceRange = maxPrice - minPrice;

  // Chart SVG Canvas specifications
  const width = 400;
  const height = 180;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 25;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const getX = (index) => paddingLeft + (index / (combined.length - 1)) * chartWidth;
  const getY = (price) => height - paddingBottom - ((price - minPrice) / priceRange) * chartHeight;

  // Build SVG Path for History Line (solid)
  let historyPath = "";
  history.forEach((item, index) => {
    const x = getX(index);
    const y = getY(item.modal_price);
    if (index === 0) historyPath += `M ${x} ${y}`;
    else historyPath += ` L ${x} ${y}`;
  });

  // Build SVG Path for Forecast Line (dashed)
  // Starts at the last history point
  let forecastPath = "";
  const historyLen = history.length;
  forecast.forEach((item, index) => {
    const totalIndex = historyLen - 1 + index;
    const x = getX(totalIndex);
    const y = getY(item.modal_price);
    if (index === 0) {
      // Connect to last history point
      const lastHistX = getX(historyLen - 1);
      const lastHistY = getY(history[historyLen - 1].modal_price);
      forecastPath += `M ${lastHistX} ${lastHistY} L ${x} ${y}`;
    } else {
      forecastPath += ` L ${x} ${y}`;
    }
  });

  // Build SVG Path for Confidence Interval Shaded Area (polygon)
  let areaPath = "";
  // Draw top boundary forward
  forecast.forEach((item, index) => {
    const totalIndex = historyLen - 1 + index;
    const x = getX(totalIndex);
    const y = getY(item.upper_bound);
    if (index === 0) {
      const lastHistX = getX(historyLen - 1);
      const lastHistY = getY(history[historyLen - 1].modal_price);
      areaPath += `M ${lastHistX} ${lastHistY} L ${x} ${y}`;
    } else {
      areaPath += ` L ${x} ${y}`;
    }
  });
  // Draw bottom boundary backward
  for (let index = forecast.length - 1; index >= 0; index--) {
    const totalIndex = historyLen - 1 + index;
    const x = getX(totalIndex);
    const y = getY(forecast[index].lower_bound);
    areaPath += ` L ${x} ${y}`;
  }
  // Close polygon at start
  const firstHistX = getX(historyLen - 1);
  const firstHistY = getY(history[historyLen - 1].modal_price);
  areaPath += ` L ${firstHistX} ${firstHistY} Z`;

  // Draw simple horizontal grid lines
  const gridLines = [];
  const gridCount = 3;
  for (let i = 0; i <= gridCount; i++) {
    const ratio = i / gridCount;
    const priceValue = minPrice + ratio * priceRange;
    const y = getY(priceValue);
    gridLines.push({ y, priceValue: Math.round(priceValue) });
  }

  // Markers
  const todayX = getX(historyLen - 1);
  const todayY = getY(today_price);
  const endX = getX(combined.length - 1);
  const endY = getY(forecast[forecast.length - 1].modal_price);

  return (
    <div style={{ marginTop: '24px' }}>
      <h3 className="section-title">
        <Calendar size={18} style={{ color: 'var(--secondary)' }} />
        {t.chartTitle}
      </h3>

      {/* Recommendation Panel */}
      <div className="glass-card rec-card">
        <div className="rec-badge-container">
          <span className={`rec-badge ${recommendation_code}`}>
            <ShieldAlert size={16} />
            {recommendation}
          </span>

          <button 
            className={`rec-voice-btn ${isPlayingVoice ? 'playing' : ''}`}
            onClick={speakRecommendation}
            title={t.speakBtn}
          >
            {isPlayingVoice ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>

        <p className="rec-text">
          <strong>{commodity} ({mandi}):</strong> {explanation}
        </p>
      </div>

      {/* Beautiful Vector SVG Chart */}
      <div className="chart-container">
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
          {/* Grid lines & Y Axis labels */}
          {gridLines.map((line, idx) => (
            <g key={idx}>
              <line
                x1={paddingLeft}
                y1={line.y}
                x2={width - paddingRight}
                y2={line.y}
                stroke="rgba(15, 62, 38, 0.05)"
                strokeWidth="1"
              />
              <text
                x={paddingLeft - 8}
                y={line.y + 4}
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="500"
                textAnchor="end"
              >
                ₹{line.priceValue}
              </text>
            </g>
          ))}

          {/* Shaded Confidence Interval */}
          {areaPath && (
            <path
              d={areaPath}
              fill="rgba(62, 180, 137, 0.12)"
              stroke="none"
            />
          )}

          {/* Historical Price Line */}
          {historyPath && (
            <path
              d={historyPath}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Forecasted Price Line */}
          {forecastPath && (
            <path
              d={forecastPath}
              fill="none"
              stroke="var(--secondary)"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Today price coordinate node */}
          <circle
            cx={todayX}
            cy={todayY}
            r="5"
            fill="var(--primary)"
            stroke="white"
            strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(15,62,38,0.2))' }}
          />
          <text
            x={todayX - 5}
            y={todayY - 10}
            fill="var(--primary)"
            fontSize="10"
            fontWeight="700"
            textAnchor="end"
          >
            {t.today}: ₹{today_price}
          </text>

          {/* End-of-forecast price coordinate node */}
          <circle
            cx={endX}
            cy={endY}
            r="5"
            fill="var(--secondary)"
            stroke="white"
            strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(62,180,137,0.2))' }}
          />
          <text
            x={endX}
            y={endY - 10}
            fill="var(--secondary)"
            fontSize="10"
            fontWeight="700"
            textAnchor="end"
          >
            {t.days14}: ₹{forecast[forecast.length - 1].modal_price}
          </text>
        </svg>

        {/* Legend */}
        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'var(--primary)' }}></span>
            <span>{t.historyLegend}</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ border: '1.5px dashed var(--secondary)', height: '0', width: '12px' }}></span>
            <span>{t.forecastLegend}</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'rgba(62, 180, 137, 0.2)' }}></span>
            <span>{t.confidenceLegend}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
