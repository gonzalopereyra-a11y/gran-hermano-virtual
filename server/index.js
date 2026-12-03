const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3001;

// Whitelist de participantes
const INVITED_PARTICIPANTS = [
  'participante1@gh.com',
  'participante2@gh.com',
  'participante3@gh.com',
  'participante4@gh.com',
  'participante5@gh.com',
  'gonzalo@pedidosya.com'
];

const ADMIN_KEY = 'gh-admin-secret-2026';

function gridToIso(col, row) {
  return {
    x: (col - row) * 32 + 400,
    y: (col + row) * 16 + 85
  };
}

// Posiciones iniciales isométricas
const p1Pos = gridToIso(3, 4);
const p2Pos = gridToIso(10, 2);

const CHARACTER_PRESETS = {
  gonzalo: {
    id: 'gonzalo',
    name: 'Gonzalo',
    figure: 'hr-828-42.hd-190-1.ch-660-92.lg-280-92.sh-290-62',
    roleLabel: 'Finance Manager / Estratega'
  },
  marcos: {
    id: 'marcos',
    name: 'Marcos G.',
    figure: 'hr-115-42.hd-195-19.ch-215-62.lg-285-64.sh-290-62',
    roleLabel: 'El Primo - Analítico'
  },
  julieta: {
    id: 'julieta',
    name: 'Julieta P.',
    figure: 'hr-515-45.hd-600-1.ch-665-70.lg-700-110.sh-730-64',
    roleLabel: 'Pop Star / Fashion'
  },
  alfa: {
    id: 'alfa',
    name: 'Alfa W.',
    figure: 'hr-893-45.hd-180-1.ch-255-66.lg-280-110.sh-305-62.ha-1012-110',
    roleLabel: 'Cocinero de la Casa'
  },
  coti: {
    id: 'coti',
    name: 'Coti R.',
    figure: 'hr-802-37.hd-600-1.ch-685-93.lg-700-64.sh-725-64',
    roleLabel: 'Estratega Picante'
  },
  nacho: {
    id: 'nacho',
    name: 'Nacho C.',
    figure: 'hr-831-42.hd-180-1.ch-875-92.lg-275-92.sh-300-64',
    roleLabel: 'Competitivo'
  }
};

const houseState = {
  participants: {
    'bot_marcos': {
      id: 'bot_marcos',
      name: 'Marcos G.',
      email: 'participante1@gh.com',
      role: 'PARTICIPANT',
      col: 4,
      row: 4,
      x: p1Pos.x,
      y: p1Pos.y,
      figure: CHARACTER_PRESETS.marcos.figure,
      needs: { energy: 85, hunger: 70, hygiene: 90, social: 80 },
      isAI: true,
      action: 'idle'
    },
    'bot_julieta': {
      id: 'bot_julieta',
      name: 'Julieta P.',
      email: 'participante2@gh.com',
      role: 'PARTICIPANT',
      col: 10,
      row: 2,
      x: p2Pos.x,
      y: p2Pos.y,
      figure: CHARACTER_PRESETS.julieta.figure,
      needs: { energy: 90, hunger: 75, hygiene: 85, social: 90 },
      isAI: true,
      action: 'idle'
    }
  },
  audience: {},
  nominees: ['Marcos G.', 'Julieta P.'],
  votes: { 'Marcos G.': 14, 'Julieta P.': 21 },
  isVotingActive: true,
  confessionalOccupant: null
};

// Cache en memoria para avatares descargados
const avatarCache = new Map();

app.get('/api/presets', (req, res) => {
  res.json(CHARACTER_PRESETS);
});

