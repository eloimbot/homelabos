# Guía Rápida para Probar HomeLab OS en Windows

## 📋 Pasos para Ejecutar

### 1. Iniciar Docker Desktop

**IMPORTANTE**: Primero debes iniciar Docker Desktop

1. Busca "Docker Desktop" en el menú de inicio de Windows
2. Haz clic para abrirlo
3. Espera a que el icono de Docker en la bandeja del sistema muestre "Docker Desktop is running"

### 2. Ejecutar HomeLab OS

Una vez Docker esté ejecutándose:

1. Abre el Explorador de Archivos
2. Navega a: `C:\Users\user\Documents\homela os`
3. **Doble clic en `start-windows.bat`**

El script automáticamente:
- ✅ Verificará que Docker esté ejecutándose
- ✅ Creará el archivo `.env` con configuración por defecto
- ✅ Construirá la imagen Docker (puede tardar 5-10 minutos la primera vez)
- ✅ Iniciará el contenedor

### 3. Acceder a HomeLab OS

Cuando veas el mensaje "HomeLab OS esta ejecutandose!":

1. Abre tu navegador (Chrome, Firefox, Edge)
2. Ve a: **http://localhost:3000**
3. Inicia sesión con:
   - **Usuario**: `admin`
   - **Password**: `admin123`

## 🎮 Comandos Disponibles

### Ver Logs en Tiempo Real
Doble clic en: `logs-windows.bat`

### Detener HomeLab OS
Doble clic en: `stop-windows.bat`

### Reiniciar
1. Ejecuta `stop-windows.bat`
2. Ejecuta `start-windows.bat`

## 🔧 Solución de Problemas

### "Docker no esta ejecutandose"
- Inicia Docker Desktop desde el menú de inicio
- Espera a que aparezca el mensaje "Docker Desktop is running"
- Vuelve a ejecutar `start-windows.bat`

### El build falla
```cmd
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Puerto 3000 ya en uso
Edita `docker-compose.yml` y cambia:
```yaml
ports:
  - "3001:3000"  # Cambia 3000 por otro puerto
```

## 📊 Qué Esperar

Una vez dentro verás:

1. **Escritorio Web** con fondo oscuro y gradientes
2. **Dock** en la parte inferior con:
   - Botón Dashboard 📊
   - Botón Servicios ⚙️
   - Estadísticas del sistema en tiempo real
   - Reloj
   - Botón de logout

3. **Dashboard** (clic en 📊):
   - Tarjetas con uso de CPU, RAM, Disco
   - Barras de progreso con colores
   - Actualización en tiempo real cada 3 segundos

4. **Gestión de Servicios** (clic en ⚙️):
   - Formulario para añadir servicios
   - Tabla con servicios existentes
   - Botones para editar/eliminar

## 🎨 Características para Probar

- ✅ Arrastra las ventanas por la barra de título
- ✅ Minimiza/Maximiza/Cierra ventanas
- ✅ Abre múltiples ventanas simultáneamente
- ✅ Añade servicios con nombre, URL e icono
- ✅ Los iconos aparecen en el escritorio
- ✅ Doble clic en un icono abre el servicio
- ✅ Clic derecho en icono para eliminar
- ✅ Observa las estadísticas actualizarse en tiempo real

## 📁 Datos Persistentes

Los servicios que crees se guardan en:
```
C:\Users\user\Documents\homela os\data\services.json
```

Puedes hacer backup de esta carpeta `data\` para guardar tu configuración.

## 🚀 Comandos Docker Manuales (Avanzado)

Si prefieres usar comandos directamente:

```cmd
# Construir
docker compose build

# Iniciar
docker compose up -d

# Ver logs
docker compose logs -f

# Detener
docker compose down

# Reconstruir desde cero
docker compose down
docker compose build --no-cache
docker compose up -d
```

---

**¡Listo para probar! 🎉**

Ejecuta `start-windows.bat` y disfruta de tu HomeLab OS.
