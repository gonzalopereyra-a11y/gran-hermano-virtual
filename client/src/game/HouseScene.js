import Phaser from 'phaser';
import {
  preloadHabboGameAssets,
  ensureAvatarLoaded,
  generateFallbackTextures,
  DEFAULT_PRESETS
} from './HabboAssets';
import { SERVER_URL } from '../config';

export default class HouseScene extends Phaser.Scene {
  constructor() {
    super('HouseScene');
    this.avatars = {};
    this.socket = null;
    this.currentUser = null;
    this.onSelectTarget = null;
    this.onSelectObject = null;
    this.onOpenConfessional = null;
    this.initParticipants = {};
    this.serverUrl = SERVER_URL;

    this.gridCols = 16;
    this.gridRows = 16;
    this.tileWidth = 64;
    this.tileHeight = 32;
    this.originX = 500;
    this.originY = 70;
    this.layoutData = null;

    // Control de teclado y físicas de pasos
    this.cursors = null;
    this.wasd = null;
    this.walkStep = 0;
    this.walkTimer = 0;
    this.walkFrame = 0;
    this.lastEmitMoveTime = 0;
    this.isKeyboardMoving = false;
  }

  init(data) {
    if (data) {
      this.socket = data.socket;
      this.currentUser = data.currentUser;
      this.onSelectTarget = data.onSelectTarget;
      this.onSelectObject = data.onSelectObject;
      this.onOpenConfessional = data.onOpenConfessional;
      this.initParticipants = data.participants || {};
      if (data.serverUrl) this.serverUrl = data.serverUrl;
    }
  }

  preload() {
    preloadHabboGameAssets(this, this.serverUrl);
  }

  create() {
    generateFallbackTextures(this);

    // Configuración de teclado (Flechas y WASD)
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    // Cargar mapa estructurado con habitaciones
    this.layoutData = this.cache.json.get('house_layout');
    if (this.layoutData && this.layoutData.grid) {
      this.gridCols = this.layoutData.grid.cols || 16;
      this.gridRows = this.layoutData.grid.rows || 16;
      this.tileWidth = this.layoutData.grid.tileWidth || 64;
      this.tileHeight = this.layoutData.grid.tileHeight || 32;
      this.originX = this.layoutData.grid.originX || 500;
      this.originY = this.layoutData.grid.originY || 70;
    }

    // 1. Construir las diferentes habitaciones de la casa
    this.buildIsometricHouse();

    // 2. Colocar muebles temáticos por habitación
    this.setupFurniture();

    // 3. Sockets y eventos en tiempo real
    this.setupSockets();

    // 4. Cargar participantes iniciales
    if (this.initParticipants && Object.keys(this.initParticipants).length > 0) {
      this.setInitialParticipants(this.initParticipants);
    }
  }

  gridToIso(col, row) {
    return {
      x: (col - row) * (this.tileWidth / 2) + this.originX,
      y: (col + row) * (this.tileHeight / 2) + this.originY
    };
  }

  isoToGrid(x, y) {
    const dx = x - this.originX;
    const dy = y - this.originY;
    const col = Math.round((dx / (this.tileWidth / 2) + dy / (this.tileHeight / 2)) / 2);
    const row = Math.round((dy / (this.tileHeight / 2) - dx / (this.tileWidth / 2)) / 2);
    return { col, row };
  }

