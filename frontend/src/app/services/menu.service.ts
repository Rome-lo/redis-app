import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface MenuItem {
  id: number;
  nombre: string;
  icono: string;
  ruta: string;
  hijos: {
    id: number;
    nombre: string;
    ruta: string;
  }[];
}

export interface MenuResponse {
  success: boolean;
  fromCache: boolean;
  tiempoCarga: number;
  mensaje: string;
  data: MenuItem[];
}

export interface CacheStatus {
  success: boolean;
  redisConnected: boolean;
  hasCache: boolean;
  ttl: number;
  mensaje: string;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'http://localhost:3000/api';
  
  // Estado del menú
  private menuSubject = new BehaviorSubject<MenuItem[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private cacheStatusSubject = new BehaviorSubject<CacheStatus | null>(null);
  private lastResponseSubject = new BehaviorSubject<MenuResponse | null>(null);

  public menu$ = this.menuSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public cacheStatus$ = this.cacheStatusSubject.asObservable();
  public lastResponse$ = this.lastResponseSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Cargar menú para un usuario
  loadMenu(userId: string): void {
    this.loadingSubject.next(true);
    
    this.http.get<MenuResponse>(`${this.apiUrl}/menu/${userId}`).subscribe({
      next: (response) => {
        this.menuSubject.next(response.data);
        this.lastResponseSubject.next(response);
        this.loadingSubject.next(false);
        this.checkCacheStatus(userId);
      },
      error: (error) => {
        console.error('Error cargando menú:', error);
        this.loadingSubject.next(false);
        this.lastResponseSubject.next({
          success: false,
          fromCache: false,
          tiempoCarga: 0,
          mensaje: 'Error al conectar con el servidor',
          data: []
        });
      }
    });
  }

  // Invalidar caché (simular cambio de rol)
  invalidateCache(userId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/menu/${userId}/invalidar`, {});
  }

  // Verificar estado del caché
  checkCacheStatus(userId: string): void {
    this.http.get<CacheStatus>(`${this.apiUrl}/cache/status/${userId}`).subscribe({
      next: (status) => {
        this.cacheStatusSubject.next(status);
      },
      error: (error) => {
        console.error('Error verificando caché:', error);
        this.cacheStatusSubject.next(null);
      }
    });
  }

  // Limpiar estado
  clearMenu(): void {
    this.menuSubject.next([]);
    this.lastResponseSubject.next(null);
    this.cacheStatusSubject.next(null);
  }
}
