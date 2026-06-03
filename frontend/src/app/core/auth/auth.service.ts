import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpContext } from "@angular/common/http";
import { Router } from "@angular/router";
import { tap } from "rxjs";

import { environment } from "../../../environment/environment";
import { JwtService } from "./jwt.service";
import { UserService } from "../../features/user/user.service";
import { UserMapper } from "../../features/user/user.mapper";
import { UserInterface } from "../../features/user/user.interface";
import { SKIP_AUTH } from "./auth.interceptor";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private peticion = inject(HttpClient);
  private router = inject(Router);
  private jwtService = inject(JwtService);
  private userService = inject(UserService);

  constructor() {
    this.restoreSession();
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem("access_token");
    if (!token || token === "null" || token === "undefined") return false;
    return !this.jwtService.isTokenExpired(token);
  }

  login(email: string, password: string) {
    return this.peticion
      .post<{
        access: string;
        refresh: string;
      }>(`${environment.apiUrl}/auth/login/`, { email, password })
      .pipe(
        tap((response) => {
          localStorage.setItem("access_token", response.access);
          localStorage.setItem("refresh_token", response.refresh);
          this.updateUserState(response.access);
        }),
      );
  }

  refreshToken(refreshToken: string) {
    return this.peticion
      .post<{ access: string }>(`${environment.apiUrl}/auth/refresh/`, {
        refresh: refreshToken,
      })
      .pipe(
        tap((response) => {
          localStorage.setItem("access_token", response.access);
          // Solo actualiza JWT, sin tocar keep_screen_on ni tema
          const decoded = this.jwtService.decodeToken(response.access);
          if (decoded) {
            const existing = this.userService.user();
            if (existing) {
              this.userService.user.set({
                ...existing,
                ...UserMapper.fromJwtPayload(decoded),
                keep_screen_on: existing.keep_screen_on,
              });
            }
          }
        }),
      );
  }

  requestPasswordReset(email: string) {
    return this.peticion.post(
      `${environment.apiUrl}/users/request-password-reset/`,
      { email },
    );
  }

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    this.userService.user.set(null);
    this.router.navigate(["/"]);
  }

  private restoreSession() {
    const accessToken = localStorage.getItem("access_token");
    const refreshToken = localStorage.getItem("refresh_token");

    if (accessToken && !this.jwtService.isTokenExpired(accessToken)) {
      this.updateUserState(accessToken);
    } else if (refreshToken && !this.jwtService.isTokenExpired(refreshToken)) {
      this.refreshToken(refreshToken).subscribe({
        error: () => this.logout(),
      });
    } else {
      this.logout();
    }
  }

  private updateUserState(token: string) {
    const decoded = this.jwtService.decodeToken(token);
    if (!decoded) return;

    this.userService.setUser(UserMapper.fromJwtPayload(decoded));

    this.peticion
      .get<UserInterface>(`${environment.apiUrl}/users/${decoded.user_id}/`, {
        headers: { Authorization: `Bearer ${token}` },
        context: new HttpContext().set(SKIP_AUTH, true),
      })
      .subscribe({
        next: (user) => this.userService.setUser(user),
        error: (err) => console.error("Error cargando usuario:", err),
      });
  }
}