  buildIsometricHouse() {
    // Paredes traseras perimetrales
    for (let c = 0; c < this.gridCols; c++) {
      const pos = this.gridToIso(c, 0);
      this.add.image(pos.x - 16, pos.y - 48, 'wall_left').setOrigin(0.5, 0.5).setDepth(1);
    }
    for (let r = 0; r < this.gridRows; r++) {
      const pos = this.gridToIso(0, r);
      this.add.image(pos.x + 16, pos.y - 48, 'wall_right').setOrigin(0.5, 0.5).setDepth(1);
    }

    // Paredes divisorias interiores para separar habitaciones:
    // Pared divisoria entre Dormitorio y Baño (row 5)
    for (let c = 0; c <= 6; c++) {
      if (c === 3) continue; // Puerta de paso libre
      const p = this.gridToIso(c, 6);
      this.add.image(p.x - 16, p.y - 32, 'wall_left').setScale(0.85).setDepth(p.y);
    }

    // Pared divisoria entre Cocina y Living (col 6)
    for (let r = 9; r <= 15; r++) {
      if (r === 12) continue; // Puerta hacia la cocina
      const p = this.gridToIso(6, r);
      this.add.image(p.x + 16, p.y - 32, 'wall_right').setScale(0.85).setDepth(p.y);
    }

    // Pisos de cada habitación
    for (let c = 0; c < this.gridCols; c++) {
      for (let r = 0; r < this.gridRows; r++) {
        const pos = this.gridToIso(c, r);
        let tileKey = 'tile_wood'; // Living default

        // 1. Dormitorio (Norte: cols 0..6, rows 0..5)
        if (c <= 6 && r <= 5) {
          tileKey = 'tile_bedroom';
        }
        // 2. Baño (cols 0..2, rows 6..8)
        else if (c <= 2 && r >= 6 && r <= 8) {
          tileKey = 'tile_bathroom';
        }
        // 3. Cocina & Comedor (cols 0..6, rows 9..15)
        else if (c <= 6 && r >= 9) {
          tileKey = 'tile_kitchen';
        }
        // 4. Confesionario Wing (cols 9..15, rows 9..15)
        else if (c >= 9 && r >= 9) {
          tileKey = 'tile_carpet';
        }
        // 5. Patio y Piscina (cols 9..15, rows 0..8)
        else if (c >= 9 && r <= 8) {
          if (c >= 10 && c <= 14 && r >= 2 && r <= 6) {
            tileKey = 'tile_water';
          } else {
            tileKey = 'tile_grass';
          }
        }

        const tile = this.add.image(pos.x, pos.y, tileKey).setOrigin(0.5, 0.5);
        tile.setDepth(2);
      }
    }
  }

  setupFurniture() {
    const furniList = this.layoutData?.furniture || [];

    furniList.forEach((item) => {
      const pos = this.gridToIso(item.col, item.row);
      const sprite = this.add.image(pos.x, pos.y + (item.offsetY || 0), item.texture);
      sprite.setOrigin(item.originX ?? 0.5, item.originY ?? 0.7);
      sprite.setDepth(pos.y + (item.depthOffset || 8));

      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', (pointer) => {
        pointer.event.stopPropagation();
        if (item.type === 'confesionario') {
          if (this.onOpenConfessional) this.onOpenConfessional();
        } else if (this.onSelectObject) {
          this.onSelectObject(item.type);
        }
      });

      // Animación suave del patito en la piscina
      if (item.animated) {
        this.tweens.add({
          targets: sprite,
          y: sprite.y - 4,
          duration: 1200,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }
    });
  }

  // Bucle de actualización para control por teclado con sensación de pasos y pisadas
  update(time, delta) {
    if (!this.currentUser || this.currentUser.role !== 'PARTICIPANT') return;
    const myAvatar = this.avatars[this.currentUser.id];
    if (!myAvatar) return;

    let moveX = 0;
    let moveY = 0;

    const left = this.cursors.left.isDown || this.wasd.left.isDown;
    const right = this.cursors.right.isDown || this.wasd.right.isDown;
    const up = this.cursors.up.isDown || this.wasd.up.isDown;
    const down = this.cursors.down.isDown || this.wasd.down.isDown;

    if (left) moveX -= 1;
    if (right) moveX += 1;
    if (up) moveY -= 1;
    if (down) moveY += 1;

    const isMoving = moveX !== 0 || moveY !== 0;

    if (isMoving) {
      // Normalizar vector para velocidad homogénea
      const len = Math.sqrt(moveX * moveX + moveY * moveY);
      const speed = 0.16 * delta;

      const deltaX = (moveX / len) * speed;
      const deltaY = (moveY / len) * speed * 0.7; // Perspectiva 2:1

      const newX = myAvatar.x + deltaX;
      const newY = myAvatar.y + deltaY;

      // Colisiones con los límites de la casa
      const minX = 140;
      const maxX = 860;
      const minY = 90;
      const maxY = 570;

      if (newX >= minX && newX <= maxX && newY >= minY && newY <= maxY) {
        myAvatar.x = newX;
        myAvatar.y = newY;
        myAvatar.setDepth(newY + 15);
      }

      // Animación de pisadas y cadencia de pasos (Footstep Bobbing)
      this.walkStep += delta * 0.016;
      const bobOffset = Math.sin(this.walkStep * 10) * 2.2;
      if (myAvatar.spriteImage) {
        myAvatar.spriteImage.y = bobOffset;
      }

      // Ciclo de cuadros de caminata de Habbo
      this.walkTimer += delta;
      if (this.walkTimer > 110) {
        this.walkTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 3;
        const prefix = myAvatar.avatarPrefix || 'marcos';
        const walkTex = `avatar_${prefix}_wlk_${this.walkFrame}`;
        if (this.textures.exists(walkTex)) {
          myAvatar.spriteImage.setTexture(walkTex);
        }
      }

      this.isKeyboardMoving = true;

      // Sincronizar posición con el servidor vía socket cada 80ms
      if (time - this.lastEmitMoveTime > 80) {
        this.lastEmitMoveTime = time;
        const gridPos = this.isoToGrid(myAvatar.x, myAvatar.y);
        this.socket.emit('player_move', {
          x: myAvatar.x,
          y: myAvatar.y,
          col: gridPos.col,
          row: gridPos.row,
          pose: 'stand'
        });
      }
    } else if (this.isKeyboardMoving) {
      // Al soltar las teclas, resetear pisada y volver a pose parado
      this.isKeyboardMoving = false;
      this.walkStep = 0;
      if (myAvatar.spriteImage) {
        myAvatar.spriteImage.y = 0;
      }
      this.setAvatarPose(myAvatar, 'stand');

      const gridPos = this.isoToGrid(myAvatar.x, myAvatar.y);
      this.socket.emit('player_move', {
        x: myAvatar.x,
        y: myAvatar.y,
        col: gridPos.col,
        row: gridPos.row,
        pose: 'stand'
      });
    }
  }

