import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { UserInterface } from "../interfaces/user.interface";

@Injectable({
  providedIn: "root",
})
export class UserService {
  private peticion = inject(HttpClient);

  get_all_users() {
    this.peticion.get<UserInterface[]>(`${environment.apiUrl}/users/`);
  }

  get_user(id: number) {
    this.peticion.get<UserInterface>(`${environment.apiUrl}/users/${id}`);
  }

  post_user(kwargs: UserInterface) {
    this.peticion.post<UserInterface>(`${environment.apiUrl}/users/`, kwargs);
  }

  put_user(id: number, kwargs: UserInterface) {
    this.peticion.put<UserInterface>(
      `${environment.apiUrl}/users/${id}`,
      kwargs,
    );
  }

  patch_user(id: number, kwarg: Partial<UserInterface>) {
    this.peticion.patch<UserInterface>(
      `${environment.apiUrl}/users/${id}`,
      kwarg,
    );
  }

  delete_user(id: number) {
    this.peticion.delete(`${environment.apiUrl}/users/${id}`);
  }

  change_password(id: number, passwords: string[]) {
    return this.peticion.post(
      `${environment.apiUrl}/users/${id}/change-password/`,
      passwords,
    );
  }
}
