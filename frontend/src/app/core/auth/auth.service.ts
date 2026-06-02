import { inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";

import { tap } from "rxjs";

import { environment } from "../../../environment/environment";
import { JwtService } from "./jwt.service";
import { UserService } from "../../features/user/user.service";
import { UserMapper } from "../../features/user/user.mapper";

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

    if (!token || token === "null" || token === "undefined") {
      return false;
    }

    return !this.jwtService.isTokenExpired(token);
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
    if (decoded) {
      this.userService.user.set(UserMapper.fromJwtPayload(decoded));
    }
  }
}
