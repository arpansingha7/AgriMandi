import React from 'react';

const LANGUAGES = [
  {
    code: 'en',
    name: 'English',
    subtext: 'Is today the right time to sell? Find out!',
    illustration: '🌾'
  },
  {
    code: 'hi',
    name: 'हिंदी',
    subtext: 'क्या आज बेचने का सही समय है? जानें!',
    illustration: '🚜'
  },
  {
    code: 'gu',
    name: 'ગુજરાતી',
    subtext: 'શું આજે વેચવાનો સાચો સમય છે? જાણો!',
    illustration: '🍅'
  },
  {
    code: 'mr',
    name: 'मराठी',
    subtext: 'आज विकण्याची योग्य वेळ आहे का? पहा!',
    illustration: '🌽'
  }
];

export default function LanguageSelect({ onSelect }) {
  return (
    <div className="splash-container">
      <div className="splash-illustration">🌾</div>
      <h1>AgriMandi</h1>
      <p className="splash-tagline">
        Know the right price and forecast of your crop by voice command<br />
        <span style={{ fontSize: '12px', opacity: 0.8 }}>English • Hindi • Gujarati • Marathi</span>
      </p>
      
      <div className="lang-grid">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            className="lang-button"
            onClick={() => onSelect(lang.code)}
          >
            <div>
              <div className="lang-button-title">{lang.name}</div>
              <div className="lang-button-sub">{lang.subtext}</div>
            </div>
            <div className="lang-button-arrow">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
