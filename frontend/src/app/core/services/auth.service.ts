// Angular
import { effect, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";

// Third party
import { tap } from "rxjs";

/* Local */
//
import type { LoginInterface } from "../interfaces/login.interface";

// Constantes
const API_URL = "http://localhost:8080/api/v1/auth";

@Injectable({
    providedIn: "root",
})
export class AuthService {
    private peticion = inject(HttpClient);

    user = signal<LoginInterface | null>(null);

    userTokens = signal<Object>({});

    email = signal<string | null>(null);
    role = signal<"admin" | "student" | "teacher" | string>("student");
    first_name = signal<string>("");
    last_name = signal<string>("");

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
            .post<LoginInterface>(`${API_URL}/login/`, {
                email,
                password,
            })
            .pipe(
                tap((response) => {
                    this.user.set({
                        access: response.access,
                        refresh: response.refresh,
                        first_name: response.first_name,
                        last_name: response.last_name,
                        avatar: response.avatar,
                        email: response.email,
                        dark_mode: response.dark_mode,
                        role: response.role,
                    });
                    this.userTokens.set({
                        access_token: response.access,
                        refresh_token: response.refresh,
                    });
                    this.email.set(response.email);
                    this.role.set(response.role);
                    this.first_name.set(response.first_name);
                    this.last_name.set(response.last_name);

                    localStorage.setItem("access_token", response.access);
                    localStorage.setItem("refresh_token", response.refresh);
                    localStorage.setItem(
                        "musixest_theme",
                        response.dark_mode ? "DarkTheme" : "LightTheme",
                    );
                }),
            );
    }

    refreshToken(refreshToken: string) {
        return this.peticion
            .post<{ access: string }>(`${API_URL}/refresh/`, {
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

    signup(name: string, last_name: string, email: string, password: string) {
        return this.peticion
            .post<LoginInterface>(`${API_URL}/signup/`, {
                name,
                last_name,
                email,
                password,
            })
            .pipe(
                tap((response) => {
                    this.userTokens.set(response);
                    this.email.set(email);

                    localStorage.setItem("access_token", response.access);
                    localStorage.setItem("refresh_token", response.refresh);
                }),
            );
    }

    logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("musixest_email");

        this.email.set(null);
    }

    private restoreSession() {
        const token = localStorage.getItem("access_token");
        const savedEmail = localStorage.getItem("musixest_email");

        const hasValidToken =
            token !== null &&
            token.trim() !== "" &&
            token !== "null" &&
            token !== "undefined";

        if (hasValidToken && savedEmail) {
            this.email.set(savedEmail);

            this.userTokens.set({
                refresh: token,
                access: localStorage.getItem("refresh_token") || "",
            });
        } else {
            this.logout();
        }
    }
}
