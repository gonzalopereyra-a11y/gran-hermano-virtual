import React, { useState } from 'react';
import { Megaphone, Vote, UserX, BellRing, Flame } from 'lucide-react';

export default function AdminPanel({
  participants,
  isVotingActive,
  nominees,
  onSendAnnouncement,
  onToggleVoting,
  onSetNominees
}) {
  const [announcement, setAnnouncement] = useState('');
  const [selectedNominees, setSelectedNominees] = useState([]);

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    onSendAnnouncement(announcement);
    setAnnouncement('');
  };

  const handleToggleNominee = (name) => {
    if (selectedNominees.includes(name)) {
      setSelectedNominees(selectedNominees.filter((n) => n !== name));
    } else {
      setSelectedNominees([...selectedNominees, name]);
    }
  };

  const handleActivatePlaca = () => {
    if (selectedNominees.length === 0) return alert('Selecciona al menos un participante para la placa.');
    onSetNominees(selectedNominees);
  };

  return (
    <div className="admin-drawer">
      <div className="admin-header">
        <div className="status-dot"></div>
        <h3>PANEL DE CONTROL - GRAN HERMANO</h3>
      </div>

      <div className="admin-section">
        <label>
          <Megaphone size={16} /> Altoparlante a la Casa
        </label>
        <form onSubmit={handleBroadcast} className="admin-form">
          <input
            type="text"
            placeholder="Atención participantes: ..."
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
          />
          <button type="submit" className="btn-admin-action">
            Hablar
          </button>
        </form>
      </div>

      <div className="admin-section">
        <label>
          <Vote size={16} /> Armar Placa de Nominados
        </label>
        <div className="nominee-checklist">
          {Object.values(participants).map((p) => (
            <label key={p.id} className="nominee-item">
              <input
                type="checkbox"
                checked={selectedNominees.includes(p.name)}
                onChange={() => handleToggleNominee(p.name)}
              />
              <span>{p.name} {p.isAI ? '(🤖 IA)' : ''}</span>
            </label>
          ))}
        </div>

        <div className="admin-btn-group">
          <button className="btn-admin-action" onClick={handleActivatePlaca}>
            Fijar Placa
          </button>
          <button
            className={`btn-admin-action ${isVotingActive ? 'danger' : 'success'}`}
            onClick={onToggleVoting}
          >
            {isVotingActive ? 'Cerrar Votación' : 'Abrir Votación a la Audiencia'}
          </button>
        </div>
      </div>
    </div>
  );
}
