import React from 'react';
import { Truck, MapPin, TrendingUp, DollarSign } from 'lucide-react';

const TRANSLATIONS = {
  en: {
    title: "Mandi Comparison (By Net Payout)",
    vehicle: "Change Vehicle",
    best: "Best Choice",
    distance: "Distance",
    transport: "Freight cost",
    net: "Net Payout (In Hand)",
    modal: "Market Price",
    range: "Range",
    volume: "Arrival",
    tractor: "Tractor",
    pickup: "Pickup",
    truck: "Truck",
    perQ: "/quintal"
  },
  hi: {
    title: "मंडी तुलना (नेट कमाई अनुसार)",
    vehicle: "वाहन बदलें",
    best: "सर्वोत्तम विकल्प",
    distance: "दूरी",
    transport: "भाड़ा खर्च",
    net: "शुद्ध कमाई (हाथ में)",
    modal: "बाजार भाव",
    range: "सीमा",
    volume: "आवक",
    tractor: "ट्रैक्टर",
    pickup: "छोटा हाथी",
    truck: "बड़ा ट्रक",
    perQ: "/कुंतल"
  },
  gu: {
    title: "બજાર સરખામણી (ચોખ્ખી કમાણી)",
    vehicle: "વાહન બદલો",
    best: "સર્વોત્તમ પસંદગી",
    distance: "અંતર",
    transport: "પરિવહન ખર્ચ",
    net: "ચોખ્ખી કમાણી (હાથમાં)",
    modal: "બજાર ભાવ",
    range: "મર્યાદા",
    volume: "આવક જથ્થો",
    tractor: "ટ્રેક્ટર",
    pickup: "છોટા હાથી",
    truck: "મોટો ટ્રક",
    perQ: "/ક્વિન્ટલ"
  },
  mr: {
    title: "मंडी तुलना (निव्वळ नफ्यानुसार)",
    vehicle: "वाहन बदला",
    best: "उत्कृष्ट पर्याय",
    distance: "अंतर",
    transport: "वाहतूक खर्च",
    net: "निव्वळ कमाई (हातात)",
    modal: "बाजार दर",
    range: "किमान-कमाल",
    volume: "आवक प्रमाण",
    tractor: "ट्रॅक्टर",
    pickup: "छोटा हत्ती",
    truck: "मोठा ट्रक",
    perQ: "/क्विंटल"
  }
};

export default function MandiList({ 
  rankings, 
  selectedMandi, 
  onSelectMandi, 
  vehicle, 
  onVehicleChange, 
  lang 
}) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.hi;

  return (
    <div style={{ marginTop: '10px' }}>
      <h3 className="section-title">
        <TrendingUp size={18} style={{ color: 'var(--secondary)' }} />
        {t.title}
      </h3>

      {/* Vehicle Configurator sliding drawer / box */}
      <div className="vehicle-card">
        <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Truck size={14} /> {t.vehicle}:
        </span>
        
        <div className="vehicle-selector">
          {['tractor', 'pickup', 'truck'].map((v) => (
            <button
              key={v}
              className={`vehicle-btn ${vehicle === v ? 'active' : ''}`}
              onClick={() => onVehicleChange(v)}
            >
              {v === 'tractor' && t.tractor}
              {v === 'pickup' && t.pickup}
              {v === 'truck' && t.truck}
            </button>
          ))}
        </div>
      </div>

      {/* Reranked Mandi List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {rankings.map((mandi, index) => {
          const isSelected = selectedMandi === mandi.mandi_name;
          const isBest = index === 0;

          return (
            <div
              key={mandi.mandi_name}
              className={`glass-card mandi-card rank-${index}`}
              onClick={() => onSelectMandi(mandi.mandi_name)}
              style={{
                cursor: 'pointer',
                border: isSelected ? '2px solid var(--secondary)' : '1px solid var(--glass-border)',
                transform: isSelected ? 'scale(1.01)' : 'none',
                boxShadow: isSelected ? 'var(--shadow-lg)' : 'var(--shadow-md)',
                background: isSelected ? 'linear-gradient(90deg, rgba(62, 180, 137, 0.08) 0%, #ffffff 100%)' : ''
              }}
            >
              {isBest && <div className="badge-best">{t.best}</div>}

              <div className="mandi-name-row">
                <div>
                  <div className="mandi-name">{mandi.mandi_name}</div>
                  <div className="mandi-meta">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <MapPin size={11} /> {mandi.distance_km} km ({mandi.district})
                    </span>
                    <span>•</span>
                    <span>{t.volume}: {mandi.arrival_volume} T</span>
                  </div>
                </div>
              </div>

              {/* Price comparison layout */}
              <div className="price-grid">
                <div>
                  <div className="price-item-label">{t.modal}</div>
                  <div className="price-item-val">
                    ₹{mandi.modal_price}
                    <span style={{ fontSize: '11px', fontWeight: 'normal', color: 'var(--text-muted)' }}>{t.perQ}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {t.range}: ₹{mandi.min_price} - ₹{mandi.max_price}
                  </div>
                </div>

                <div style={{ textAlign: 'right', borderLeft: '1px solid rgba(15, 62, 38, 0.05)', paddingLeft: '12px' }}>
                  <div className="price-item-label" style={{ color: 'var(--secondary)' }}>{t.net}</div>
                  <div className="price-item-val net">
                    ₹{mandi.net_realization_per_q}
                    <span style={{ fontSize: '11px', fontWeight: 'normal', color: 'var(--text-muted)' }}>{t.perQ}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {t.transport}: -₹{mandi.transport_cost_per_q}
                  </div>
                </div>
              </div>

              {isSelected && (
                <div style={{
                  fontSize: '11px', 
                  color: 'var(--secondary)', 
                  fontWeight: '600', 
                  marginTop: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  justifyContent: 'flex-end'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Selected for Forecast
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
