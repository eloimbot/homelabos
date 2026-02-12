#!/bin/bash

# Homelab OS - Proxmox LXC Installer
# Compatible with Ubuntu 22.04+

echo "🚀 Iniciando instalación de Homelab OS..."

# 1. Actualizar sistema
apt update && apt upgrade -y
apt install -y curl git build-essential

# 2. Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 3. Instalar PM2 globalmente
npm install -g pm2 ts-node typescript

# 4. Crear directorios y preparar archivos
mkdir -p /opt/homelab-os/files
cd /opt/homelab-os

# Clonar repositorio (ajustar con la URL real si es necesario o copiar archivos)
# git clone <URL_REPOS> .

# 5. Instalar dependencias
echo "📦 Instalando dependencias de Backend..."
cd backend && npm install
cd ..

echo "📦 Instalando dependencias de Frontend..."
cd frontend && npm install
cd ..

# 6. Construir Frontend (Opcional si se usa dev server)
# cd frontend && npm run build && cd ..

# 7. Iniciar con PM2
echo "⚙️ Configurando PM2..."
pm2 start ecosystem.config.js
pm2 save
pm2 startup

echo "✅ Instalación completada!"
echo "Accede a la interfaz en http://$(hostname -I | awk '{print $1}'):3000"
