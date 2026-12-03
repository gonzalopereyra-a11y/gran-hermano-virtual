FROM node:20-alpine

WORKDIR /app

# Instalar dependencias del cliente
COPY client/package*.json ./client/
RUN cd client && npm install

# Instalar dependencias del servidor
COPY server/package*.json ./server/
RUN cd server && npm install

# Copiar todo el código fuente
COPY . .

# Compilar frontend para producción
RUN cd client && npm run build

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server/index.js"]