  setupSockets() {
    if (!this.socket) return;

    this.socket.on('player_moved', (data) => {
      // Ignorar actualizaciones de mi propio avatar (controlado por teclado)
      if (this.currentUser && data.id === this.currentUser.id) return;

      const avatar = this.avatars[data.id];
      if (avatar) {
        if (data.pose && data.pose !== avatar.avatarPose) {
          this.setAvatarPose(avatar, data.pose);
        }
        this.walkRemoteAvatarTo(avatar, data.x, data.y);
      }
    });

    this.socket.on('participant_updated', (participant) => {
      this.addOrUpdateAvatar(participant);
    });

    this.socket.on('chat_received', (data) => {
      const avatar = this.avatars[data.senderId];
      if (avatar) {
        this.showHabboSpeechBubble(avatar, data.message, data.role);
        if (avatar.avatarPose === 'stand') {
          this.setAvatarPose(avatar, 'spk');
          this.time.delayedCall(3000, () => {
            if (avatar.avatarPose === 'spk') {
              this.setAvatarPose(avatar, 'stand');
            }
          });
        }
      }
    });

    this.socket.on('action_performed', (data) => {
      const sourceAvatar = this.avatars[data.sourceId];
      if (sourceAvatar) {
        this.handleRemoteAction(sourceAvatar, data.actionType);
      }
    });
  }

  walkRemoteAvatarTo(avatarContainer, targetX, targetY) {
    if (avatarContainer.avatarPose !== 'stand') {
      avatarContainer.avatarPose = 'stand';
    }

    const prefix = avatarContainer.avatarPrefix || 'marcos';
    let frame = 0;

    if (avatarContainer.walkTimer) {
      avatarContainer.walkTimer.remove();
    }

    avatarContainer.walkTimer = this.time.addEvent({
      delay: 100,
      loop: true,
      callback: () => {
        frame = (frame + 1) % 3;
        const walkTex = `avatar_${prefix}_wlk_${frame}`;
        if (this.textures.exists(walkTex)) {
          avatarContainer.spriteImage.setTexture(walkTex);
        }
      }
    });

    this.tweens.add({
      targets: avatarContainer,
      x: targetX,
      y: targetY,
      duration: 120,
      ease: 'Linear',
      onUpdate: () => {
        avatarContainer.setDepth(avatarContainer.y + 15);
      },
      onComplete: () => {
        if (avatarContainer.walkTimer) {
          avatarContainer.walkTimer.remove();
          avatarContainer.walkTimer = null;
        }
        this.setAvatarPose(avatarContainer, 'stand');
      }
    });
  }

