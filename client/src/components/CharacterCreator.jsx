import React, { useState } from 'react';
import { User, Sparkles, Shuffle, Check, ArrowLeft, Wand2 } from 'lucide-react';
import { SERVER_URL } from '../config';

const SKIN_TONES = [
  { id: '1', label: 'Muy Claro', hex: '#ffe0bd' },
  { id: '2', label: 'Claro', hex: '#ffd1a4' },
  { id: '19', label: 'Trigueño', hex: '#e0ac69' },
  { id: '12', label: 'Moreno', hex: '#c68642' },
  { id: '13', label: 'Oscuro', hex: '#8d5524' }
];

const HAIR_COLORS = [
  { id: '45', label: 'Rubio', hex: '#e6c374' },
  { id: '42', label: 'Castaño', hex: '#6d4c41' },
  { id: '32', label: 'Negro', hex: '#212121' },
  { id: '37', label: 'Pelirrojo', hex: '#d84315' },
  { id: '61', label: 'Platino', hex: '#cfd8dc' },
  { id: '40', label: 'Azul', hex: '#0288d1' }
];

const MALE_HAIRS = [
  { id: '115', label: 'El Primo' },
  { id: '828', label: 'Elegante' },
  { id: '893', label: 'Rapado' },
  { id: '831', label: 'Despeinado' },
  { id: '800', label: 'Corte Moderno' }
];

const FEMALE_HAIRS = [
  { id: '515', label: 'Lacio Largo' },
  { id: '802', label: 'Coleta Alta' },
  { id: '545', label: 'Ondas Suaves' },
  { id: '500', label: 'Melena Bob' },
  { id: '520', label: 'Rulos Glam' }
];

const SHIRT_COLORS = [
  { id: '62', label: 'Blanco', hex: '#ffffff' },
  { id: '110', label: 'Negro', hex: '#111111' },
  { id: '92', label: 'Azul Marino', hex: '#1a237e' },
  { id: '66', label: 'Rojo Pasión', hex: '#c62828' },
  { id: '70', label: 'Rosa Pop', hex: '#ec407a' },
  { id: '80', label: 'Verde', hex: '#2e7d32' }
];

const MALE_SHIRTS = [
  { id: '255', label: 'Remera Básica' },
  { id: '660', label: 'Campera Finance' },
  { id: '215', label: 'Chaleco Primo' },
  { id: '875', label: 'Buzo Hoodie' }
];

const FEMALE_SHIRTS = [
  { id: '665', label: 'Top Disney' },
  { id: '685', label: 'Top Correntina' },
  { id: '655', label: 'Remera Crop' },
  { id: '630', label: 'Campera Jean' }
];

const PANTS = [
  { id: '285', label: 'Jeans Clásicos' },
  { id: '280', label: 'Pantalón Elegante' },
  { id: '275', label: 'Bermuda Relax' },
  { id: '700', label: 'Pollera / Falda' }
];

const PANTS_COLORS = [
  { id: '64', label: 'Denim Azul', hex: '#1976d2' },
  { id: '110', label: 'Negro', hex: '#111111' },
  { id: '92', label: 'Gris Oscuro', hex: '#424242' },
  { id: '62', label: 'Blanco', hex: '#eceff1' }
];

const ACCESSORIES = [
  { id: 'none', label: 'Ninguno' },
  { id: 'ha-1012-110', label: 'Bandana Alfa' },
  { id: 'ha-1002-62', label: 'Gafas de Sol' }
];

