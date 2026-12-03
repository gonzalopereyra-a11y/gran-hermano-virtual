// HabboAssets.js - Gestor de recursos y texturas isométricas auténticas de Habbo Hotel
import { SERVER_URL } from '../config';

export const DEFAULT_PRESETS = {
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

export function getAvatarProxyUrl(serverUrl, figure, action = 'std', options = {}) {
  const { direction = 2, gesture = 'sml', size = 'm', frame = '' } = options;
  const baseUrl = (serverUrl || SERVER_URL).replace(/\/$/, '');
  let url = `${baseUrl}/api/avatar?figure=${encodeURIComponent(figure)}&action=${action}&direction=${direction}&head_direction=${direction}&gesture=${gesture}&size=${size}`;
  if (frame !== '') {
    url += `&frame=${frame}`;
  }
  return url;
}

// Pre-carga centralizada en Phaser de todos los assets de alta fidelidad
export function preloadHabboGameAssets(scene, serverUrl = SERVER_URL) {
  // 1. Mapa estructurado en formato Tiled / JSON
  scene.load.json('house_layout', '/assets/maps/house_layout.json');

  // 2. Baldosas Isométricas Dimétricas 2:1 (64x32)
  scene.load.image('tile_wood', '/assets/tiles/tile_wood.png');
  scene.load.image('tile_kitchen', '/assets/tiles/tile_kitchen.png');
  scene.load.image('tile_grass', '/assets/tiles/tile_grass.png');
  scene.load.image('tile_water', '/assets/tiles/tile_water.png');
  scene.load.image('tile_carpet', '/assets/tiles/tile_carpet.png');
  scene.load.image('tile_bedroom', '/assets/tiles/tile_bedroom.png');
  scene.load.image('tile_bathroom', '/assets/tiles/tile_bathroom.png');

  // 3. Paredes Isométricas
  scene.load.image('wall_left', '/assets/tiles/wall_left.png');
  scene.load.image('wall_right', '/assets/tiles/wall_right.png');

  // 4. Mobiliario Auténtico Habbo
  scene.load.image('club_sofa', '/assets/furni/club_sofa.png');
  scene.load.image('throne', '/assets/furni/throne.png');
  scene.load.image('fridge', '/assets/furni/fridge.png');
  scene.load.image('ktchn_oven', '/assets/furni/ktchn_oven.png');
  scene.load.image('plant_pineapple', '/assets/furni/plant_pineapple.png');
  scene.load.image('tv_luxus', '/assets/furni/tv_luxus.png');
  scene.load.image('duck', '/assets/furni/duck.png');
  scene.load.image('bed_polyfon', '/assets/furni/bed_polyfon.png');
  scene.load.image('bath', '/assets/furni/bath.png');
  scene.load.image('sink', '/assets/furni/sink.png');
  scene.load.image('toilet', '/assets/furni/toilet.png');

  // 5. Pre-carga de los avatares oficiales con todas sus poses y frames de animación
  Object.entries(DEFAULT_PRESETS).forEach(([key, preset]) => {
    preloadPresetAvatar(scene, key, preset.figure, serverUrl);
  });
}

function preloadPresetAvatar(scene, key, figure, serverUrl) {
  const poses = [
    { name: 'std', action: 'std', options: { gesture: 'sml' } },
    { name: 'wlk_0', action: 'wlk', options: { frame: 0, gesture: 'sml' } },
    { name: 'wlk_1', action: 'wlk', options: { frame: 1, gesture: 'sml' } },
    { name: 'wlk_2', action: 'wlk', options: { frame: 2, gesture: 'sml' } },
    { name: 'sit', action: 'sit', options: { gesture: 'sml' } },
    { name: 'wav', action: 'wav', options: { gesture: 'sml' } },
    { name: 'spk', action: 'std', options: { gesture: 'spk' } },
    { name: 'lay', action: 'lay', options: { gesture: 'sml' } }
  ];

  poses.forEach((p) => {
    const texKey = `avatar_${key}_${p.name}`;
    if (!scene.textures.exists(texKey)) {
      const url = getAvatarProxyUrl(serverUrl, figure, p.action, p.options);
      scene.load.image(texKey, url);
    }
  });
}

// Carga dinámica en tiempo de ejecución para usuarios con avatares personalizados
export function ensureAvatarLoaded(scene, figure, serverUrl = SERVER_URL, onComplete) {
  // Crear identificador seguro para la textura
  const hash = Math.abs(figure.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0)).toString(36);
  const prefix = `dyn_${hash}`;

  const stdKey = `avatar_${prefix}_std`;
  if (scene.textures.exists(stdKey)) {
    if (onComplete) onComplete(prefix);
    return prefix;
  }

  const poses = [
    { name: 'std', action: 'std', options: { gesture: 'sml' } },
    { name: 'wlk_0', action: 'wlk', options: { frame: 0, gesture: 'sml' } },
    { name: 'wlk_1', action: 'wlk', options: { frame: 1, gesture: 'sml' } },
    { name: 'wlk_2', action: 'wlk', options: { frame: 2, gesture: 'sml' } },
    { name: 'sit', action: 'sit', options: { gesture: 'sml' } },
    { name: 'wav', action: 'wav', options: { gesture: 'sml' } },
    { name: 'spk', action: 'std', options: { gesture: 'spk' } },
    { name: 'lay', action: 'lay', options: { gesture: 'sml' } }
  ];

  poses.forEach((p) => {
    const texKey = `avatar_${prefix}_${p.name}`;
    const url = getAvatarProxyUrl(serverUrl, figure, p.action, p.options);
    scene.load.image(texKey, url);
  });

  scene.load.once('complete', () => {
    if (onComplete) onComplete(prefix);
  });

  scene.load.start();
  return prefix;
}

// Fallbacks de seguridad en caso de falla de red o primer render instantáneo
export function generateFallbackTextures(scene) {
  const tm = scene.textures;

  // Sombra genérica de avatar
  if (!tm.exists('avatar_shadow')) {
    const canvas = document.createElement('canvas');
    canvas.width = 36;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(18, 8, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    tm.addCanvas('avatar_shadow', canvas);
  }

  // Avatar temporal por si la imagen tarda unos milisegundos en cargar
  if (!tm.exists('avatar_placeholder')) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 110;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(20, 20, 24, 70);
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(20, 20, 24, 70);
    tm.addCanvas('avatar_placeholder', canvas);
  }
}
