import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environment/environment";

@Injectable({
    providedIn: "root",
})
export class GroupService {
    peticion = inject(HttpClient);

    get_groups_per_teacher() {
        this.peticion.get(`${environment.apiUrl}/groups/`);
    }
}
