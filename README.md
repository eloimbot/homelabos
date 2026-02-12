# HomeLab OS

<div align="center">
  <h3>🏠 Sistema de Gestión de Homelab con Interfaz Web tipo Escritorio</h3>
  <p>Gestiona tu homelab desde un escritorio web moderno, minimalista y eficiente</p>
</div>

---

## ✨ Características

- 🖥️ **Interfaz tipo Escritorio** - Experiencia similar a un sistema operativo desde el navegador
- 🪟 **Gestión de Ventanas** - Ventanas arrastrables, redimensionables, minimizables y maximizables
- 📊 **Monitoreo en Tiempo Real** - CPU, RAM, disco y estado de servicios actualizados en vivo
- ⚙️ **Gestión de Servicios** - Añade, edita y elimina servicios con interfaz visual
- 🎨 **Diseño Moderno** - Tema oscuro con efectos glassmorphism y animaciones suaves
- 🔒 **Autenticación** - Sistema de login con JWT
- 🐳 **Docker Ready** - Despliegue sencillo en contenedores
- 📱 **Responsive** - Adaptado a diferentes tamaños de pantalla

## 🚀 Instalación Rápida

### Requisitos Previos

- Ubuntu Server (o cualquier distribución Linux)
- Docker y Docker Compose

### Instalación Automática

```bash
# Clonar el repositorio
git clone <repository-url>
cd homela\ os

# Ejecutar script de instalación (instala Docker si es necesario)
sudo bash install.sh
```

El script instalará Docker automáticamente si no está presente y configurará todo el sistema.

### Instalación Manual

```bash
# Crear archivo .env
cp .env.example .env

# Editar credenciales (opcional)
nano .env

# Construir y ejecutar
docker compose up -d
```

## 📖 Uso

### Acceso

Abre tu navegador y accede a:
- `http://localhost:3000` (local)
- `http://<ip-del-servidor>:3000` (remoto)

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `admin123`

### Gestión de Servicios

1. Haz clic en el icono **Servicios** en el dock
2. Añade un nuevo servicio con:
   - Nombre
   - URL
   - Icono (URL de imagen)
   - Descripción
   - Categoría
3. Los servicios aparecerán como iconos en el escritorio
4. Doble clic para abrir el servicio en nueva pestaña

### Dashboard del Sistema

- Haz clic en **Dashboard** en el dock
- Visualiza en tiempo real:
  - Uso de CPU
  - Uso de memoria RAM
  - Uso de disco
  - Tiempo de actividad del sistema

## 🏗️ Arquitectura

```
homela os/
├── backend/                 # Servidor Node.js/Express
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── utils/          # Utilidades (DB, monitor)
│   │   ├── middleware/     # Autenticación
│   │   └── server.ts       # Servidor principal
│   └── package.json
├── frontend/               # Aplicación React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── utils/         # API client, WebSocket
│   │   ├── hooks/         # Custom hooks
│   │   └── types.ts       # TypeScript types
│   └── package.json
├── data/                   # Datos persistentes (JSON)
├── Dockerfile             # Imagen Docker
├── docker-compose.yml     # Configuración Docker Compose
└── install.sh            # Script de instalación
```

## 🔧 Configuración

### Variables de Entorno

Edita el archivo `.env`:

```env
PORT=3000
JWT_SECRET=tu-secreto-jwt-aleatorio
DEFAULT_USERNAME=admin
DEFAULT_PASSWORD=admin123
DATA_DIR=/app/data
```

### Persistencia de Datos

Los datos se almacenan en archivos JSON en el directorio `./data`:
- `services.json` - Configuración de servicios
- `users.json` - Usuarios del sistema

Para hacer backup:
```bash
cp -r data/ data-backup/
```

## 🐳 Despliegue en LXC

### Crear Contenedor LXC

```bash
# Crear contenedor Ubuntu
pct create 100 local:vztmpl/ubuntu-22.04-standard_22.04-1_amd64.tar.zst \
  --hostname homelab-os \
  --memory 2048 \
  --cores 2 \
  --net0 name=eth0,bridge=vmbr0,ip=dhcp

# Iniciar contenedor
pct start 100

# Acceder al contenedor
pct enter 100
```

### Instalar en LXC

```bash
# Dentro del contenedor LXC
apt update
apt install -y git

# Clonar y ejecutar instalación
git clone <repository-url>
cd homela\ os
bash install.sh
```

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/verify` - Verificar token

### Servicios
- `GET /api/services` - Listar servicios
- `POST /api/services` - Crear servicio
- `PUT /api/services/:id` - Actualizar servicio
- `DELETE /api/services/:id` - Eliminar servicio
- `GET /api/services/:id/health` - Verificar salud del servicio

### Sistema
- `GET /api/system/stats` - Estadísticas del sistema
- `GET /api/system/info` - Información del sistema

### WebSocket
- `ws://localhost:3000/ws` - Actualizaciones en tiempo real

## 🛠️ Desarrollo

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend se ejecutará en `http://localhost:5173` con proxy al backend.

## 🎨 Personalización

### Cambiar Tema

Edita `frontend/src/index.css` y modifica las variables CSS:

```css
:root {
  --bg-primary: #0f172a;
  --accent-primary: #3b82f6;
  /* ... más variables */
}
```

### Añadir Iconos Personalizados

Coloca iconos en `frontend/public/icons/` y usa la ruta `/icons/nombre.svg` al crear servicios.

## 🔍 Troubleshooting

### El contenedor no inicia

```bash
docker compose logs -f
```

### Error de permisos en data/

```bash
sudo chown -R 1000:1000 data/
```

### WebSocket no conecta

Verifica que el puerto 3000 esté accesible y no bloqueado por firewall.

## 📝 Licencia

MIT License - Libre para uso personal y comercial.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

---

<div align="center">
  <p>Hecho con ❤️ para la comunidad homelab</p>
</div>
