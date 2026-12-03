# 👁️ Gran Hermano Virtual (MVP)

Aplicación web multijugador en tiempo real con estética retro/isométrica (estilo Habbo Hotel) que simula la experiencia completa de Gran Hermano.

---

## 🚀 Cómo Iniciar

Puedes hacer doble click directamente en el archivo:
`iniciar-gran-hermano.bat`

O ejecutar manualmente en dos terminales:
1. **Servidor (Backend):**
   ```bash
   cd server
   npm start
   ```
2. **Cliente (Frontend):**
   ```bash
   cd client
   npm run dev
   ```
La aplicación se abrirá en `http://localhost:3000`.

---

## 👥 Credenciales de Prueba por Perfil

### 1. 👁️ Audiencia (Espectador)
- **Acceso:** Libre.
- **Dato requerido:** Cualquier apodo o nombre.
- **Funciones:**
  - Vista panorámica en tiempo real de la casa.
  - Feed de eventos en vivo (quién abraza a quién, quién cocina, etc.).
  - Placa de nominación: Puede emitir votos en vivo para eliminar a los nominados.
  - Contador de espectadores online.

### 2. 👤 Participante (Jugador de la Casa)
- **Acceso:** Restringido a correos con invitación.
- **Correos válidos para probar:**
  - `gonzalo@pedidosya.com`
  - `participante1@gh.com`
  - `participante2@gh.com`
  - `participante3@gh.com`
- **Funciones:**
  - **Movimiento:** Usá las **Flechas del teclado** o las teclas **W, A, S, D** para desplazarte con cadencia física de pasos (sin sensación de flotar).
  - **Habitaciones:** Explorá el **Living Principal**, **Dormitorio**, **Baño**, **Cocina & Comedor**, y el **Patio con Piscina**.
  - **Barras de Necesidades:** Mantené satisfechas tus 4 necesidades principales:
    - ⚡ **Energía:** Recuperala durmiendo en las camas dobles del dormitorio.
    - 🍔 **Hambre:** Recuperala cocinando en el horno o comiendo de la heladera.
    - 🚿 **Higiene:** Recuperala duchándote en el baño de la casa.
    - 💬 **Social:** Recuperala charlando, en los sillones o nadando en la pileta.
  - **Taller de Personalización de Personaje:** Antes de entrar a la casa, diseñá tu personaje eligiendo peinado, color de pelo, tono de piel, ropa superior, pantalón y accesorios con previsualización en vivo.
  - **Habitación del Confesionario VIP:** Ingresá al confesionario privado para nominar en secreto (2 votos y 1 voto con motivos) y dialogar a solas con la voz de Gran Hermano.
  - **Interacción entre participantes:** Hacé click sobre otro avatar para **Abrazar**, **Saludar**, **Pelear** o **Proponer relación**.
  - **Acciones personales:** Hacé click sobre tu propio avatar para **Hacer ejercicio**, **Bailar/Saltar** o **Sacarse la remera**.
  - **Chat de la casa:** Lo que escribes en la barra inferior aparece en globos de diálogo sobre la cabeza de tu personaje (estilo Habbo).
  - **Piloto Automático (IA Offline):** Si un participante cierra la pestaña, el servidor no lo borra: activa un piloto automático con IA para que su avatar siga deambulando e interactuando en la casa hasta que regrese.

### 3. 🛡️ Gran Hermano (Administrador / Ojo que todo lo ve)
- **Clave Maestra:** `gh-admin-secret-2026`
- **Funciones:**
  - **Altoparlante:** Transmite anuncios prioritarios a toda la pantalla de la casa (ej: *"Atención participantes: Por favor, colóquense los micrófonos"*).
  - **Placa de Nominados:** Selecciona participantes para mandarlos a placa de nominación.
  - **Votación en Vivo:** Abre o cierra la votación para que la audiencia decida quién se va.

---

## 🛠️ Tecnologías Utilizadas
- **Frontend UI:** React 18, Lucide Icons, CSS3 Moderno (Glassmorphism & Neon).
- **Motor Gráfico:** Phaser 3 (HTML5 Canvas 2D / Animaciones e interactividad isométrica 2:1).
- **Avatares y Animación:** Integración nativa con la API de Habbo Imaging y proxy con caché en memoria (`/api/avatar`), con soporte de poses (`std`, `wlk`, `sit`, `wav`, `spk`, `lay`), selector de 6 personajes emblemáticos y personalización por código de ropa Habbo.
- **Mobiliario y Baldosas:** Texturas dimétricas 2:1 auténticas (`tile_wood`, `tile_kitchen`, `tile_grass`, `tile_water`, `tile_carpet`) y mobiliario clásico oficial (Club Sofa, Trono de nominación, Heladera, Cocina, Plantas, Pantalla gigante y patito de pileta).
- **Mapa Estructurado:** Diseño de sala desacoplado en `client/public/assets/maps/house_layout.json` compatible con editores de mapas como Tiled.
- **Backend:** Node.js, Express, Socket.io (Arquitectura de servidor autoritativo).
- **Tiempo Real:** WebSockets con predicción del cliente y sincronización multi-sala.