export default function CharacterCreator({ initialFigure, onConfirm, onCancel }) {
  const [gender, setGender] = useState('male');
  const [skin, setSkin] = useState('1');
  const [hair, setHair] = useState(gender === 'male' ? '828' : '515');
  const [hairColor, setHairColor] = useState('42');
  const [shirt, setShirt] = useState(gender === 'male' ? '660' : '665');
  const [shirtColor, setShirtColor] = useState('92');
  const [pants, setPants] = useState('280');
  const [pantsColor, setPantsColor] = useState('92');
  const [shoes] = useState('290-62');
  const [accessory, setAccessory] = useState('none');
  const [previewAction, setPreviewAction] = useState('std');

  // Construir código Habbo dinámicamente
  const buildFigure = () => {
    let fig = `hr-${hair}-${hairColor}.hd-180-${skin}.ch-${shirt}-${shirtColor}.lg-${pants}-${pantsColor}.sh-${shoes}`;
    if (accessory !== 'none') {
      fig += `.${accessory}`;
    }
    return fig;
  };

  const currentFigure = buildFigure();
  const avatarUrl = `${SERVER_URL}/api/avatar?figure=${encodeURIComponent(currentFigure)}&action=${previewAction}&direction=2&gesture=sml&size=l`;

  const handleRandomize = () => {
    const isM = Math.random() > 0.5;
    setGender(isM ? 'male' : 'female');
    setSkin(SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)].id);
    const hairList = isM ? MALE_HAIRS : FEMALE_HAIRS;
    setHair(hairList[Math.floor(Math.random() * hairList.length)].id);
    setHairColor(HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)].id);
    const shirtList = isM ? MALE_SHIRTS : FEMALE_SHIRTS;
    setShirt(shirtList[Math.floor(Math.random() * shirtList.length)].id);
    setShirtColor(SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)].id);
    setPants(PANTS[Math.floor(Math.random() * PANTS.length)].id);
    setPantsColor(PANTS_COLORS[Math.floor(Math.random() * PANTS_COLORS.length)].id);
    setAccessory(ACCESSORIES[Math.floor(Math.random() * ACCESSORIES.length)].id);
  };

  const handleGenderChange = (newGender) => {
    setGender(newGender);
    if (newGender === 'male') {
      setHair('828');
      setShirt('660');
    } else {
      setHair('515');
      setShirt('665');
    }
  };

  const hairOptions = gender === 'male' ? MALE_HAIRS : FEMALE_HAIRS;
  const shirtOptions = gender === 'male' ? MALE_SHIRTS : FEMALE_SHIRTS;

  return (
    <div className="char-creator-modal">
      <div className="char-creator-card">
        {/* Encabezado */}
        <div className="char-creator-header">
          <button type="button" className="btn-icon-back" onClick={onCancel}>
            <ArrowLeft size={18} />
          </button>
          <div className="creator-title">
            <h3>🎨 PERSONALIZADOR DE PARTICIPANTE</h3>
            <p>Diseñá el look de tu personaje antes de entrar a la casa</p>
          </div>
          <button type="button" className="btn-randomize" onClick={handleRandomize} title="Look Aleatorio">
            <Shuffle size={16} />
            <span>Aleatorio</span>
          </button>
        </div>

        {/* Cuerpo Principal: Preview a la izquierda, opciones a la derecha */}
        <div className="char-creator-body">
          {/* Panel Izquierdo: Vista Previa Dinámica */}
          <div className="preview-panel">
            <div className="avatar-stage">
              <div className="stage-glow"></div>
              <img src={avatarUrl} alt="Preview Avatar" className="stage-avatar-img" />
            </div>

            {/* Selector de pose de prueba */}
            <div className="pose-selector">
              <button
                type="button"
                className={`pose-btn ${previewAction === 'std' ? 'active' : ''}`}
                onClick={() => setPreviewAction('std')}
              >
                Parado
              </button>
              <button
                type="button"
                className={`pose-btn ${previewAction === 'wlk' ? 'active' : ''}`}
                onClick={() => setPreviewAction('wlk')}
              >
                Caminar
              </button>
              <button
                type="button"
                className={`pose-btn ${previewAction === 'wav' ? 'active' : ''}`}
                onClick={() => setPreviewAction('wav')}
              >
                Saludar
              </button>
              <button
                type="button"
                className={`pose-btn ${previewAction === 'sit' ? 'active' : ''}`}
                onClick={() => setPreviewAction('sit')}
              >
                Sentado
              </button>
            </div>
          </div>

          {/* Panel Derecho: Categorías y Controles */}
          <div className="customizer-controls">
            {/* 1. Género / Estilo */}
            <div className="customizer-group">
              <label>Estilo Base</label>
              <div className="pill-selector">
                <button
                  type="button"
                  className={`pill-btn ${gender === 'male' ? 'active' : ''}`}
                  onClick={() => handleGenderChange('male')}
                >
                  Masculino
                </button>
                <button
                  type="button"
                  className={`pill-btn ${gender === 'female' ? 'active' : ''}`}
                  onClick={() => handleGenderChange('female')}
                >
                  Femenino
                </button>
              </div>
            </div>

            {/* 2. Tono de Piel */}
            <div className="customizer-group">
              <label>Tono de Piel</label>
              <div className="color-swatches">
                {SKIN_TONES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`color-swatch ${skin === s.id ? 'active' : ''}`}
                    style={{ backgroundColor: s.hex }}
                    onClick={() => setSkin(s.id)}
                    title={s.label}
                  />
                ))}
              </div>
            </div>

            {/* 3. Peinado y Color de Cabello */}
            <div className="customizer-group">
              <label>Peinado</label>
              <div className="options-grid">
                {hairOptions.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`opt-btn ${hair === h.id ? 'active' : ''}`}
                    onClick={() => setHair(h.id)}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
              <div className="color-swatches" style={{ marginTop: '8px' }}>
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-swatch ${hairColor === c.id ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setHairColor(c.id)}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* 4. Prenda Superior */}
            <div className="customizer-group">
              <label>Ropa Superior</label>
              <div className="options-grid">
                {shirtOptions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`opt-btn ${shirt === s.id ? 'active' : ''}`}
                    onClick={() => setShirt(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="color-swatches" style={{ marginTop: '8px' }}>
                {SHIRT_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-swatch ${shirtColor === c.id ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setShirtColor(c.id)}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* 5. Pantalón */}
            <div className="customizer-group">
              <label>Pantalón / Prenda Inferior</label>
              <div className="options-grid">
                {PANTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`opt-btn ${pants === p.id ? 'active' : ''}`}
                    onClick={() => setPants(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="color-swatches" style={{ marginTop: '8px' }}>
                {PANTS_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-swatch ${pantsColor === c.id ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setPantsColor(c.id)}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* 6. Accesorios */}
            <div className="customizer-group">
              <label>Accesorio Especial</label>
              <div className="options-grid">
                {ACCESSORIES.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`opt-btn ${accessory === a.id ? 'active' : ''}`}
                    onClick={() => setAccessory(a.id)}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Barra de Confirmación */}
        <div className="char-creator-footer">
          <button type="button" className="btn-cancel" onClick={onCancel}>
            Volver
          </button>
          <button
            type="button"
            className="btn-confirm-avatar"
            onClick={() => onConfirm(currentFigure)}
          >
            <Check size={18} />
            <span>USAR ESTE LOOK PARA INGRESAR</span>
          </button>
        </div>
      </div>
    </div>
  );
}
