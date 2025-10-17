import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, switchMap, delay, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';

interface filterData {
  keywords: string;
  sortBy: string;
  sortDir: string;
  pageSize: number;
  pageNumber: number;
  filters: { [key: string]: any };
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  constructor(
    private http: HttpClient,
    private router: Router
  ) {
  }



  private getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  getCsrfCookie(): Observable<any> {
    return this.http.get(`${environment.domain}/sanctum/csrf-cookie`);
  }

  loginUser(params: { id: string; password: string }): Observable<any> {
    return this.getCsrfCookie().pipe(
      delay(100),
      switchMap(() => {
        const xsrfToken = this.getCookie('XSRF-TOKEN');
        const headers = new HttpHeaders({
          'X-XSRF-TOKEN': decodeURIComponent(xsrfToken || '')
        });

        return this.http.post<any>('/login', params, { headers });
      }),
      tap((response) => {
        if (response.success) {
          const { user } = response;
          localStorage.setItem('user_name', user.name);
          localStorage.setItem('user_email', user.email);
          localStorage.setItem('user_role', user.type);
          localStorage.setItem('user_id', user.id);
          localStorage.setItem('company_name', user.company_name ?? '');
        }
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post<any>('/logout', {}).pipe(
      tap(() => {
        localStorage.clear();
        this.router.navigate(['/login']);
      })
    );
  }

  checkEmailRegistered(email: string) {
    return this.http.post<{ exists: boolean }>('/check-email', { email });
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>('/forgot-password', { email });
  }

  resetPassword(token: string, email: string, password: string, password_confirmation: string): Observable<any> {
    return this.http.post<any>('/reset-password', {
      token,
      email,
      password,
      password_confirmation
    });
  }

  isAuthenticated(): boolean {
    const userId = localStorage.getItem('user_id');
    const userRole = localStorage.getItem('user_role');
    return !!(userId && userRole);
  }

  getNormalizedRole(): string | null {
    const role = localStorage.getItem('user_role');
    if (!role) return null;

    if (!['1', '2', '3'].includes(role)) {
      return role;
    }

    switch (role) {
      case '1': return 'admin';
      case '2': return 'company';
      case '3': return 'rtm';
      default: return role;
    }
  }

  getCurrentUser(): Observable<any> {
    return this.http.get<any>('/user');
  }

  getUserRole(): string | null {
    return localStorage.getItem('user_role');
  }

  hasRole(allowedRoles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? allowedRoles.includes(userRole) : false;
  }

  isAdmin(): boolean {
    return this.getNormalizedRole() === 'admin';
  }

  isClient(): boolean {
    const role = this.getNormalizedRole();
    return ['company', 'user', 'agency', 'government'].includes(role || '');
  }

  isStaff(): boolean {
    const role = this.getNormalizedRole();
    return ['rtm', 'approver'].includes(role || '');
  }

  hasLegacyRole(numericRole: string): boolean {
    switch (numericRole) {
      case '1': return this.isAdmin();
      case '2': return this.isClient();
      case '3': return this.isStaff();
      default: return false;
    }
  }

}
