import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { Observable } from "rxjs";

import { environment } from "../../environment/environment";
import {
  AttendanceRecord,
  AttendanceSummary,
  IndividualLesson,
  IndividualPassListPayload,
  PassListPayload,
} from "./attendance.interface";

@Injectable({
  providedIn: "root",
})
export class AttendanceService {
  private peticion = inject(HttpClient);

  getMyAttendance(): Observable<AttendanceRecord[]> {
    return this.peticion.get<AttendanceRecord[]>(
      `${environment.apiUrl}/attendance/`,
    );
  }

  getSummary(records: AttendanceRecord[]): AttendanceSummary {
    const total = records.length;
    const absences = records.filter((r) => r.status === "ABSENT").length;
    const late = records.filter((r) => r.status === "LATE").length;
    const excused = records.filter((r) => r.status === "EXCUSED").length;
    const present = records.filter((r) => r.status === "PRESENT").length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    const recent = [...records]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
    return { total, absences, late, excused, percentage, recent };
  }

  passList(payload: PassListPayload): Observable<AttendanceRecord[]> {
    return this.peticion.post<AttendanceRecord[]>(
      `${environment.apiUrl}/attendance/pass-list/`,
      payload,
    );
  }

  passListIndividual(
    payload: IndividualPassListPayload,
  ): Observable<AttendanceRecord> {
    return this.peticion.post<AttendanceRecord>(
      `${environment.apiUrl}/attendance/pass-list-individual/`,
      payload,
    );
  }

  loadIndividualStudent(lessonId: string): Observable<IndividualLesson> {
    return this.peticion.get<IndividualLesson>(
      `${environment.apiUrl}/individual-lessons/${lessonId}/`,
    );
  }
}
