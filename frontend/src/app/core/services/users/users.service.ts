import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { CreateUserPayload, UserInterface } from "./user.interface";
import { environment } from "../../../../environment/environment";

@Injectable({
  providedIn: "root",
})
export class UsersService {
  private peticion = inject(HttpClient);

  get_all_users() {
    return this.peticion.get<UserInterface[]>(`${environment.apiUrl}/users/`);
  }

  get_user(id: string) {
    return this.peticion.get<UserInterface>(
      `${environment.apiUrl}/users/${id}`,
    );
  }

  post_user(kwargs: CreateUserPayload) {
    return this.peticion.post<UserInterface>(
      `${environment.apiUrl}/users/`,
      kwargs,
    );
  }

  put_user(id: string, kwargs: UserInterface) {
    return this.peticion.put<UserInterface>(
      `${environment.apiUrl}/users/${id}/`,
      kwargs,
    );
  }

  patch_user(id: string, kwarg: Partial<UserInterface>) {
    return this.peticion.patch<UserInterface>(
      `${environment.apiUrl}/users/${id}/`,
      kwarg,
    );
  }

  delete_user(id: string) {
    return this.peticion.delete(`${environment.apiUrl}/users/${id}/`);
  }

  change_password(id: string, passwords: string[]) {
    return this.peticion.post(
      `${environment.apiUrl}/users/${id}/change-password/`,
      passwords,
    );
  }
}
