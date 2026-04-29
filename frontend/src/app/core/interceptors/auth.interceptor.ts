//
import { HttpInterceptorFn, HttpErrorResponse } from "@angular/common/http";
import { inject } from "@angular/core";

//
import { catchError, switchMap, throwError } from "rxjs";

//
import { AuthService } from "../services/auth.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    const token =
        authService.user()?.access || localStorage.getItem("access_token");

    let peticion = req;

    if (token) {
        peticion = req.clone({
            setHeaders: { Authorization: `Bearer ${token}` },
        });
    }

    return next(peticion).pipe(
        catchError((erro: HttpErrorResponse) => {
            if (
                erro.status === 401 &&
                !req.url.includes("/login/") &&
                !req.url.includes("/refresh/")
            ) {
                const refreshToken = localStorage.getItem("refresh_token");

                if (refreshToken) {
                    return authService.refreshToken(refreshToken).pipe(
                        switchMap((novaResposta) => {
                            const peticionReintentada = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${novaResposta.access}`,
                                },
                            });
                            return next(peticionReintentada);
                        }),
                        catchError((erroRefresh) => {
                            authService.logout();
                            return throwError(() => erroRefresh);
                        }),
                    );
                } else {
                    authService.logout();
                }
            }
            return throwError(() => erro);
        }),
    );
};
