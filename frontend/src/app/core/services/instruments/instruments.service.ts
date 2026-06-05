import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { InstrumentInterface } from "./instrument.interface";
import { environment } from "../../../../environment/environment";

@Injectable({
  providedIn: "root",
})
export class InstrumentsService {
  private peticion = inject(HttpClient);

  get_all_instruments() {
    return this.peticion.get<InstrumentInterface[]>(
      `${environment.apiUrl}/instruments/`,
    );
  }

  get_instrument(id: string) {
    return this.peticion.get<InstrumentInterface>(
      `${environment.apiUrl}/instruments/${id}/`,
    );
  }

  post_instrument(kwargs: InstrumentInterface) {
    return this.peticion.post<InstrumentInterface>(
      `${environment.apiUrl}/instruments/`,
      kwargs,
    );
  }

  put_instrument(id: string, kwargs: InstrumentInterface) {
    return this.peticion.put<InstrumentInterface>(
      `${environment.apiUrl}/instruments/${id}/`,
      kwargs,
    );
  }

  patch_instrument(id: string, kwargs: Partial<InstrumentInterface>) {
    return this.peticion.patch<InstrumentInterface>(
      `${environment.apiUrl}/instruments/${id}/`,
      kwargs,
    );
  }

  delete_instrument(id: string) {
    return this.peticion.delete<InstrumentInterface>(
      `${environment.apiUrl}/instruments/${id}/`,
    );
  }
}
