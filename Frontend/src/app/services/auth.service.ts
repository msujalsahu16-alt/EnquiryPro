
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
}

export interface StaffUser {
  userId: number;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  userId: number;
  fullName: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://enquirypro.runasp.net/api/Auth';

  constructor(private http: HttpClient) { }

  // LOGIN
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        localStorage.setItem('auth_token', response.token);

        localStorage.setItem(
          'auth_user',
          JSON.stringify({
            userId: response.userId,
            fullName: response.fullName,
            email: response.email,
            role: response.role
          })
        );
      })
    );
  }

  // GET ALL USERS (ADMIN ONLY)
  getAllUsers(): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(
      `${this.apiUrl}/users`
    );
  }

  // REGISTER NEW STAFF (ADMIN ONLY)
  registerStaff(request: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      request
    );
  }

  // GET TOKEN
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // GET CURRENT USER
  getCurrentUser(): any {
    const user = localStorage.getItem('auth_user');
    return user ? JSON.parse(user) : null;
  }

  // CHECK LOGIN
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // GET ROLE
  getRole(): string | null {
    return this.getCurrentUser()?.role ?? null;
  }

  // CHECK ADMIN
  isAdmin(): boolean {
    return this.getRole() === 'Admin';
  }

  // LOGOUT
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }
}