// Proxy oficial con caché y soporte CORS total para avatares de Habbo Imaging
app.get('/api/avatar', async (req, res) => {
  try {
    const {
      figure = CHARACTER_PRESETS.marcos.figure,
      action = 'std',
      direction = '2',
      head_direction = '2',
      gesture = 'sml',
      size = 'm',
      frame = ''
    } = req.query;

    const cacheKey = `${figure}|${action}|${direction}|${head_direction}|${gesture}|${size}|${frame}`;
    if (avatarCache.has(cacheKey)) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(avatarCache.get(cacheKey));
    }

    let habboUrl = `https://www.habbo.com/habbo-imaging/avatarimage?figure=${encodeURIComponent(figure)}&action=${action}&direction=${direction}&head_direction=${head_direction}&gesture=${gesture}&size=${size}`;
    if (frame !== '') {
      habboUrl += `&frame=${frame}`;
    }

    const response = await fetch(habboUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    });

    if (!response.ok) {
      return res.status(response.status).send('Error fetching Habbo avatar');
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    avatarCache.set(cacheKey, buffer);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(buffer);
  } catch (err) {
    console.error('Error in /api/avatar:', err);
    return res.status(500).send('Internal avatar proxy error');
  }
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    participantsCount: Object.keys(houseState.participants).length,
    audienceCount: Object.keys(houseState.audience).length,
    isVotingActive: houseState.isVotingActive,
    nominees: houseState.nominees,
    votes: houseState.votes
  });
});

