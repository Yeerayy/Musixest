// Angular
import { effect, inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";

// Third party
import { tap } from "rxjs";

/* Local */
//
import type { UserInterface } from "../interfaces/user.interface";
import { environment } from "../../../environment/environment";
import { Role } from "../enums/role.enum";

@Injectable({
    providedIn: "root",
})
export class AuthService {
    private peticion = inject(HttpClient);

    user = signal<UserInterface | null>(null);

    userTokens = signal<Object>({});

    role = signal<Role>(Role.Student);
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
            .post<UserInterface>(`${environment.apiUrl}/auth/login/`, {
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
                    localStorage.setItem("access_token", response.access);
                    localStorage.setItem("refresh_token", response.refresh);
                    localStorage.setItem(
                        "musixest_theme",
                        response.dark_mode ? "DarkTheme" : "LightTheme",
                    );
                    localStorage.setItem("musixest_email", response.email);
                    localStorage.setItem("musixest_role", response.role);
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

    signup(name: string, last_name: string, email: string, password: string) {
        return this.peticion
            .post<UserInterface>(`${environment.apiUrl}/auth/signup/`, {
                name,
                last_name,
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

                    localStorage.setItem("access_token", response.access);
                    localStorage.setItem("refresh_token", response.refresh);
                }),
            );
    }

    logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("musixest_email");
        this.user.set(null);
    }

    // TODO función que utiliza o access_token para recuperar o usuario e as súas preferencias.
    private restoreSession() {
        const accessToken = localStorage.getItem("access_token");
        const refreshToken = localStorage.getItem("refresh_token") || "";
        const savedEmail = localStorage.getItem("musixest_email");
        const savedRole = localStorage.getItem("musixest_role") as Role;

        const hasValidToken =
            accessToken !== null &&
            accessToken.trim() !== "" &&
            accessToken !== "null" &&
            accessToken !== "undefined";

        if (hasValidToken && savedEmail) {
            this.user.set({
                access: accessToken,
                refresh: refreshToken,
                first_name: "response.first_name",
                last_name: "response.last_name",
                avatar: "response.avatar",
                email: savedEmail,
                dark_mode: this.theme(),
                role: savedRole || Role.Student,
            });
        } else {
            this.logout();
        }
    }
}
