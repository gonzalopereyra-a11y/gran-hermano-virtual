import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import Phaser from 'phaser';
import HouseScene from './game/HouseScene';
import LoginModal from './components/LoginModal';
import AdminPanel from './components/AdminPanel';
import AudiencePanel from './components/AudiencePanel';
import InteractionMenu from './components/InteractionMenu';
import ChatBox from './components/ChatBox';
import NeedsHUD from './components/NeedsHUD';
import ConfessionalModal from './components/ConfessionalModal';
import { SERVER_URL } from './config';
import './App.css';

const SOCKET_SERVER = SERVER_URL;

export default function App() {
  const [socket, setSocket] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [houseState, setHouseState] = useState({
    participants: {},
    audienceCount: 0,
    isVotingActive: false,
    nominees: [],
    votes: {}
  });

  const [announcement, setAnnouncement] = useState('');
  const [feedEvents, setFeedEvents] = useState([]);
  const [interaction, setInteraction] = useState(null);
  const [showConfessional, setShowConfessional] = useState(false);
  const [currentUserNeeds, setCurrentUserNeeds] = useState({
    energy: 85,
    hunger: 70,
    hygiene: 90,
    social: 80
  });

  const phaserGameRef = useRef(null);

  // 1. Conexión Socket.io
  useEffect(() => {
    const s = io(SOCKET_SERVER);
    setSocket(s);

    s.on('connect', () => {
      console.log('Conectado al servidor de sockets');
    });

    s.on('joined_success', ({ user, houseState: initialHouseState }) => {
      console.log('Ingreso exitoso:', user);
      setCurrentUser(user);
      if (user.needs) {
        setCurrentUserNeeds(user.needs);
      }
      setHouseState((prev) => ({
        ...prev,
        participants: initialHouseState.participants || {},
        nominees: initialHouseState.nominees || [],
        isVotingActive: initialHouseState.isVotingActive ?? true,
        votes: initialHouseState.votes || {}
      }));
    });

    s.on('error_message', (msg) => {
      setLoginError(msg);
    });

    s.on('system_announcement', (text) => {
      setAnnouncement(text);
      setFeedEvents((prev) => [
        { time: new Date().toLocaleTimeString().slice(0, 5), text },
        ...prev.slice(0, 20)
      ]);
      setTimeout(() => setAnnouncement(''), 7000);
    });

    s.on('audience_count_update', (count) => {
      setHouseState((prev) => ({ ...prev, audienceCount: count }));
    });

    s.on('participant_updated', (participant) => {
      setHouseState((prev) => ({
        ...prev,
        participants: {
          ...prev.participants,
          [participant.id]: participant
        }
      }));

      // Si es el usuario actual, actualizar sus barras de necesidades
      if (participant.id === currentUser?.id && participant.needs) {
        setCurrentUserNeeds(participant.needs);
      }

      // Notificar al juego Phaser si ya está activo
      const scene = phaserGameRef.current?.scene?.getScene('HouseScene');
      if (scene && scene.addOrUpdateAvatar) {
        scene.addOrUpdateAvatar(participant);
      }
    });

    s.on('action_performed', (data) => {
      let desc = '';
      if (data.actionType === 'abrazar') desc = `${data.sourceName} le dio un abrazo a ${data.targetName}`;
      else if (data.actionType === 'saludar') desc = `${data.sourceName} saludó a ${data.targetName}`;
      else if (data.actionType === 'golpear') desc = `${data.sourceName} tuvo un encontronazo con ${data.targetName}`;
      else if (data.actionType === 'romance') desc = `¡Tensión en la casa! ${data.sourceName} le propuso una relación a ${data.targetName}`;
      else if (data.actionType === 'ejercicio') desc = `${data.sourceName} se puso a entrenar`;
      else if (data.actionType === 'sacar_remera') desc = `${data.sourceName} se sacó la remera`;
      else if (data.actionType === 'sentarse') desc = `${data.sourceName} se sentó en el sillón`;
      else if (data.actionType === 'cocinar') desc = `${data.sourceName} está cocinando para la casa`;
      else if (data.actionType === 'confesar') desc = `${data.sourceName} ingresó al Confesionario`;

      if (desc) {
        setFeedEvents((prev) => [
          { time: new Date().toLocaleTimeString().slice(0, 5), text: desc },
          ...prev.slice(0, 20)
        ]);
      }
    });

    s.on('votes_updated', (votes) => {
      setHouseState((prev) => ({ ...prev, votes }));
    });

    s.on('nominees_updated', ({ nominees, votes }) => {
      setHouseState((prev) => ({ ...prev, nominees, votes }));
    });

    s.on('voting_status_updated', (isVotingActive) => {
      setHouseState((prev) => ({ ...prev, isVotingActive }));
    });

    return () => {
      s.disconnect();
    };
  }, []);

  // 2. Inicialización limpia de Phaser
  useEffect(() => {
    if (currentUser && socket && !phaserGameRef.current) {
      const config = {
        type: Phaser.AUTO,
        parent: 'phaser-container',
        width: 800,
        height: 600,
        backgroundColor: '#1a1a1a',
        physics: {
          default: 'arcade',
          arcade: { debug: false }
        }
      };

      const game = new Phaser.Game(config);
      phaserGameRef.current = game;

      // Iniciar la escena con datos directamente
      game.scene.add('HouseScene', HouseScene, true, {
        socket,
        currentUser,
        serverUrl: SOCKET_SERVER,
        participants: houseState.participants,
        onSelectTarget: (participant) => {
          if (currentUser.role === 'PARTICIPANT') {
            setInteraction({
              target: participant,
              targetType: 'avatar',
              isSelf: participant.id === currentUser.id
            });
          }
        },
        onSelectObject: (objName) => {
          if (currentUser.role === 'PARTICIPANT') {
            setInteraction({
              target: objName,
              targetType: 'object',
              isSelf: false
            });
          }
        },
        onOpenConfessional: () => {
          setShowConfessional(true);
        }
      });
    }

    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, [currentUser]);

  // Manejadores
  const handleLogin = (credentials) => {
    setLoginError('');
    if (!socket || !socket.connected) {
      setLoginError('Conectando con el servidor... Reintenta en 2 segundos.');
      return;
    }
    socket.emit('join', credentials);
  };

  const handleSendMessage = (msg) => {
    if (socket) {
      socket.emit('send_chat', { message: msg });
    }
  };

  const handlePerformAction = (actionType) => {
    if (!interaction || !socket) return;

    const scene = phaserGameRef.current?.scene?.getScene('HouseScene');
    if (scene && scene.executeAction) {
      scene.executeAction(actionType);
    } else {
      socket.emit('player_action', {
        actionType,
        targetId: interaction.targetType === 'avatar' ? interaction.target.id : interaction.target
      });
    }

    setInteraction(null);
  };

  const handleAdminAnnouncement = (text) => {
    if (socket) {
      socket.emit('admin_announcement', text);
    }
  };

  const handleToggleVoting = () => {
    if (socket) {
      socket.emit('admin_toggle_voting', !houseState.isVotingActive);
    }
  };

  const handleSetNominees = (nomineeList) => {
    if (socket) {
      socket.emit('admin_set_nominees', nomineeList);
    }
  };

  const handleVote = (nominee) => {
    if (socket) {
      socket.emit('submit_vote', nominee);
    }
  };

  return (
    <div className="app-container">
      {announcement && (
        <div className="announcement-banner">
          <span className="announcement-icon">📢</span>
          <span className="announcement-text">{announcement}</span>
        </div>
      )}

      {!currentUser && (
        <LoginModal onLogin={handleLogin} errorMessage={loginError} />
      )}

      {currentUser && (
        <header className="top-bar">
          <div className="app-branding">
            <span className="eye-pulse">👁️</span>
            <h1>GRAN HERMANO VIRTUAL</h1>
          </div>
          <div className="user-profile-tag">
            <span className="role-chip">{currentUser.role}</span>
            <span className="user-name">{currentUser.name}</span>
          </div>
        </header>
      )}

      {currentUser && (
        <main className="main-stage">
          <div className="game-view-wrapper">
            <div id="phaser-container" className="phaser-box"></div>

            {currentUser.role === 'PARTICIPANT' && (
              <NeedsHUD
                needs={currentUserNeeds}
                onQuickAction={(action) => {
                  const scene = phaserGameRef.current?.scene?.getScene('HouseScene');
                  if (scene && scene.executeAction) {
                    scene.executeAction(action);
                  }
                }}
              />
            )}

            {interaction && (
              <InteractionMenu
                target={interaction.target}
                targetType={interaction.targetType}
                isSelf={interaction.isSelf}
                onAction={handlePerformAction}
                onClose={() => setInteraction(null)}
              />
            )}
          </div>

          <aside className="sidebar-controls">
            {currentUser.role === 'ADMIN' && (
              <AdminPanel
                participants={houseState.participants}
                isVotingActive={houseState.isVotingActive}
                nominees={houseState.nominees}
                onSendAnnouncement={handleAdminAnnouncement}
                onToggleVoting={handleToggleVoting}
                onSetNominees={handleSetNominees}
              />
            )}

            {currentUser.role === 'AUDIENCE' && (
              <AudiencePanel
                audienceCount={houseState.audienceCount}
                isVotingActive={houseState.isVotingActive}
                nominees={houseState.nominees}
                votes={houseState.votes}
                onVote={handleVote}
                feedEvents={feedEvents}
              />
            )}

            {currentUser.role === 'PARTICIPANT' && (
              <div className="participant-guide-card">
                <h3>🏠 ESTÁS EN LA CASA</h3>
                <button
                  type="button"
                  className="btn-sidebar-confessional"
                  onClick={() => setShowConfessional(true)}
                >
                  🔴 ENTRAR AL CONFESIONARIO
                </button>
                <p>• <strong>Moverse:</strong> Usá las <strong>Flechas del teclado</strong> o <strong>W, A, S, D</strong> para caminar con cadencia de pasos.</p>
                <p>• <strong>Habitaciones:</strong> Recorré el Living, la Cocina, el Dormitorio, el Baño y el Patio con Pileta.</p>
                <p>• <strong>Necesidades:</strong> Dormí en la cama (+Energía), comé en la cocina (+Hambre) y bañate en el baño (+Higiene).</p>
                <p>• <strong>Compañeros:</strong> Hacé click sobre ellos para abrazar, saludar o relacionarte.</p>
                <div className="offline-notice">
                  💡 <strong>Modo Offline:</strong> Si cerrás la pestaña, una IA tomará el control de tu avatar para mantener la casa viva.
                </div>
              </div>
            )}
          </aside>
        </main>
      )}

      {showConfessional && (
        <ConfessionalModal
          currentUser={currentUser}
          participants={houseState.participants}
          onNominate={(nominationData) => {
            if (socket) {
              socket.emit('submit_confessional_nomination', nominationData);
            }
          }}
          onClose={() => setShowConfessional(false)}
          socket={socket}
        />
      )}

      {currentUser && (
        <ChatBox
          onSendMessage={handleSendMessage}
          userRole={currentUser.role}
        />
      )}
    </div>
  );
}
