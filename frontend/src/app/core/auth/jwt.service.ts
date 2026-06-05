import { Injectable } from "@angular/core";

import { jwtDecode } from "jwt-decode";

import type { JwtPayload } from "./jwt_payload.interface";

@Injectable({
  providedIn: "root",
})
export class JwtService {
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

  isTokenExpired(token: string): boolean {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  }
}
