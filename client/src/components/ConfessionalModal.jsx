import React, { useState } from 'react';
import { Shield, Eye, Send, CheckCircle2, LogOut, MessageSquare } from 'lucide-react';
import { SERVER_URL } from '../config';

export default function ConfessionalModal({
  currentUser,
  participants = {},
  onNominate,
  onClose,
  socket
}) {
  const [vote1, setVote1] = useState('');
  const [vote2, setVote2] = useState('');
  const [reason1, setReason1] = useState('Por afinidad y estrategia');
  const [reason2, setReason2] = useState('Por convivencia en la casa');
  const [hasNominated, setHasNominated] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [conversation, setConversation] = useState([
    {
      sender: 'Gran Hermano',
      text: `Buenas noches, ${currentUser.name}. Bienvenido al Confesionario. Nadie en la casa nos puede escuchar. ¿A quiénes vas a nominar esta noche y por qué motivos?`
    }
  ]);

  // Candidatos disponibles para votar (excluyendo al propio usuario)
  const candidates = Object.values(participants).filter(
    (p) => p.id !== currentUser.id && p.role === 'PARTICIPANT'
  );

  const handleSendConfession = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setConversation((prev) => [...prev, { sender: currentUser.name, text: userMsg }]);
    setChatInput('');

    // Respuesta de la voz de Gran Hermano
    setTimeout(() => {
      const ghAnswers = [
        'Comprendo tu punto de vista, las tensiones en el reality son inevitables.',
        'Recordá que tus votos en el confesionario deben mantenerse en secreto.',
        'Muy bien. El juego sigue y la audiencia está observando cada uno de tus movimientos.',
        'Gracias por compartirlo. Podés volver a la casa cuando estés listo.'
      ];
      const answer = ghAnswers[Math.floor(Math.random() * ghAnswers.length)];
      setConversation((prev) => [...prev, { sender: 'Gran Hermano', text: answer }]);
    }, 900);
  };

  const handleConfirmVotes = (e) => {
    e.preventDefault();
    if (!vote1 || !vote2) {
      alert('Debés elegir a dos participantes distintos para nominar.');
      return;
    }
    if (vote1 === vote2) {
      alert('No podés nominar dos veces a la misma persona.');
      return;
    }

    if (onNominate) {
      onNominate({ vote1, vote2, reason1, reason2 });
    }

    setHasNominated(true);
    setConversation((prev) => [
      ...prev,
      {
        sender: 'Gran Hermano',
        text: `Votos registrados con éxito: 2 votos para ${vote1} (${reason1}) y 1 voto para ${vote2} (${reason2}). Ya podés salir del confesionario cuando gustes.`
      }
    ]);
  };

  const avatarUrl = `${SERVER_URL}/api/avatar?figure=${encodeURIComponent(currentUser.figure || 'hr-115-42.hd-195-19.ch-215-62.lg-285-64.sh-290-62')}&action=sit&direction=2&gesture=sml&size=l`;

  return (
    <div className="confessional-screen-overlay">
      <div className="confessional-room-card">
        {/* Fondo iluminado con el Ojo */}
        <div className="confessional-backdrop">
          <div className="eye-confessional-glow">👁️</div>
          <h2>CONFESIONARIO DE GRAN HERMANO</h2>
          <span className="confessional-status-pill">🔴 EN EL AIRE - CONFESIONARIO ACTIVO</span>
        </div>

        {/* Escenario Central: El Trono y el Avatar Sentado */}
        <div className="confessional-stage">
          <div className="throne-and-avatar-container">
            <img src="/assets/furni/throne.png" alt="Trono GH" className="confessional-throne-img" />
            <img src={avatarUrl} alt={currentUser.name} className="confessional-avatar-img" />
          </div>
          <div className="participant-confessional-tag">
            <span>{currentUser.name} en el Trono</span>
          </div>
        </div>

        {/* Paneles Inferiores: Nominación y Diálogo con GH */}
        <div className="confessional-grid-panels">
          {/* Panel Izquierdo: Boleta de Nominación Secreta */}
          <div className="panel-box nomination-box">
            <div className="panel-title">
              <Shield size={16} color="#ff1744" />
              <span>VOTACIÓN DE NOMINACIÓN (2 y 1 VOTO)</span>
            </div>

            {!hasNominated ? (
              <form onSubmit={handleConfirmVotes} className="nomination-form">
                <div className="nom-group">
                  <label className="nom-label">Primer nominado (2 VOTOS):</label>
                  <select value={vote1} onChange={(e) => setVote1(e.target.value)} required>
                    <option value="">Seleccionar compañero...</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.name} disabled={c.name === vote2}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={reason1}
                    onChange={(e) => setReason1(e.target.value)}
                    placeholder="Motivo de tus 2 votos..."
                    className="nom-reason-input"
                  />
                </div>

                <div className="nom-group">
                  <label className="nom-label">Segundo nominado (1 VOTO):</label>
                  <select value={vote2} onChange={(e) => setVote2(e.target.value)} required>
                    <option value="">Seleccionar compañero...</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.name} disabled={c.name === vote1}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={reason2}
                    onChange={(e) => setReason2(e.target.value)}
                    placeholder="Motivo de tu voto..."
                    className="nom-reason-input"
                  />
                </div>

                <button type="submit" className="btn-confirm-nom">
                  <CheckCircle2 size={16} />
                  <span>EMITIR VOTOS AL GRAN HERMANO</span>
                </button>
              </form>
            ) : (
              <div className="nom-success-box">
                <CheckCircle2 size={36} color="#00e676" />
                <p>¡Votos registrados en la placa con éxito!</p>
                <span>Tus votos son secretos y se revelarán en la gala.</span>
              </div>
            )}
          </div>

          {/* Panel Derecho: Conversación Íntima con la Voz de GH */}
          <div className="panel-box dialogue-box">
            <div className="panel-title">
              <MessageSquare size={16} color="#00e5ff" />
              <span>DIÁLOGO CON LA VOZ DE GRAN HERMANO</span>
            </div>

            <div className="dialogue-chat-log">
              {conversation.map((msg, idx) => (
                <div
                  key={idx}
                  className={`dialogue-bubble ${msg.sender === 'Gran Hermano' ? 'gh' : 'user'}`}
                >
                  <span className="bubble-sender">{msg.sender}:</span>
                  <p>{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendConfession} className="dialogue-input-row">
              <input
                type="text"
                placeholder="Decirle algo en privado al Gran Hermano..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="btn-send-dialogue">
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* Botón para volver a la casa */}
        <div className="confessional-footer">
          <button type="button" className="btn-exit-confessional" onClick={onClose}>
            <LogOut size={16} />
            <span>SALIR DEL CONFESIONARIO Y VOLVER A LA CASA</span>
          </button>
        </div>
      </div>
    </div>
  );
}