  executeAction(actionType) {
    const myAvatar = this.avatars[this.currentUser?.id];
    if (!myAvatar) return;

    if (actionType === 'sentarse') {
      const seatPos = this.gridToIso(4, 5);
      myAvatar.x = seatPos.x;
      myAvatar.y = seatPos.y - 4;
      this.setAvatarPose(myAvatar, 'sit');
      myAvatar.setDepth(seatPos.y + 12);
      this.socket.emit('player_action', { actionType: 'sentarse' });
    } else if (actionType === 'dormir' || actionType === 'cama') {
      const bedPos = this.gridToIso(2, 2);
      myAvatar.x = bedPos.x;
      myAvatar.y = bedPos.y - 6;
      this.setAvatarPose(myAvatar, 'lay');
      myAvatar.setDepth(bedPos.y + 14);
      this.showActionEffect(myAvatar, 'dormir');
      this.socket.emit('player_action', { actionType: 'dormir' });
    } else if (actionType === 'ducha' || actionType === 'bano') {
      const bathPos = this.gridToIso(1, 7);
      myAvatar.x = bathPos.x;
      myAvatar.y = bathPos.y - 6;
      this.showActionEffect(myAvatar, 'ducha');
      this.socket.emit('player_action', { actionType: 'ducha' });
    } else if (actionType === 'confesar' || actionType === 'confesionario') {
      if (this.onOpenConfessional) {
        this.onOpenConfessional();
      }
    } else if (actionType === 'cocinar') {
      const cookPos = this.gridToIso(3, 11);
      myAvatar.x = cookPos.x;
      myAvatar.y = cookPos.y;
      this.showActionEffect(myAvatar, 'cocinar');
      this.socket.emit('player_action', { actionType: 'cocinar' });
    } else if (actionType === 'saludar') {
      this.setAvatarPose(myAvatar, 'wav');
      this.showActionEffect(myAvatar, 'saludar');
      this.socket.emit('player_action', { actionType: 'saludar' });
      this.time.delayedCall(2200, () => {
        if (myAvatar.avatarPose === 'wav') {
          this.setAvatarPose(myAvatar, 'stand');
        }
      });
    } else {
      this.showActionEffect(myAvatar, actionType);
      this.socket.emit('player_action', { actionType });
    }
  }

  handleRemoteAction(avatarContainer, actionType) {
    if (actionType === 'sentarse') {
      this.setAvatarPose(avatarContainer, 'sit');
    } else if (actionType === 'dormir') {
      this.setAvatarPose(avatarContainer, 'lay');
    } else if (actionType === 'saludar') {
      this.setAvatarPose(avatarContainer, 'wav');
      this.time.delayedCall(2200, () => {
        if (avatarContainer.avatarPose === 'wav') {
          this.setAvatarPose(avatarContainer, 'stand');
        }
      });
    }
    this.showActionEffect(avatarContainer, actionType);
  }

  resolveAvatarPrefix(participant) {
    if (!participant) return 'marcos';

    const foundPreset = Object.entries(DEFAULT_PRESETS).find(([key, preset]) => {
      if (participant.figure && participant.figure === preset.figure) return true;
      if (participant.name && participant.name.toLowerCase().includes(preset.name.toLowerCase())) return true;
      return false;
    });

    if (foundPreset) return foundPreset[0];

    if (participant.name && participant.name.toLowerCase().includes('gonzalo')) {
      return 'gonzalo';
    }

    if (participant.figure) {
      return ensureAvatarLoaded(this, participant.figure, this.serverUrl, (prefix) => {
        const container = this.avatars[participant.id];
        if (container) {
          container.avatarPrefix = prefix;
          this.setAvatarPose(container, container.avatarPose || 'stand');
        }
      });
    }

    return 'marcos';
  }

  setAvatarPose(avatarContainer, pose) {
    if (!avatarContainer || !avatarContainer.spriteImage) return;
    avatarContainer.avatarPose = pose;

    const prefix = avatarContainer.avatarPrefix || 'marcos';
    let textureKey = `avatar_${prefix}_${pose}`;

    if (!this.textures.exists(textureKey)) {
      if (pose === 'lay') textureKey = `avatar_${prefix}_sit`;
      else if (pose === 'wav' || pose === 'spk') textureKey = `avatar_${prefix}_std`;
      else textureKey = `avatar_${prefix}_std`;
    }

    if (this.textures.exists(textureKey)) {
      avatarContainer.spriteImage.setTexture(textureKey);
    }
  }

