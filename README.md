# 🚀 Demo Redis - Optimización de Menú SICOINWEB

Esta aplicación demuestra cómo Redis puede optimizar drásticamente el tiempo de carga del menú lateral en SICOINWEB, reduciendo de **~9 segundos** a **~5-50ms**.

## 📋 Requisitos Previos

- **Node.js** v18 o superior
- **npm** v9 o superior
- **Redis** (opcional, funciona sin él pero sin caché)
- **Angular CLI** (se instala con las dependencias)

## 🛠️ Instalación

### 1. Instalar Redis (Opcional pero recomendado)

**Windows:**
- Descarga desde: https://github.com/microsoftarchive/redis/releases
- O usa WSL2 con Ubuntu

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis
```

**macOS:**
```bash
brew install redis
brew services start redis
```

**Verificar que Redis está corriendo:**
```bash
redis-cli ping
# Debe responder: PONG
```

### 2. Backend (Node.js + Express)

```bash
cd backend
npm install
npm start
```

El servidor estará en: http://localhost:3000

### 3. Frontend (Angular)

```bash
cd frontend
npm install
ng serve
# O si ng no está en PATH:
npx ng serve
```

La aplicación estará en: http://localhost:4200

## 🧪 Cómo Probar

1. **Primera carga:** Observa que el menú tarda ~8-10 segundos (simula consulta a Oracle)

2. **Recarga la página (F5):** El menú carga instantáneamente desde Redis (~5ms)

3. **Haz clic en "Cambiar Rol":** Esto invalida el caché

4. **Observa:** El menú volverá a tardar ~8-10 segundos

## 📊 Comparación de Rendimiento

| Escenario | Tiempo de Carga | Mejora |
|-----------|-----------------|--------|
| Sin Redis (Oracle) | ~9,000ms | - |
| Con Redis (Caché) | ~5-50ms | **99.5%** |

## 🏗️ Arquitectura

```
┌─────────────────┐
│  Angular 17     │  Frontend
│  (localhost:4200)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Node.js/Express│  Backend
│  (localhost:3000)│
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐ ┌───────────┐
│ Redis │ │  "Oracle" │
│ ~5ms  │ │   ~9s     │
└───────┘ └───────────┘
```

## 📁 Estructura del Proyecto

```
menu-redis-demo/
├── backend/
│   ├── package.json
│   └── server.js          # API con Redis
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── sidebar/
│   │   │   │       └── sidebar.component.ts
│   │   │   ├── services/
│   │   │   │   └── menu.service.ts
│   │   │   └── app.component.ts
│   │   ├── styles.css
│   │   ├── main.ts
│   │   └── index.html
│   ├── angular.json
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

## 🔧 Endpoints del API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/menu/:userId` | Obtiene el menú (usa caché si existe) |
| POST | `/api/menu/:userId/invalidar` | Invalida el caché (simula cambio de rol) |
| GET | `/api/cache/status/:userId` | Estado del caché para el usuario |
| GET | `/api/health` | Health check del servidor |

## 💻 Implementación para SICOINWEB (C#)

```csharp
// En tu proyecto .NET
// 1. Instalar: Install-Package StackExchange.Redis

using StackExchange.Redis;

public class MenuService
{
    private readonly IConnectionMultiplexer _redis;
    private readonly IDatabase _cache;

    public MenuService(IConnectionMultiplexer redis)
    {
        _redis = redis;
        _cache = redis.GetDatabase();
    }

    public async Task<Menu> ObtenerMenuAsync(string userId)
    {
        string cacheKey = $"menu:usuario:{userId}";
        
        // Intentar obtener del caché
        var cached = await _cache.StringGetAsync(cacheKey);
        
        if (!cached.IsNull)
        {
            // Retornar desde caché (~5ms)
            return JsonConvert.DeserializeObject<Menu>(cached);
        }

        // Consultar Oracle (~9s)
        var menu = await ObtenerMenuDesdeOracle(userId);
        
        // Guardar en caché (30 minutos)
        await _cache.StringSetAsync(
            cacheKey,
            JsonConvert.SerializeObject(menu),
            TimeSpan.FromMinutes(30)
        );

        return menu;
    }

    public async Task InvalidarCacheAsync(string userId)
    {
        string cacheKey = $"menu:usuario:{userId}";
        await _cache.KeyDeleteAsync(cacheKey);
    }
}
```

## 📝 Notas

- Si Redis no está disponible, la aplicación funciona pero sin caché
- El TTL del caché es de 30 minutos
- Los items del menú se generan aleatoriamente para demostración

## 🤝 Autor

Desarrollado para demostración de optimización de SICOINWEB con Redis.
