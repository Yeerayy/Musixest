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

@Injectable({
    providedIn: "root",
})
export class AuthService {
    private peticion = inject(HttpClient);
    router = inject(Router);
    jwtService = inject(JwtService);

    user = signal<UserInterface | null>(null);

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
                    const decodedToken = this.jwtService.decodeToken(
                        response.access,
                    );

                    if (decodedToken !== null) {
                        this.user.set({
                            ...decodedToken,
                            access: response.access,
                            refresh: response.refresh,
                        });
                        this.toggleTheme(decodedToken.dark_mode);

                        localStorage.setItem("access_token", response.access);
                        localStorage.setItem("refresh_token", response.refresh);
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
                    if (
                        response.access &&
                        !this.jwtService.isTokenExpired(refreshToken)
                    ) {
                        const decodedToken = this.jwtService.decodeToken(
                            response.access,
                        );
                        if (decodedToken !== null) {
                            this.user.set({
                                ...decodedToken,
                                access: response.access,
                                refresh: refreshToken,
                            });
                            localStorage.setItem(
                                "access_token",
                                response.access,
                            );
                        }
                    }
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
        const refreshToken = localStorage.getItem("refresh_token") || "";

        if (accessToken && !this.jwtService.isTokenExpired(accessToken)) {
            const decodedToken = this.jwtService.decodeToken(accessToken);

            if (decodedToken) {
                this.user.set({
                    ...decodedToken,
                    access: accessToken,
                    refresh: refreshToken,
                });
            }
        } else {
            this.logout();
        }
    }
}
