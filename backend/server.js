const express = require('express');
const cors = require('cors');
const redis = require('redis');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Cliente Redis
let redisClient = null;
let redisConnected = false;

// Intentar conectar a Redis
async function connectRedis() {
    try {
        redisClient = redis.createClient({
            url: 'redis://localhost:6379'
        });
        
        redisClient.on('error', (err) => {
            console.log('⚠️  Redis no disponible, usando modo sin caché');
            redisConnected = false;
        });
        
        redisClient.on('connect', () => {
            console.log('✅ Conectado a Redis');
            redisConnected = true;
        });
        
        await redisClient.connect();
    } catch (error) {
        console.log('⚠️  Redis no disponible, la aplicación funcionará sin caché');
        redisConnected = false;
    }
}

connectRedis();

// ============================================
// GENERADOR DE MENÚ ALEATORIO
// ============================================
function generarMenuAleatorio() {
    const iconos = ['📊', '📁', '⚙️', '👥', '📋', '💰', '📈', '🔧', '📝', '🔍', '📅', '🏛️', '💳', '📑', '🔐'];
    
    const modulosPrincipales = [
        'Dashboard', 'Presupuesto', 'Contabilidad', 'Tesorería', 'Compras',
        'Inventario', 'Recursos Humanos', 'Reportes', 'Administración', 'Configuración',
        'Nómina', 'Activos Fijos', 'Cuentas por Pagar', 'Cuentas por Cobrar', 'Auditoría'
    ];
    
    const submenus = {
        'Dashboard': ['Resumen General', 'Indicadores KPI', 'Alertas', 'Gráficos'],
        'Presupuesto': ['Formulación', 'Modificaciones', 'Ejecución', 'Cuotas', 'Compromisos'],
        'Contabilidad': ['Plan de Cuentas', 'Diario General', 'Mayor General', 'Balance', 'Estados Financieros'],
        'Tesorería': ['Caja', 'Bancos', 'Conciliación', 'Pagos', 'Cheques'],
        'Compras': ['Requisiciones', 'Órdenes de Compra', 'Proveedores', 'Cotizaciones', 'Contratos'],
        'Inventario': ['Artículos', 'Entradas', 'Salidas', 'Kardex', 'Toma Física'],
        'Recursos Humanos': ['Empleados', 'Puestos', 'Organigrama', 'Vacaciones', 'Permisos'],
        'Reportes': ['Financieros', 'Operativos', 'Gerenciales', 'Personalizados', 'Exportar'],
        'Administración': ['Usuarios', 'Roles', 'Permisos', 'Bitácora', 'Parámetros'],
        'Configuración': ['General', 'Empresa', 'Ejercicio Fiscal', 'Monedas', 'Impuestos'],
        'Nómina': ['Cálculo', 'Deducciones', 'Bonificaciones', 'Planilla IGSS', 'ISR'],
        'Activos Fijos': ['Registro', 'Depreciación', 'Bajas', 'Revaluaciones', 'Inventario'],
        'Cuentas por Pagar': ['Facturas', 'Anticipos', 'Retenciones', 'Programación', 'Histórico'],
        'Cuentas por Cobrar': ['Facturación', 'Cobros', 'Clientes', 'Antigüedad', 'Mora'],
        'Auditoría': ['Logs del Sistema', 'Transacciones', 'Cambios', 'Sesiones', 'Reportes']
    };
    
    // Seleccionar entre 8 y 12 módulos aleatorios
    const numModulos = Math.floor(Math.random() * 5) + 8;
    const modulosSeleccionados = [...modulosPrincipales]
        .sort(() => Math.random() - 0.5)
        .slice(0, numModulos);
    
    const menu = modulosSeleccionados.map((modulo, index) => {
        const icono = iconos[index % iconos.length];
        const hijos = submenus[modulo] || ['Opción 1', 'Opción 2', 'Opción 3'];
        
        return {
            id: index + 1,
            nombre: modulo,
            icono: icono,
            ruta: `/${modulo.toLowerCase().replace(/ /g, '-')}`,
            hijos: hijos.map((hijo, hijoIndex) => ({
                id: (index + 1) * 100 + hijoIndex + 1,
                nombre: hijo,
                ruta: `/${modulo.toLowerCase().replace(/ /g, '-')}/${hijo.toLowerCase().replace(/ /g, '-')}`
            }))
        };
    });
    
    return menu;
}

