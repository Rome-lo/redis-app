import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  template: `
    <div class="app-container">
      <app-sidebar></app-sidebar>
      
      <main class="main-content">
        <header class="main-header">
          <h1>Demo: Optimización con Redis Cache</h1>
          <p>Simulación del comportamiento del menú lateral de SICOINWEB</p>
        </header>

        <div class="content-grid">
          <!-- Card de Explicación -->
          <div class="info-card">
            <div class="card-header">
              <span class="card-icon">📊</span>
              <h2>¿Qué demuestra este proyecto?</h2>
            </div>
            <div class="card-content">
              <p>Esta aplicación simula el problema de rendimiento del menú lateral de SICOINWEB y cómo Redis puede solucionarlo.</p>
              
              <div class="comparison">
                <div class="comparison-item slow">
                  <h3>🐢 Sin Redis (Oracle)</h3>
                  <div class="time">~9 segundos</div>
                  <p>Cada vez que un usuario carga la página, se ejecuta un stored procedure que tarda varios segundos.</p>
                </div>
                <div class="comparison-item fast">
                  <h3>⚡ Con Redis (Caché)</h3>
                  <div class="time">~5-50ms</div>
                  <p>El menú se almacena en Redis y se sirve instantáneamente en las siguientes cargas.</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Card de Instrucciones -->
          <div class="info-card">
            <div class="card-header">
              <span class="card-icon">🧪</span>
              <h2>Cómo probar</h2>
            </div>
            <div class="card-content">
              <ol class="steps">
                <li>
                  <strong>Primera carga:</strong> El menú tardará ~9 segundos (simulando Oracle)
                </li>
                <li>
                  <strong>Recarga la página (F5):</strong> El menú cargará instantáneamente desde Redis
                </li>
                <li>
                  <strong>Haz clic en "Cambiar Rol":</strong> Esto invalida el caché
                </li>
                <li>
                  <strong>Observa:</strong> El menú volverá a tardar ~9 segundos al cargar
                </li>
              </ol>
            </div>
          </div>

          <!-- Card de Arquitectura -->
          <div class="info-card full-width">
            <div class="card-header">
              <span class="card-icon">🏗️</span>
              <h2>Arquitectura</h2>
            </div>
            <div class="card-content">
              <div class="architecture">
                <div class="arch-layer">
                  <div class="arch-box frontend">
                    <div class="box-title">Frontend</div>
                    <div class="box-tech">Angular 17</div>
                  </div>
                </div>
                <div class="arch-arrow">↓</div>
                <div class="arch-layer">
                  <div class="arch-box backend">
                    <div class="box-title">Backend</div>
                    <div class="box-tech">Node.js + Express</div>
                  </div>
                </div>
                <div class="arch-arrow">↓</div>
                <div class="arch-layer dual">
                  <div class="arch-box cache">
                    <div class="box-title">Caché</div>
                    <div class="box-tech">Redis</div>
                    <div class="box-speed">~5ms</div>
                  </div>
                  <div class="arch-or">→</div>
                  <div class="arch-box database">
                    <div class="box-title">Base de Datos</div>
                    <div class="box-tech">Oracle (simulado)</div>
                    <div class="box-speed">~9s</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Card de Código -->
          <div class="info-card full-width">
            <div class="card-header">
              <span class="card-icon">💻</span>
              <h2>Implementación en C# (para SICOINWEB)</h2>
            </div>
            <div class="card-content">
              <pre class="code-block"><code>// Intentar obtener del caché
string cacheKey = $"menu:usuario:&#123;userId&#125;";
var menuData = await redis.StringGetAsync(cacheKey);

if (menuData.IsNull)
&#123;
    // Si no está en caché, consultar BD y guardar
    var menu = await ObtenerMenuDesdeOracle(userId);
    await redis.StringSetAsync(
        cacheKey, 
        JsonConvert.SerializeObject(menu), 
        TimeSpan.FromMinutes(30)
    );
    return menu;
&#125;

return JsonConvert.DeserializeObject&lt;Menu&gt;(menuData);</code></pre>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      margin-left: 280px;
      padding: 30px;
    }

    .main-header {
      margin-bottom: 30px;
    }

    .main-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .main-header p {
      color: var(--text-muted);
      font-size: 16px;
    }

    .content-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
    }

    .info-card {
      background: var(--card-bg);
      border-radius: 16px;
      border: 1px solid var(--border-color);
      overflow: hidden;
    }

    .info-card.full-width {
      grid-column: 1 / -1;
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      border-bottom: 1px solid var(--border-color);
      background: rgba(0, 0, 0, 0.2);
    }

    .card-icon {
      font-size: 24px;
    }

    .card-header h2 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .card-content {
      padding: 20px;
    }

    .card-content p {
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 16px;
    }

    .comparison {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 16px;
    }

    .comparison-item {
      padding: 16px;
      border-radius: 12px;
      text-align: center;
    }

    .comparison-item.slow {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .comparison-item.fast {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .comparison-item h3 {
      font-size: 14px;
      margin-bottom: 8px;
      color: var(--text-primary);
    }

    .comparison-item .time {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .slow .time {
      color: var(--danger-color);
    }

    .fast .time {
      color: var(--success-color);
    }

    .comparison-item p {
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 0;
    }

    .steps {
      list-style: none;
      counter-reset: step;
    }

    .steps li {
      position: relative;
      padding-left: 40px;
      margin-bottom: 16px;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .steps li::before {
      counter-increment: step;
      content: counter(step);
      position: absolute;
      left: 0;
      width: 28px;
      height: 28px;
      background: var(--primary-color);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 14px;
    }

    .architecture {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 20px;
    }

    .arch-layer {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .arch-layer.dual {
      width: 100%;
      justify-content: center;
    }

    .arch-box {
      padding: 16px 32px;
      border-radius: 12px;
      text-align: center;
      min-width: 150px;
    }

    .arch-box.frontend {
      background: linear-gradient(135deg, #4a90d9, #357abd);
    }

    .arch-box.backend {
      background: linear-gradient(135deg, #10b981, #059669);
    }

    .arch-box.cache {
      background: linear-gradient(135deg, #f59e0b, #d97706);
    }

    .arch-box.database {
      background: linear-gradient(135deg, #ef4444, #dc2626);
    }

    .box-title {
      font-weight: 600;
      color: white;
      margin-bottom: 4px;
    }

    .box-tech {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.8);
    }

    .box-speed {
      font-size: 14px;
      font-weight: 700;
      color: white;
      margin-top: 4px;
    }

    .arch-arrow {
      font-size: 24px;
      color: var(--text-muted);
    }

    .arch-or {
      font-size: 24px;
      color: var(--text-muted);
    }

    .code-block {
      background: #0d1117;
      border-radius: 8px;
      padding: 20px;
      overflow-x: auto;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 13px;
      line-height: 1.6;
      color: #c9d1d9;
    }

    @media (max-width: 1200px) {
      .content-grid {
        grid-template-columns: 1fr;
      }

      .comparison {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AppComponent {
  title = 'Demo Redis - SICOINWEB Menu';
}