io.on('connection', (socket) => {
  console.log(`[Socket Conectado]: ${socket.id}`);

  socket.on('join', (data) => {
    const { role, name, email, adminKey, figure, preset } = data;

    if (role === 'ADMIN') {
      if (adminKey !== ADMIN_KEY) {
        return socket.emit('error_message', 'Clave de Gran Hermano inválida.');
      }
      socket.user = { id: socket.id, name: name || 'Gran Hermano', role: 'ADMIN' };
      socket.emit('joined_success', { user: socket.user, houseState });
      console.log(`[Admin]: ${socket.user.name} conectado.`);
      return;
    }

    if (role === 'PARTICIPANT') {
      const normalizedEmail = (email || '').toLowerCase().trim();
      if (!INVITED_PARTICIPANTS.includes(normalizedEmail)) {
        return socket.emit('error_message', 'No tienes una invitación activa como participante con este correo.');
      }

      let existingId = Object.keys(houseState.participants).find(
        (id) => houseState.participants[id].email === normalizedEmail
      );

      let chosenFigure = figure;
      if (!chosenFigure && preset && CHARACTER_PRESETS[preset]) {
        chosenFigure = CHARACTER_PRESETS[preset].figure;
      }
      if (!chosenFigure) {
        chosenFigure = normalizedEmail.includes('gonzalo')
          ? CHARACTER_PRESETS.gonzalo.figure
          : CHARACTER_PRESETS.marcos.figure;
      }

      if (existingId) {
        const participant = houseState.participants[existingId];
        delete houseState.participants[existingId];
        participant.id = socket.id;
        participant.isAI = false;
        participant.name = name || participant.name;
        if (chosenFigure) participant.figure = chosenFigure;
        if (!participant.needs) {
          participant.needs = { energy: 85, hunger: 70, hygiene: 90, social: 80 };
        }
        houseState.participants[socket.id] = participant;
        socket.user = participant;
      } else {
        const spawnPos = gridToIso(4, 5);
        socket.user = {
          id: socket.id,
          name: name || 'Gonzalo',
          email: normalizedEmail,
          role: 'PARTICIPANT',
          col: 4,
          row: 5,
          x: spawnPos.x,
          y: spawnPos.y,
          figure: chosenFigure,
          needs: { energy: 85, hunger: 70, hygiene: 90, social: 80 },
          isAI: false,
          action: 'idle'
        };
        houseState.participants[socket.id] = socket.user;
      }

      socket.emit('joined_success', { user: socket.user, houseState });
      io.emit('participant_updated', houseState.participants[socket.id]);
      io.emit('system_announcement', `${socket.user.name} ingresó a la casa.`);
      return;
    }

    // AUDIENCE
    socket.user = {
      id: socket.id,
      name: name || `Espectador #${socket.id.substring(0, 4)}`,
      role: 'AUDIENCE'
    };
    houseState.audience[socket.id] = socket.user;
    socket.emit('joined_success', { user: socket.user, houseState });
    io.emit('audience_count_update', Object.keys(houseState.audience).length);
  });

  socket.on('player_move', (coords) => {
    if (!socket.user || socket.user.role !== 'PARTICIPANT') return;
    const participant = houseState.participants[socket.id];
    if (participant) {
      participant.x = coords.x;
      participant.y = coords.y;
      participant.col = coords.col;
      participant.row = coords.row;
      participant.action = 'walking';
      socket.broadcast.emit('player_moved', {
        id: socket.id,
        x: participant.x,
        y: participant.y
      });
    }
  });

  socket.on('player_action', (data) => {
    if (!socket.user || socket.user.role !== 'PARTICIPANT') return;
    const { actionType, targetId } = data;
    const target = houseState.participants[targetId];
    const source = houseState.participants[socket.id];

    // Actualización de barras de necesidades según acción realizada
    if (source && source.needs) {
      if (actionType === 'dormir' || actionType === 'cama') {
        source.needs.energy = Math.min(100, source.needs.energy + 35);
      } else if (actionType === 'cocinar') {
        source.needs.hunger = Math.min(100, source.needs.hunger + 40);
      } else if (actionType === 'ducha' || actionType === 'bano') {
        source.needs.hygiene = Math.min(100, source.needs.hygiene + 45);
      } else if (['sentarse', 'saludar', 'abrazar', 'nadar', 'romance'].includes(actionType)) {
        source.needs.social = Math.min(100, source.needs.social + 20);
      }
      io.emit('participant_updated', source);
    }

    io.emit('action_performed', {
      sourceId: socket.id,
      sourceName: socket.user.name,
      targetId: targetId,
      targetName: target ? target.name : targetId,
      actionType
    });
  });

  socket.on('submit_confessional_nomination', ({ vote1, vote2, reason1, reason2 }) => {
    if (!socket.user || socket.user.role !== 'PARTICIPANT') return;
    if (vote1) houseState.votes[vote1] = (houseState.votes[vote1] || 0) + 2;
    if (vote2) houseState.votes[vote2] = (houseState.votes[vote2] || 0) + 1;

    if (vote1 && !houseState.nominees.includes(vote1)) houseState.nominees.push(vote1);
    if (vote2 && !houseState.nominees.includes(vote2)) houseState.nominees.push(vote2);

    io.emit('votes_updated', houseState.votes);
    io.emit('nominees_updated', {
      nominees: houseState.nominees,
      votes: houseState.votes
    });
    io.emit('system_announcement', `¡${socket.user.name} completó su votación en el Confesionario!`);
  });

  socket.on('send_chat', (data) => {
    if (!socket.user) return;
    io.emit('chat_received', {
      senderId: socket.id,
      senderName: socket.user.name,
      role: socket.user.role,
      message: data.message,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('submit_vote', (nominee) => {
    if (!houseState.isVotingActive) return;
    houseState.votes[nominee] = (houseState.votes[nominee] || 0) + 1;
    io.emit('votes_updated', houseState.votes);
    io.emit('system_announcement', `¡Un espectador votó para expulsar a ${nominee}!`);
  });

  socket.on('admin_announcement', (text) => {
    if (!socket.user || socket.user.role !== 'ADMIN') return;
    io.emit('chat_received', {
      senderId: 'gran_hermano',
      senderName: 'GRAN HERMANO',
      role: 'ADMIN',
      message: text,
      timestamp: new Date().toISOString()
    });
    io.emit('system_announcement', `GRAN HERMANO: ${text}`);
  });

  socket.on('admin_set_nominees', (nominees) => {
    if (!socket.user || socket.user.role !== 'ADMIN') return;
    houseState.nominees = nominees;
    houseState.votes = nominees.reduce((acc, curr) => ({ ...acc, [curr]: 0 }), {});
    io.emit('nominees_updated', {
      nominees: houseState.nominees,
      votes: houseState.votes
    });
    io.emit('system_announcement', `Placa de nominados confirmada: ${nominees.join(', ')}`);
  });

  socket.on('admin_toggle_voting', (isActive) => {
    if (!socket.user || socket.user.role !== 'ADMIN') return;
    houseState.isVotingActive = isActive;
    io.emit('voting_status_updated', houseState.isVotingActive);
    io.emit('system_announcement', isActive ? '¡SE ABRE LA VOTACIÓN EN VIVO!' : 'VOTACIÓN CERRADA');
  });

  socket.on('disconnect', () => {
    if (!socket.user) return;

    if (socket.user.role === 'PARTICIPANT') {
      const participant = houseState.participants[socket.id];
      if (participant) {
        participant.isAI = true;
        participant.action = 'idle';
        io.emit('participant_updated', participant);
        io.emit('system_announcement', `${participant.name} se desconectó. Piloto automático IA activado.`);
        console.log(`[AI Takeover]: ${participant.name} ahora está en piloto automático.`);
      }
    } else if (socket.user.role === 'AUDIENCE') {
      delete houseState.audience[socket.id];
      io.emit('audience_count_update', Object.keys(houseState.audience).length);
    }
  });
});

// Bucle del Piloto Automático IA Isométrico
const botPhrases = [
  '¿Quién vota hoy en el confesionario?',
  '¡Qué lindo día para nadar en la pileta!',
  'Me voy a preparar algo en la cocina...',
  'El sillón del living está comodísimo'
];

setInterval(() => {
  const participants = Object.values(houseState.participants);
  participants.forEach((p) => {
    if (p.isAI) {
      // Movimiento de 1 o 2 baldosas dentro de la casa isométrica
      let nextCol = Math.max(1, Math.min(12, (p.col || 4) + Math.floor(Math.random() * 3) - 1));
      let nextRow = Math.max(1, Math.min(12, (p.row || 4) + Math.floor(Math.random() * 3) - 1));

      // Evitar meterse al agua de la piscina directamente
      if (nextCol >= 9 && nextCol <= 12 && nextRow >= 2 && nextRow <= 5) {
        nextCol = 8; // Borde de la piscina
      }

      p.col = nextCol;
      p.row = nextRow;
      const isoPos = gridToIso(nextCol, nextRow);
      p.x = isoPos.x;
      p.y = isoPos.y;
      p.action = Math.random() > 0.4 ? 'walking' : 'idle';

      io.emit('player_moved', {
        id: p.id,
        x: p.x,
        y: p.y
      });

      if (Math.random() < 0.12) {
        const phrase = botPhrases[Math.floor(Math.random() * botPhrases.length)];
        io.emit('chat_received', {
          senderId: p.id,
          senderName: p.name,
          role: 'PARTICIPANT',
          message: phrase,
          timestamp: new Date().toISOString()
        });
      }
    }
  });
}, 3800);

// Bucle de consumo gradual de necesidades (Sims / Reality Show)
setInterval(() => {
  const participants = Object.values(houseState.participants);
  if (participants.length === 0) return;

  participants.forEach((p) => {
    if (!p.needs) {
      p.needs = { energy: 85, hunger: 70, hygiene: 90, social: 80 };
    }
    // Desgaste gradual con el tiempo
    p.needs.energy = Math.max(0, p.needs.energy - 1);
    p.needs.hunger = Math.max(0, p.needs.hunger - 1.5);
    p.needs.hygiene = Math.max(0, p.needs.hygiene - 0.8);
    p.needs.social = Math.max(0, p.needs.social - 1);

    io.emit('participant_updated', p);
  });
}, 15000);

// Servir frontend compilado de producción en la misma URL y puerto
const distPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
  console.log(`[Gran Hermano Static] Sirviendo cliente web desde ${distPath}`);
}

server.listen(PORT, () => {
  console.log(`[Gran Hermano Server] corriendo en el puerto ${PORT}`);
});
