import React from 'react';
import { Zap, Utensils, Droplets, Heart } from 'lucide-react';

export default function NeedsHUD({ needs = { energy: 85, hunger: 70, hygiene: 90, social: 80 }, onQuickAction }) {
  const getBarColor = (val) => {
    if (val >= 60) return '#00e676'; // Verde saludable
    if (val >= 30) return '#ffea00'; // Amarillo advertencia
    return '#ff1744'; // Rojo crítico
  };

  const getStatusMessage = () => {
    if (needs.energy < 25) return '💤 ¡Estás agotado! Andá al dormitorio a dormir.';
    if (needs.hunger < 25) return '🍳 ¡Tenés mucha hambre! Pasá por la cocina o la heladera.';
    if (needs.hygiene < 25) return '🚿 ¡Necesitás una ducha urgente en el baño!';
    if (needs.social < 25) return '🫂 ¡Estás deprimido! Charlá con tus compañeros o andá a la pileta.';
    return '✨ Estado de ánimo: Convivencia óptima en la casa';
  };

  const items = [
    {
      key: 'energy',
      label: 'Energía',
      val: needs.energy ?? 80,
      icon: <Zap size={14} />,
      color: getBarColor(needs.energy ?? 80),
      action: 'dormir',
      actionLabel: 'Dormir'
    },
    {
      key: 'hunger',
      label: 'Hambre',
      val: needs.hunger ?? 70,
      icon: <Utensils size={14} />,
      color: getBarColor(needs.hunger ?? 70),
      action: 'cocinar',
      actionLabel: 'Comer'
    },
    {
      key: 'hygiene',
      label: 'Higiene',
      val: needs.hygiene ?? 90,
      icon: <Droplets size={14} />,
      color: getBarColor(needs.hygiene ?? 90),
      action: 'ducha',
      actionLabel: 'Ducha'
    },
    {
      key: 'social',
      label: 'Social',
      val: needs.social ?? 80,
      icon: <Heart size={14} />,
      color: getBarColor(needs.social ?? 80),
      action: 'sentarse',
      actionLabel: 'Living'
    }
  ];

  return (
    <div className="needs-hud-container">
      <div className="needs-header">
        <span className="needs-title">📊 NECESIDADES DEL PARTICIPANTE</span>
        <span className="needs-hint">{getStatusMessage()}</span>
      </div>

      <div className="needs-bars-grid">
        {items.map((item) => (
          <div key={item.key} className="need-card">
            <div className="need-top-row">
              <span className="need-icon" style={{ color: item.color }}>
                {item.icon}
              </span>
              <span className="need-label">{item.label}</span>
              <span className="need-val">{Math.round(item.val)}%</span>
            </div>

            <div className="need-bar-bg">
              <div
                className="need-bar-fill"
                style={{
                  width: `${Math.max(4, Math.min(100, item.val))}%`,
                  backgroundColor: item.color
                }}
              ></div>
            </div>

            {onQuickAction && (
              <button
                type="button"
                className="btn-need-quick"
                onClick={() => onQuickAction(item.action)}
                title={`Recuperar ${item.label}`}
              >
                + {item.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
