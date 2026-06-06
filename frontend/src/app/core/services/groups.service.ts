import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { environment } from "../../../environment/environment";
import {
  CreateGroupPayload,
  GroupInterface,
} from "../../features/group/group.interface";

@Injectable({
  providedIn: "root",
})
export class GroupsService {
  private peticion = inject(HttpClient);

  get_all_groups() {
    return this.peticion.get<GroupInterface[]>(`${environment.apiUrl}/groups/`);
  }

  get_group(id: string) {
    return this.peticion.get<GroupInterface>(
      `${environment.apiUrl}/groups/${id}/`,
    );
  }

  post_group(kwargs: CreateGroupPayload) {
    return this.peticion.post<GroupInterface>(
      `${environment.apiUrl}/groups/`,
      kwargs,
    );
  }

  put_group(id: string, kwargs: GroupInterface) {
    return this.peticion.put<GroupInterface>(
      `${environment.apiUrl}/groups/${id}/`,
      kwargs,
    );
  }

  patch_group(id: string, kwarg: Partial<GroupInterface>) {
    return this.peticion.patch<GroupInterface>(
      `${environment.apiUrl}/groups/${id}/`,
      kwarg,
    );
  }

  delete_group(id: string) {
    return this.peticion.delete(`${environment.apiUrl}/groups/${id}/`);
  }

  get_group_students(groupId: string) {
    return this.peticion.get<any[]>(
      `${environment.apiUrl}/groups/${groupId}/students/`,
    );
  }
}
