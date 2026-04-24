// Angular
import { effect, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";

// Third party
import { tap } from "rxjs";

/* Local */
//
import { environment } from "../../../environment/environment";
import { JwtService } from "./jwt.service";

import type { UserInterface } from "../interfaces/user.interface";

@Injectable({
    providedIn: "root",
})
export class AuthService {
    private peticion = inject(HttpClient);

    jwtService = inject(JwtService);

    user = signal<UserInterface | null>(null);

    userTokens = signal<Object>({});

    theme = signal<string>(
        localStorage.getItem("musixest_theme") || "DarkTheme",
    );

    constructor() {
        this.restoreSession();

        effect(() => {
            const currentTheme = this.theme();

            document.documentElement.setAttribute("data-theme", currentTheme);
            localStorage.setItem("musixest_theme", currentTheme);
        });
    }

    toggleTheme(isDark: boolean) {
        this.theme.set(isDark ? "DarkTheme" : "LightTheme");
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

                    const decodedToken = this.jwtService.decodeToken(
                        response.access,
                    );

                    if (decodedToken !== null) {
                        this.user.set({
                            access: response.access,
                            refresh: response.refresh,
                            first_name: decodedToken.first_name,
                            last_name: decodedToken.last_name,
                            avatar: decodedToken.avatar,
                            email: decodedToken.email,
                            dark_mode: decodedToken.dark_mode,
                            role: decodedToken.role,
                        });
                        this.toggleTheme(decodedToken.dark_mode);
                    }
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

                    const currentTokens = this.userTokens();

                    if (currentTokens) {
                        this.userTokens.set({
                            ...currentTokens,
                            access: response.access,
                        });
                    }
                }),
            );
    }

    logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("musixest_email");
        this.user.set(null);
    }

    isLoggedIn(): boolean {
        const token = localStorage.getItem("access_token");
        return (
            token !== null &&
            token.trim() !== "" &&
            token !== "null" &&
            token !== "undefined"
        );
    }

    private restoreSession() {
        const accessToken = localStorage.getItem("access_token");
        const refreshToken = localStorage.getItem("refresh_token") || "";

        if (accessToken && !this.jwtService.isTokenExpired(accessToken)) {
            // 1. Decodificamos o token
            const decodedToken = this.jwtService.decodeToken(accessToken);

            if (decodedToken) {
                this.user.set({
                    access: accessToken,
                    refresh: refreshToken,
                    first_name: decodedToken.first_name,
                    last_name: decodedToken.last_name,
                    avatar: decodedToken.avatar,
                    email: decodedToken.email,
                    dark_mode: decodedToken.dark_mode,
                    role: decodedToken.role,
                });
            }
        } else {
            this.logout();
        }
    }
}
