import {
  HttpInterceptorFn,
  HttpErrorResponse,
  HttpRequest,
  HttpHandlerFn,
  HttpContextToken,
} from "@angular/common/http";
import { inject } from "@angular/core";

import {
  BehaviorSubject,
  catchError,
  filter,
  switchMap,
  take,
  throwError,
} from "rxjs";

import { AuthService } from "./auth.service";

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_AUTH)) {
    return next(req);
  }

  const authService = inject(AuthService);

  const token = localStorage.getItem("access_token");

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
          return handleRefresh(req, next, authService, refreshToken);
        } else {
          authService.logout();
        }
      }
      return throwError(() => erro);
    }),
  );
};

function handleRefresh(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  authService: AuthService,
  refreshToken: string,
) {
  if (isRefreshing) {
    return refreshTokenSubject.pipe(
      filter((token) => token !== null),
      take(1),
      switchMap((newToken) => {
        return next(
          req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } }),
        );
      }),
    );
  }

  isRefreshing = true;
  refreshTokenSubject.next(null);

  return authService.refreshToken(refreshToken).pipe(
    switchMap((novaResposta) => {
      isRefreshing = false;
      refreshTokenSubject.next(novaResposta.access);

      return next(
        req.clone({
          setHeaders: { Authorization: `Bearer ${novaResposta.access}` },
        }),
      );
    }),
    catchError((erroRefresh) => {
      isRefreshing = false;
      refreshTokenSubject.next(null);
      authService.logout();
      return throwError(() => erroRefresh);
    }),
  );
}
