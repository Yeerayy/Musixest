import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environment/environment";
import { MaterialInterface } from "./material.interface";

@Injectable({
  providedIn: "root",
})
export class MaterialService {
  private http = inject(HttpClient);

  getMateriales() {
    return this.http.get<MaterialInterface[]>(
      `${environment.apiUrl}/resources/`,
    );
  }
}
