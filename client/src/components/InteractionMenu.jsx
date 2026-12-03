import React from 'react';
import { X, Heart, Hand, Zap, Dumbbell, Shirt, Flame, Coffee } from 'lucide-react';

export default function InteractionMenu({
  target,
  targetType, // 'avatar' | 'object'
  isSelf,
  onAction,
  onClose
}) {
  if (!target) return null;

  return (
    <div className="interaction-popup">
      <div className="interaction-header">
        <h4>
          {targetType === 'object'
            ? `Interactuar con ${target}`
            : isSelf
            ? 'Acciones Personales'
            : `Acción con ${target.name}`}
        </h4>
        <button className="btn-close" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div className="interaction-buttons">
        {targetType === 'object' && (
          <>
            {target === 'sillon' && (
              <button onClick={() => onAction('sentarse')}>
                🛋️ Sentarse a descansar
              </button>
            )}
            {target === 'cocina' && (
              <button onClick={() => onAction('cocinar')}>
                🍳 Preparar comida
              </button>
            )}
            {target === 'pileta' && (
              <button onClick={() => onAction('nadar')} className="btn-pileta">
                🏊 Tirarse a la pileta y nadar
              </button>
            )}
            {target === 'confesionario' && (
              <button onClick={() => onAction('confesar')} className="btn-confesionario">
                🔴 Entrar al Confesionario
              </button>
            )}
          </>
        )}

        {targetType === 'avatar' && isSelf && (
          <>
            <button onClick={() => onAction('ejercicio')}>
              <Dumbbell size={16} /> Hacer ejercicio
            </button>
            <button onClick={() => onAction('sacar_remera')}>
              <Shirt size={16} /> Sacarse la remera
            </button>
            <button onClick={() => onAction('saltar')}>
              <Zap size={16} /> Bailar / Saltar
            </button>
          </>
        )}

        {targetType === 'avatar' && !isSelf && (
          <>
            <button onClick={() => onAction('abrazar')}>
              <Heart size={16} color="#e91e63" /> Dar un abrazo
            </button>
            <button onClick={() => onAction('saludar')}>
              <Hand size={16} color="#ff9800" /> Saludar
            </button>
            <button onClick={() => onAction('golpear')}>
              🥊 Discutir / Pelear
            </button>
            <button onClick={() => onAction('romance')} className="btn-romance">
              💖 Proponer relación
            </button>
          </>
        )}
      </div>
    </div>
  );
}
