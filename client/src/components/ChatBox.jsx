import React, { useState } from 'react';
import { Send, Smile } from 'lucide-react';

export default function ChatBox({ onSendMessage, userRole, disabled }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSendMessage(text);
    setText('');
  };

  return (
    <div className="chat-bar-container">
      <form onSubmit={handleSubmit} className="chat-bar-form">
        <input
          type="text"
          placeholder={
            userRole === 'PARTICIPANT'
              ? 'Escribe lo que dice tu avatar en la casa...'
              : 'Comentar como espectador...'
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
        />
        <button type="submit" className="btn-send-chat" disabled={disabled || !text.trim()}>
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