  addOrUpdateAvatar(participant) {
    if (!participant || !participant.id) return;
    let container = this.avatars[participant.id];

    if (!container) {
      let spawnX = participant.x;
      let spawnY = participant.y;
      if (!spawnX || spawnX < 80 || spawnX > 720) {
        const defaultPos = this.gridToIso(4, 4);
        spawnX = defaultPos.x;
        spawnY = defaultPos.y;
      }

      container = this.add.container(spawnX, spawnY);
      const prefix = this.resolveAvatarPrefix(participant);
      container.avatarPrefix = prefix;

      const shadow = this.add.image(0, 38, 'avatar_shadow').setOrigin(0.5, 0.5);

      let initialTex = `avatar_${prefix}_std`;
      if (!this.textures.exists(initialTex)) {
        initialTex = 'avatar_placeholder';
      }

      const avatarSprite = this.add.image(0, 0, initialTex).setOrigin(0.5, 0.85);
      container.spriteImage = avatarSprite;

      const nameTag = this.add.text(0, -56, participant.name, {
        fontFamily: 'Inter',
        fontSize: '11px',
        fontWeight: 'bold',
        color: '#ffffff',
        backgroundColor: '#0a0a0acc',
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);

      const aiTag = this.add.text(0, -72, '🤖 PILOTO IA', {
        fontFamily: 'Inter',
        fontSize: '9px',
        color: '#ffeb3b',
        fontStyle: 'bold',
        backgroundColor: '#000000aa',
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5);
      aiTag.setVisible(Boolean(participant.isAI));

      container.add([shadow, avatarSprite, nameTag, aiTag]);
      container.setSize(44, 75);
      container.setDepth(spawnY + 15);
      container.avatarPose = 'stand';

      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', (pointer) => {
        pointer.event.stopPropagation();
        if (this.onSelectTarget) {
          this.onSelectTarget(participant);
        }
      });

      this.avatars[participant.id] = container;
    } else {
      if (this.currentUser && participant.id !== this.currentUser.id) {
        container.x = participant.x;
        container.y = participant.y;
        container.setDepth(participant.y + 15);
      }

      const aiTag = container.getAt(3);
      if (aiTag) {
        aiTag.setVisible(Boolean(participant.isAI));
      }
    }
  }

  setInitialParticipants(participants) {
    if (!participants) return;
    Object.values(participants).forEach((p) => {
      this.addOrUpdateAvatar(p);
    });
  }

  showHabboSpeechBubble(avatarContainer, text, role) {
    const bubble = this.add.container(avatarContainer.x, avatarContainer.y - 82);
    bubble.setDepth(9999);

    const isGH = role === 'ADMIN';

    const txt = this.add.text(0, 0, text, {
      fontFamily: 'Inter',
      fontSize: '12px',
      color: isGH ? '#ffffff' : '#000000',
      fontStyle: isGH ? 'bold' : 'normal',
      wordWrap: { width: 170 }
    }).setOrigin(0.5);

    const bgWidth = Math.max(txt.width + 18, 50);
    const bgHeight = txt.height + 14;

    const bg = this.add.rectangle(
      0,
      0,
      bgWidth,
      bgHeight,
      isGH ? 0xd50000 : 0xffffff
    ).setStrokeStyle(2, 0x111111);

    const tail = this.add.triangle(
      0,
      bgHeight / 2 + 3,
      -5, 0,
      5, 0,
      0, 6,
      isGH ? 0xd50000 : 0xffffff
    );

    bubble.add([bg, tail, txt]);

    bubble.setScale(0.8);
    this.tweens.add({
      targets: bubble,
      scale: 1,
      duration: 150,
      ease: 'Back.easeOut'
    });

    this.tweens.add({
      targets: bubble,
      alpha: 0,
      y: bubble.y - 20,
      delay: 4200,
      duration: 500,
      onComplete: () => bubble.destroy()
    });
  }

  showActionEffect(avatarContainer, actionType) {
    let emoji = '✨';
    if (actionType === 'abrazar') emoji = '🫂';
    if (actionType === 'saludar') emoji = '👋';
    if (actionType === 'golpear') emoji = '🥊';
    if (actionType === 'romance') emoji = '💖';
    if (actionType === 'ejercicio') emoji = '💪';
    if (actionType === 'sacar_remera') emoji = '🎽';
    if (actionType === 'sentarse') emoji = '🛋️';
    if (actionType === 'cocinar') emoji = '🍳';
    if (actionType === 'dormir') emoji = '💤';
    if (actionType === 'ducha') emoji = '🚿';
    if (actionType === 'confesar') emoji = '🔴';
    if (actionType === 'pileta' || actionType === 'nadar') emoji = '🏊';

    const effectText = this.add.text(avatarContainer.x, avatarContainer.y - 70, emoji, {
      fontSize: '34px'
    }).setOrigin(0.5);
    effectText.setDepth(9999);

    this.tweens.add({
      targets: effectText,
      y: effectText.y - 35,
      alpha: 0,
      duration: 1400,
      ease: 'Power2',
      onComplete: () => effectText.destroy()
    });
  }
}
