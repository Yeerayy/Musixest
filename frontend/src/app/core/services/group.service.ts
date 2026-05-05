import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";
import { GroupInterface } from "../interfaces/group.interface";

@Injectable({
  providedIn: "root",
})
export class GroupService {
  private peticion = inject(HttpClient);

  get_all_groups() {
    this.peticion.get<GroupInterface[]>(`${environment.apiUrl}/groups/`);
  }

  get_group(id: number) {
    this.peticion.get<GroupInterface>(`${environment.apiUrl}/groups/${id}/`);
  }

  post_group(kwargs: GroupInterface) {
    this.peticion.post<GroupInterface>(`${environment.apiUrl}/groups/`, kwargs);
  }

  put_group(id: number, kwargs: GroupInterface) {
    this.peticion.put<GroupInterface>(
      `${environment.apiUrl}/groups/${id}/`,
      kwargs,
    );
  }

  patch_group(id: number, kwarg: Partial<GroupInterface>) {
    this.peticion.patch<GroupInterface>(
      `${environment.apiUrl}/groups/${id}/`,
      kwarg,
    );
  }

  delete_group(id: number) {
    this.peticion.delete(`${environment.apiUrl}/groups/${id}/`);
  }
}
