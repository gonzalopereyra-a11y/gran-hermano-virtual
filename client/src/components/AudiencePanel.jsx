import React from 'react';
import { Eye, Vote, Camera, Radio } from 'lucide-react';

export default function AudiencePanel({
  audienceCount,
  isVotingActive,
  nominees,
  votes,
  onVote,
  feedEvents
}) {
  return (
    <div className="audience-drawer">
      <div className="audience-header">
        <div className="live-badge">
          <Radio size={14} className="pulse-icon" />
          <span>EN VIVO</span>
        </div>
        <div className="viewers-count">
          <Eye size={14} /> {audienceCount} espectadores
        </div>
      </div>

      {/* Sección de Placa de Nominación y Votación */}
      <div className="audience-section">
        <h4>
          <Vote size={16} /> PLACA DE NOMINADOS
        </h4>

        {isVotingActive && nominees.length > 0 ? (
          <div className="nominees-container">
            <p className="voting-subtitle">¿Quién querés que ABANDONE la casa?</p>
            <div className="nominee-cards">
              {nominees.map((nominee) => (
                <div key={nominee} className="nominee-vote-card">
                  <span className="nominee-name">{nominee}</span>
                  <button className="btn-vote" onClick={() => onVote(nominee)}>
                    VOTAR ({votes[nominee] || 0})
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="no-voting">
            <p>No hay placa de nominación activa en este momento.</p>
          </div>
        )}
      </div>

      {/* Feed de eventos en vivo */}
      <div className="audience-section feed-section">
        <h4>ACTIVIDAD EN LA CASA</h4>
        <div className="events-feed">
          {feedEvents.length === 0 ? (
            <p className="empty-feed">La casa está tranquila...</p>
          ) : (
            feedEvents.map((event, idx) => (
              <div key={idx} className="event-item">
                <span className="event-time">{event.time}</span>
                <span className="event-desc">{event.text}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