// ============================================
// SIMULAR CARGA LENTA (Como consulta a Oracle)
// ============================================
function simularCargaLenta() {
    return new Promise((resolve) => {
        // Simular entre 8 y 10 segundos de carga
        const tiempoCarga = Math.floor(Math.random() * 2000) + 8000;
        setTimeout(() => {
            resolve(generarMenuAleatorio());
        }, tiempoCarga);
    });
}

// ============================================
// ENDPOINTS
// ============================================

// Obtener menú (con caché de Redis)
app.get('/api/menu/:userId', async (req, res) => {
    const { userId } = req.params;
    const cacheKey = `menu:usuario:${userId}`;
    const startTime = Date.now();
    
    try {
        // Intentar obtener del caché si Redis está disponible
        if (redisConnected && redisClient) {
            const cachedMenu = await redisClient.get(cacheKey);
            
            if (cachedMenu) {
                const endTime = Date.now();
                console.log(`✅ Menú obtenido de CACHÉ para usuario ${userId} en ${endTime - startTime}ms`);
                
                return res.json({
                    success: true,
                    fromCache: true,
                    tiempoCarga: endTime - startTime,
                    mensaje: `Cargado desde Redis en ${endTime - startTime}ms`,
                    data: JSON.parse(cachedMenu)
                });
            }
        }
        
        // Si no está en caché, simular carga lenta desde "Oracle"
        console.log(`⏳ Cargando menú desde "Oracle" para usuario ${userId}...`);
        const menu = await simularCargaLenta();
        
        // Guardar en caché si Redis está disponible (expira en 30 minutos)
        if (redisConnected && redisClient) {
            await redisClient.setEx(cacheKey, 1800, JSON.stringify(menu));
            console.log(`💾 Menú guardado en caché para usuario ${userId}`);
        }
        
        const endTime = Date.now();
        console.log(`✅ Menú cargado desde "Oracle" para usuario ${userId} en ${endTime - startTime}ms`);
        
        res.json({
            success: true,
            fromCache: false,
            tiempoCarga: endTime - startTime,
            mensaje: `Cargado desde Oracle en ${((endTime - startTime) / 1000).toFixed(1)}s`,
            data: menu
        });
        
    } catch (error) {
        console.error('Error al obtener menú:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al cargar el menú',
            error: error.message
        });
    }
});

// Invalidar caché (simular cambio de rol)
app.post('/api/menu/:userId/invalidar', async (req, res) => {
    const { userId } = req.params;
    const cacheKey = `menu:usuario:${userId}`;
    
    try {
        if (redisConnected && redisClient) {
            await redisClient.del(cacheKey);
            console.log(`🗑️  Caché invalidado para usuario ${userId}`);
        }
        
        res.json({
            success: true,
            mensaje: `Caché invalidado para usuario ${userId}. El próximo request cargará desde Oracle.`
        });
        
    } catch (error) {
        console.error('Error al invalidar caché:', error);
        res.status(500).json({
            success: false,
            mensaje: 'Error al invalidar caché',
            error: error.message
        });
    }
});

// Verificar estado del caché
app.get('/api/cache/status/:userId', async (req, res) => {
    const { userId } = req.params;
    const cacheKey = `menu:usuario:${userId}`;
    
    try {
        let hasCache = false;
        let ttl = 0;
        
        if (redisConnected && redisClient) {
            const exists = await redisClient.exists(cacheKey);
            hasCache = exists === 1;
            
            if (hasCache) {
                ttl = await redisClient.ttl(cacheKey);
            }
        }
        
        res.json({
            success: true,
            redisConnected,
            hasCache,
            ttl: ttl > 0 ? ttl : 0,
            mensaje: hasCache 
                ? `Caché activo (expira en ${Math.floor(ttl / 60)} minutos)` 
                : 'Sin caché'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            mensaje: 'Error al verificar caché',
            error: error.message
        });
    }
});

// Estado del servidor
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        redisConnected,
        timestamp: new Date().toISOString()
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║           🚀 DEMO REDIS - SICOINWEB MENU                  ║
╠═══════════════════════════════════════════════════════════╣
║  Servidor corriendo en: http://localhost:${PORT}             ║
║  Redis: ${redisConnected ? '✅ Conectado' : '⚠️  No disponible (modo sin caché)'}                       ║
╠═══════════════════════════════════════════════════════════╣
║  Endpoints:                                               ║
║    GET  /api/menu/:userId         - Obtener menú          ║
║    POST /api/menu/:userId/invalidar - Cambiar rol         ║
║    GET  /api/cache/status/:userId - Estado del caché      ║
║    GET  /api/health               - Health check          ║
╚═══════════════════════════════════════════════════════════╝
    `);
});
