import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { environment } from "../../environment/environment";

export interface CreateEnrollmentPayload {
  student: string; // UUID
  group: string; // UUID
  is_active?: boolean;
}

@Injectable({
  providedIn: "root",
})
export class EnrollmentsService {
  private http = inject(HttpClient);

  enrollStudent(payload: CreateEnrollmentPayload) {
    return this.http.post(`${environment.apiUrl}/enrollments/`, payload);
  }

  // Mañana necesitarás esto para dar de baja a un alumno de un grupo
  unenrollStudent(enrollmentId: string) {
    return this.http.delete(
      `${environment.apiUrl}/enrollments/${enrollmentId}/`,
    );
  }
}
