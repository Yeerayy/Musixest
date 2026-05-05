//
import { effect, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";

//
import { tap } from "rxjs";

//
import { environment } from "../../../environment/environment";
import { JwtService } from "./jwt.service";
import type { UserInterface } from "../interfaces/user.interface";
import { UserMapper } from "../mappers/user.mapper";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private peticion = inject(HttpClient);
  router = inject(Router);
  jwtService = inject(JwtService);

  user = signal<UserInterface | null>(null);

  theme = signal<string>(localStorage.getItem("musixest_theme") || "DarkTheme");

  constructor() {
    this.restoreSession();

    effect(() => {
      const currentTheme = this.theme();

      document.documentElement.setAttribute("data-theme", currentTheme);
      localStorage.setItem("musixest_theme", currentTheme);
    });
  }

  toggleTheme(isChecked: boolean) {
    this.theme.set(isChecked ? "DarkTheme" : "LightTheme");
  }

  login(email: string, password: string) {
    return this.peticion
      .post<{ access: string; refresh: string }>(
        `${environment.apiUrl}/auth/login/`,
        {
          email,
          password,
        },
      )
      .pipe(
        tap((response) => {
          localStorage.setItem("access_token", response.access);
          localStorage.setItem("refresh_token", response.refresh);

          this.updateUserState(response.access);

          const currentUser = this.user();

          if (currentUser) this.toggleTheme(currentUser.dark_mode);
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
          this.updateUserState(response.access);
        }),
      );
  }

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    this.user.set(null);

    this.router.navigate(["/"]);
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem("access_token");

    if (!token || token === "null" || token === "undefined") {
      return false;
    }

    return !this.jwtService.isTokenExpired(token);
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
    if (decoded) {
      this.user.set(UserMapper.fromJwtPayload(decoded));
    }
  }
}
