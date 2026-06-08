import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { environment } from "../../environment/environment";

export interface CreateEnrollmentPayload {
  student: string;
  group: string;
  is_active?: boolean;
}

export interface BulkUpdateEnrollmentPayload {
  group: string;
  student_ids: string[];
}

@Injectable({
  providedIn: "root",
})
export class EnrollmentsService {
  private http = inject(HttpClient);

  enrollStudent(payload: CreateEnrollmentPayload) {
    return this.http.post(`${environment.apiUrl}/enrollments/`, payload);
  }

  unenrollStudent(enrollmentId: string) {
    return this.http.delete(
      `${environment.apiUrl}/enrollments/${enrollmentId}/`,
    );
  }

  getEnrollmentsByGroup(groupId: string) {
    return this.http.get<any[]>(
      `${environment.apiUrl}/enrollments/?group=${groupId}`,
    );
  }

  bulkUpdateEnrollments(payload: BulkUpdateEnrollmentPayload) {
    return this.http.post<any[]>(
      `${environment.apiUrl}/enrollments/bulk-update/`,
      payload,
    );
  }
}
