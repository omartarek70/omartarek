import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  username: string;
  role: 'teacher' | 'student';
}

export interface Tenant {
  id: number;
  slug: string;
  name: string;
  plan: string;
  teacherName?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  user$ = new BehaviorSubject<SessionUser | null>(null);
  unread$ = new BehaviorSubject<number>(0);
  tenant$ = new BehaviorSubject<Tenant | null>(null);
  ready$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient, private router: Router) {
    if (this.token) {
      this.http.get<{ user: SessionUser; tenant: Tenant }>('/api/me', this.authOpts()).subscribe({
        next: (r: any) => {
          this.user$.next(r.user);
          this.tenant$.next(r.tenant);
          this.unread$.next(Number(r?.unread) || 0);
          this.ready$.next(true);
        },
        error: (err) => {
          if (err?.status === 401 || err?.status === 403) {
            this.clearSession();
          }
          this.ready$.next(true);
        },
      });
    } else {
      this.ready$.next(true);
    }
  }

  get token(): string {
    return localStorage.getItem('pt_token') || '';
  }

  get user(): SessionUser | null {
    return this.user$.value;
  }

  get tenant(): Tenant | null {
    return this.tenant$.value;
  }

  get isLoggedIn(): boolean {
    return !!this.user$.value;
  }

  get role(): 'teacher' | 'student' | null {
    return this.user$.value?.role || null;
  }

  get tenantSlug(): string {
    return this.tenant$.value?.slug || localStorage.getItem('pt_slug') || '';
  }

  private authOpts() {
    return { headers: { Authorization: `Bearer ${this.token}` } };
  }

  private setSession(r: { token: string; user: SessionUser; tenant: Tenant }) {
    localStorage.setItem('pt_token', r.token);
    localStorage.setItem('pt_slug', r.tenant.slug);
    this.user$.next(r.user);
    this.tenant$.next(r.tenant);
  }

  private clearSession() {
    localStorage.removeItem('pt_token');
    this.user$.next(null);
    this.tenant$.next(null);
  }

  registerTeacher(payload: any): Observable<any> {
    return this.http.post('/api/auth/register-teacher', payload).pipe(tap((r: any) => this.setSession(r)));
  }

  registerStudent(payload: any): Observable<any> {
    return this.http.post('/api/auth/register-student', payload).pipe(tap((r: any) => this.setSession(r)));
  }

  login(payload: any): Observable<any> {
    return this.http.post('/api/auth/login', payload).pipe(tap((r: any) => this.setSession(r)));
  }

  googleLogin(payload: any): Observable<any> {
    return this.http.post('/api/auth/google', payload).pipe(tap((r: any) => this.setSession(r)));
  }

  logout() {
    const slug = this.tenantSlug;
    this.clearSession();
    this.router.navigate(slug ? ['/t', slug] : ['/']);
  }

  updateContact(payload: any): Observable<any> {
    return this.http.patch('/api/tenant', payload, this.authOpts());
  }

  lookupTenant(slug: string): Observable<any> {
    return this.http.get('/api/tenant', { params: { slug } });
  }

  getLessons(grade?: string, kind?: string): Observable<any> {
    const params: any = {};
    if (grade) params.grade = grade;
    if (kind) params.kind = kind;
    return this.http.get('/api/lessons', { ...this.authOpts(), params });
  }

  addLesson(payload: any): Observable<any> {
    return this.http.post('/api/lessons', payload, this.authOpts());
  }

  deleteLesson(id: number): Observable<any> {
    return this.http.delete('/api/lessons', { ...this.authOpts(), params: { id } });
  }

  getBookings(): Observable<any> {
    return this.http.get('/api/bookings', this.authOpts());
  }

  createBooking(payload: any): Observable<any> {
    return this.http.post('/api/bookings', payload, this.authOpts());
  }

  updateBooking(id: number, status: string): Observable<any> {
    return this.http.patch('/api/bookings', { id, status }, this.authOpts());
  }

  getStudents(): Observable<any> {
    return this.http.get('/api/students', this.authOpts());
  }

  resetStudentPassword(id: number, password: string): Observable<any> {
    return this.http.patch('/api/students', { id, password }, this.authOpts());
  }

  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    return this.http.patch('/api/me', { currentPassword, newPassword }, this.authOpts());
  }

  get unreadCount(): number {
    return this.unread$.value;
  }

  refreshUnread(): void {
    if (!this.token) { this.unread$.next(0); return; }
    this.http.get<any>('/api/me', this.authOpts()).subscribe({
      next: (r: any) => this.unread$.next(Number(r?.unread) || 0),
      error: () => {},
    });
  }

  getNotifications(): Observable<any> {
    return this.http.get('/api/me', { ...this.authOpts(), params: { notifications: 'list' } });
  }

  markRead(id: number): Observable<any> {
    return this.http.post('/api/me', { action: 'read', id }, this.authOpts());
  }

  markAllRead(): Observable<any> {
    return this.http.post('/api/me', { action: 'read-all' }, this.authOpts());
  }

  getMessages(): Observable<any> {
    return this.http.get('/api/contact', this.authOpts());
  }

  sendMessage(payload: any): Observable<any> {
    return this.http.post('/api/contact', payload);
  }
}
