import React, { useState } from 'react';
import { User, Eye, ShieldCheck, AlertCircle, Sparkles, Wand2, Palette } from 'lucide-react';
import { DEFAULT_PRESETS } from '../game/HabboAssets';
import CharacterCreator from './CharacterCreator';
import { SERVER_URL } from '../config';

export default function LoginModal({ onLogin, errorMessage }) {
  const [role, setRole] = useState('PARTICIPANT');
  const [name, setName] = useState('Gonzalo');
  const [email, setEmail] = useState('gonzalo@pedidosya.com');
  const [adminKey, setAdminKey] = useState('');
  const [selectedPreset, setSelectedPreset] = useState('gonzalo');
  const [customFigure, setCustomFigure] = useState(DEFAULT_PRESETS.gonzalo.figure);
  const [showCreator, setShowCreator] = useState(false);

  const handleSelectPreset = (key) => {
    setSelectedPreset(key);
    const p = DEFAULT_PRESETS[key];
    if (p) {
      setName(p.name);
      setCustomFigure(p.figure);
      if (key === 'gonzalo') {
        setEmail('gonzalo@pedidosya.com');
      } else if (key === 'marcos') {
        setEmail('participante1@gh.com');
      } else if (key === 'julieta') {
        setEmail('participante2@gh.com');
      } else if (key === 'alfa') {
        setEmail('participante3@gh.com');
      } else if (key === 'coti') {
        setEmail('participante4@gh.com');
      } else if (key === 'nacho') {
        setEmail('participante5@gh.com');
      }
    }
  };

  const handleConfirmCustomLook = (newFigure) => {
    setCustomFigure(newFigure);
    setSelectedPreset('custom');
    setShowCreator(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({
      role,
      name,
      email,
      adminKey,
      preset: selectedPreset,
      figure: customFigure
    });
  };

  const handleQuickLogin = (quickRole) => {
    if (quickRole === 'PARTICIPANT') {
      onLogin({
        role: 'PARTICIPANT',
        name: 'Gonzalo',
        email: 'gonzalo@pedidosya.com',
        preset: 'gonzalo',
        figure: DEFAULT_PRESETS.gonzalo.figure
      });
    } else if (quickRole === 'AUDIENCE') {
      onLogin({
        role: 'AUDIENCE',
        name: `Espectador #${Math.floor(Math.random() * 900 + 100)}`
      });
    } else if (quickRole === 'ADMIN') {
      onLogin({
        role: 'ADMIN',
        name: 'Gran Hermano',
        adminKey: 'gh-admin-secret-2026'
      });
    }
  };

  const currentFigureUrl = `${SERVER_URL}/api/avatar?figure=${encodeURIComponent(customFigure)}&action=std&direction=2&gesture=sml&size=m`;

  return (
    <>
      {showCreator && (
        <CharacterCreator
          initialFigure={customFigure}
          onConfirm={handleConfirmCustomLook}
          onCancel={() => setShowCreator(false)}
        />
      )}
      <div className="modal-overlay">
        <div className="login-card login-card-large">
        <div className="login-header">
          <div className="eye-logo">👁️</div>
          <h2>GRAN HERMANO VIRTUAL</h2>
          <p>Seleccioná tu participante o avatar auténtico de Habbo para ingresar</p>
        </div>

        {/* Acceso Rápido con 1 Click para Pruebas */}
        <div className="quick-access-box">
          <div className="quick-title">
            <Sparkles size={14} color="#00e5ff" />
            <span>ACCESO RÁPIDO DE PRUEBA (1 CLICK)</span>
          </div>
          <div className="quick-buttons">
            <button
              type="button"
              className="btn-quick participant"
              onClick={() => handleQuickLogin('PARTICIPANT')}
            >
              👤 Gonzalo (Participante)
            </button>
            <button
              type="button"
              className="btn-quick audience"
              onClick={() => handleQuickLogin('AUDIENCE')}
            >
              👁️ Como Audiencia
            </button>
            <button
              type="button"
              className="btn-quick admin"
              onClick={() => handleQuickLogin('ADMIN')}
            >
              🛡️ Como Gran Hermano
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="error-banner">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="role-selector">
          <button
            type="button"
            className={`role-tab ${role === 'PARTICIPANT' ? 'active' : ''}`}
            onClick={() => setRole('PARTICIPANT')}
          >
            <User size={18} />
            Participante
          </button>
          <button
            type="button"
            className={`role-tab ${role === 'AUDIENCE' ? 'active' : ''}`}
            onClick={() => setRole('AUDIENCE')}
          >
            <Eye size={18} />
            Audiencia
          </button>
          <button
            type="button"
            className={`role-tab ${role === 'ADMIN' ? 'active' : ''}`}
            onClick={() => setRole('ADMIN')}
          >
            <ShieldCheck size={18} />
            Gran Hermano
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {role === 'PARTICIPANT' && (
            <div className="avatar-selection-section">
              <label className="section-label">Elegí tu Personaje de la Casa</label>
              <div className="preset-grid">
                {Object.entries(DEFAULT_PRESETS).map(([key, p]) => (
                  <div
                    key={key}
                    className={`preset-card ${selectedPreset === key ? 'active' : ''}`}
                    onClick={() => handleSelectPreset(key)}
                  >
                    <div className="preset-avatar-img">
                      <img
                        src={`${SERVER_URL}/api/avatar?figure=${encodeURIComponent(p.figure)}&action=std&direction=2&gesture=sml&size=m`}
                        alt={p.name}
                        loading="lazy"
                      />
                    </div>
                    <span className="preset-name">{p.name}</span>
                    <span className="preset-tag">{p.roleLabel}</span>
                  </div>
                ))}
              </div>

              {/* Botón para abrir el Personalizador de Personajes */}
              <div className="customizer-launcher-box">
                <button
                  type="button"
                  className="btn-launch-creator"
                  onClick={() => setShowCreator(true)}
                >
                  <Palette size={16} />
                  <span>Personalizar Ropa, Pelo y Piel (Taller de Look)</span>
                </button>
              </div>

              {selectedPreset === 'custom' && (
                <div className="custom-active-badge">
                  <span>✨ Look personalizado activo</span>
                  <img
                    src={`${SERVER_URL}/api/avatar?figure=${encodeURIComponent(customFigure)}&action=std&direction=2&gesture=sml&size=m`}
                    alt="Custom Look"
                    className="small-badge-img"
                  />
                </div>
              )}
            </div>
          )}

          <div className="input-group">
            <label>Nombre o Apodo en la Casa</label>
            <input
              type="text"
              placeholder="Ej: Marcos, Coti, Alfa, Gonzalo..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {role === 'PARTICIPANT' && (
            <div className="input-group">
              <label>Correo de Invitación</label>
              <input
                type="email"
                placeholder="gonzalo@pedidosya.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <span className="input-help">
                Invitación verificada para: <code>gonzalo@pedidosya.com</code>, <code>participante1@gh.com</code>, etc.
              </span>
            </div>
          )}

          {role === 'ADMIN' && (
            <div className="input-group">
              <label>Clave Maestra de Gran Hermano</label>
              <input
                type="password"
                placeholder="gh-admin-secret-2026"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="btn-enter">
            INGRESAR A LA CASA EN VIVO 👁️
          </button>
        </form>
      </div>
    </div>
    </>
  );
}
