import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environment/environment";

@Injectable({
  providedIn: "root",
})
export class MaterialService {
  private http = inject(HttpClient);

  getMateriales() {
    return this.http.get<any[]>(`${environment.apiUrl}/resources/`);
  }
}
