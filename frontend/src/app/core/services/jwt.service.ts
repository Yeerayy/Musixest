import { Injectable } from "@angular/core";
import { jwtDecode } from "jwt-decode";

import type { JwtPayload } from "../interfaces/jwt_payload.interface";

@Injectable({
    providedIn: "root",
})
export class JwtService {
    /**
     * Decodifica o token de xeito seguro. Devolve null se é inválido.
     */
    decodeToken(token: string): JwtPayload | null {
        if (!token || token.trim() === "") {
            return null;
        }
        try {
            return jwtDecode<JwtPayload>(token);
        } catch (error) {
            console.error("Erro ao decodificar o JWT:", error);
            return null;
        }
    }

    /**
     * Comproba se o token expirou baseándose no campo 'exp'.
     */
    isTokenExpired(token: string): boolean {
        const decoded = this.decodeToken(token);
        if (!decoded || !decoded.exp) {
            return true; // Se non se pode ler ou non ten 'exp', tratámolo como expirado
        }

        const currentTime = Math.floor(Date.now() / 1000); // Tempo actual en segundos
        return decoded.exp < currentTime;
    }
}
