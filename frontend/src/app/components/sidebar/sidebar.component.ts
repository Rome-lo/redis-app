import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuService, MenuItem, MenuResponse, CacheStatus } from '../../services/menu.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="sidebar">
      <!-- Header del Sidebar -->
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">🏛️</span>
          <span class="logo-text">SICOINWEB</span>
        </div>
        <div class="subtitle">Sistema Integrado de Contabilidad</div>
      </div>

      <!-- Info del Usuario -->
      <div class="user-info">
        <div class="user-avatar">{{ currentUser.charAt(0).toUpperCase() }}</div>
        <div class="user-details">
          <span class="user-name">{{ currentUser }}</span>
          <span class="user-role">{{ currentRole }}</span>
        </div>
      </div>

      <!-- Estado del Caché -->
      <div class="cache-status" [class.cached]="cacheStatus?.hasCache" [class.no-cache]="!cacheStatus?.hasCache">
        <div class="cache-indicator">
          <span class="cache-dot"></span>
          <span class="cache-label">{{ cacheStatus?.hasCache ? 'Caché Activo' : 'Sin Caché' }}</span>
        </div>
        <div class="cache-details" *ngIf="cacheStatus?.hasCache">
          TTL: {{ formatTTL(cacheStatus?.ttl || 0) }}
        </div>
        <div class="redis-status" [class.connected]="cacheStatus?.redisConnected">
          Redis: {{ cacheStatus?.redisConnected ? '✅ Conectado' : '❌ Desconectado' }}
        </div>
      </div>

      <!-- Botón Cambiar Rol -->
      <button class="role-btn" (click)="cambiarRol()" [disabled]="loading">
        <span class="btn-icon">🔄</span>
        <span class="btn-text">Cambiar Rol</span>
        <span class="btn-hint">(Invalida Caché)</span>
      </button>

      <!-- Menú -->
      <nav class="menu-container">
        <!-- Loading State -->
        <div class="loading-container" *ngIf="loading">
          <div class="loading-spinner"></div>
          <div class="loading-text">Cargando menú desde Oracle...</div>
          <div class="loading-time">{{ loadingTime }}s</div>
          <div class="loading-bar">
            <div class="loading-progress" [style.width.%]="loadingProgress"></div>
          </div>
        </div>

        <!-- Skeleton Loading -->
        <div class="skeleton-menu" *ngIf="loading">
          <div class="skeleton-item" *ngFor="let i of [1,2,3,4,5,6,7,8]">
            <div class="skeleton-icon"></div>
            <div class="skeleton-text"></div>
          </div>
        </div>

        <!-- Menú Real -->
        <ul class="menu" *ngIf="!loading && menu.length > 0">
          <li class="menu-item" *ngFor="let item of menu; let i = index" 
              [class.expanded]="expandedItems[item.id]"
              [style.animation-delay.ms]="i * 50">
            <a class="menu-link" (click)="toggleItem(item.id)">
              <span class="menu-icon">{{ item.icono }}</span>
              <span class="menu-text">{{ item.nombre }}</span>
              <span class="menu-arrow" *ngIf="item.hijos.length > 0">
                {{ expandedItems[item.id] ? '▼' : '▶' }}
              </span>
            </a>
            
            <!-- Submenú -->
            <ul class="submenu" *ngIf="item.hijos.length > 0 && expandedItems[item.id]">
              <li class="submenu-item" *ngFor="let hijo of item.hijos; let j = index"
                  [style.animation-delay.ms]="j * 30">
                <a class="submenu-link">
                  <span class="submenu-dot">•</span>
                  <span>{{ hijo.nombre }}</span>
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </nav>

      <!-- Stats Panel -->
      <div class="stats-panel" *ngIf="lastResponse">
        <div class="stat-item" [class.from-cache]="lastResponse.fromCache" [class.from-db]="!lastResponse.fromCache">
          <span class="stat-icon">{{ lastResponse.fromCache ? '⚡' : '🐢' }}</span>
          <span class="stat-value">{{ formatTime(lastResponse.tiempoCarga) }}</span>
          <span class="stat-label">{{ lastResponse.fromCache ? 'Redis' : 'Oracle' }}</span>
        </div>
        <div class="stat-message">{{ lastResponse.mensaje }}</div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 280px;
      height: 100vh;
      background: var(--sidebar-bg);
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border-color);
      position: fixed;
      left: 0;
      top: 0;
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid var(--border-color);
      background: linear-gradient(135deg, var(--header-bg), var(--sidebar-bg));
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-icon {
      font-size: 28px;
    }

    .logo-text {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: 1px;
    }

    .subtitle {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 4px;
      margin-left: 40px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-color);
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-color), #6366f1);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      color: white;
      font-size: 16px;
    }

    .user-details {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 500;
      color: var(--text-primary);
      font-size: 14px;
    }

    .user-role {
      font-size: 12px;
      color: var(--text-muted);
    }

    .cache-status {
      padding: 12px 20px;
      border-bottom: 1px solid var(--border-color);
      font-size: 12px;
    }

    .cache-status.cached {
      background: rgba(16, 185, 129, 0.1);
    }

    .cache-status.no-cache {
      background: rgba(245, 158, 11, 0.1);
    }

    .cache-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cache-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    .cached .cache-dot {
      background: var(--success-color);
    }

    .no-cache .cache-dot {
      background: var(--warning-color);
    }

    .cache-label {
      font-weight: 500;
      color: var(--text-primary);
    }

    .cache-details, .redis-status {
      margin-top: 4px;
      color: var(--text-muted);
      padding-left: 16px;
    }

    .redis-status.connected {
      color: var(--success-color);
    }

    .role-btn {
      margin: 12px 20px;
      padding: 12px 16px;
      background: linear-gradient(135deg, #ef4444, #dc2626);
      border: none;
      border-radius: 8px;
      color: white;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      transition: all 0.3s ease;
    }

    .role-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
    }

    .role-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-icon {
      font-size: 18px;
    }

    .btn-text {
      font-weight: 600;
      font-size: 14px;
    }

    .btn-hint {
      font-size: 10px;
      opacity: 0.8;
    }

    .menu-container {
      flex: 1;
      overflow-y: auto;
      padding: 12px 0;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px 20px;
      gap: 12px;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .loading-text {
      color: var(--text-secondary);
      font-size: 13px;
    }

    .loading-time {
      font-size: 24px;
      font-weight: 700;
      color: var(--warning-color);
    }

    .loading-bar {
      width: 100%;
      height: 4px;
      background: var(--border-color);
      border-radius: 2px;
      overflow: hidden;
    }

    .loading-progress {
      height: 100%;
      background: linear-gradient(90deg, var(--primary-color), var(--success-color));
      transition: width 0.1s linear;
    }

    .skeleton-menu {
      padding: 0 12px;
    }

    .skeleton-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      margin-bottom: 8px;
    }

    .skeleton-icon {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--border-color) 25%, var(--sidebar-hover) 50%, var(--border-color) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    .skeleton-text {
      flex: 1;
      height: 16px;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--border-color) 25%, var(--sidebar-hover) 50%, var(--border-color) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }

    .menu {
      list-style: none;
      padding: 0 12px;
    }

    .menu-item {
      margin-bottom: 4px;
      animation: slideIn 0.3s ease forwards;
      opacity: 0;
    }

    .menu-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      color: var(--text-secondary);
      text-decoration: none;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .menu-link:hover {
      background: var(--sidebar-hover);
      color: var(--text-primary);
    }

    .menu-item.expanded > .menu-link {
      background: var(--sidebar-hover);
      color: var(--primary-color);
    }

    .menu-icon {
      font-size: 18px;
    }

    .menu-text {
      flex: 1;
      font-size: 14px;
      font-weight: 500;
    }

    .menu-arrow {
      font-size: 10px;
      color: var(--text-muted);
      transition: transform 0.2s ease;
    }

    .submenu {
      list-style: none;
      padding-left: 44px;
      margin-top: 4px;
    }

    .submenu-item {
      animation: fadeIn 0.2s ease forwards;
      opacity: 0;
    }

    .submenu-link {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 6px;
      color: var(--text-muted);
      text-decoration: none;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s ease;
    }

    .submenu-link:hover {
      background: var(--sidebar-hover);
      color: var(--text-primary);
    }

    .submenu-dot {
      color: var(--primary-color);
    }

    .stats-panel {
      padding: 16px 20px;
      border-top: 1px solid var(--border-color);
      background: var(--header-bg);
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: 8px;
      margin-bottom: 8px;
    }

    .stat-item.from-cache {
      background: rgba(16, 185, 129, 0.15);
    }

    .stat-item.from-db {
      background: rgba(245, 158, 11, 0.15);
    }

    .stat-icon {
      font-size: 24px;
    }

    .stat-value {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .stat-label {
      font-size: 12px;
      color: var(--text-muted);
    }

    .stat-message {
      font-size: 11px;
      color: var(--text-secondary);
      text-align: center;
    }
  `]
})
export class SidebarComponent implements OnInit, OnDestroy {
  currentUser = 'usuario_demo';
  currentRole = 'Operador Presupuestario';
  menu: MenuItem[] = [];
  loading = false;
  cacheStatus: CacheStatus | null = null;
  lastResponse: MenuResponse | null = null;
  expandedItems: { [key: number]: boolean } = {};
  
  loadingTime = 0;
  loadingProgress = 0;
  private loadingInterval: any;
  private subscriptions: Subscription[] = [];

  constructor(private menuService: MenuService) {}

  ngOnInit() {
    // Suscribirse a los observables del servicio
    this.subscriptions.push(
      this.menuService.menu$.subscribe(menu => this.menu = menu),
      this.menuService.loading$.subscribe(loading => {
        this.loading = loading;
        if (loading) {
          this.startLoadingTimer();
        } else {
          this.stopLoadingTimer();
        }
      }),
      this.menuService.cacheStatus$.subscribe(status => this.cacheStatus = status),
      this.menuService.lastResponse$.subscribe(response => this.lastResponse = response)
    );

    // Cargar menú inicial
    this.menuService.loadMenu(this.currentUser);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.stopLoadingTimer();
  }

  toggleItem(id: number) {
    this.expandedItems[id] = !this.expandedItems[id];
  }

  cambiarRol() {
    // Invalidar caché y recargar
    this.menuService.invalidateCache(this.currentUser).subscribe({
      next: () => {
        this.menuService.clearMenu();
        this.menuService.loadMenu(this.currentUser);
      },
      error: (err) => {
        console.error('Error al cambiar rol:', err);
      }
    });
  }

  formatTime(ms: number): string {
    if (ms < 1000) {
      return `${ms}ms`;
    }
    return `${(ms / 1000).toFixed(1)}s`;
  }

  formatTTL(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  }

  private startLoadingTimer() {
    this.loadingTime = 0;
    this.loadingProgress = 0;
    
    this.loadingInterval = setInterval(() => {
      this.loadingTime += 0.1;
      // Progreso estimado (asumiendo ~9 segundos de carga)
      this.loadingProgress = Math.min((this.loadingTime / 9) * 100, 95);
    }, 100);
  }

  private stopLoadingTimer() {
    if (this.loadingInterval) {
      clearInterval(this.loadingInterval);
      this.loadingProgress = 100;
    }
  }
}
