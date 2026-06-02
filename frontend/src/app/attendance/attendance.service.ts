import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { environment } from "../../environment/environment";
import {
  AttendanceRecord,
  AttendanceSummary,
  PassListPayload,
} from "./attendance.interface";

@Injectable({
  providedIn: "root",
})
export class AttendanceService {
  private http = inject(HttpClient);

  getMyAttendance() {
    return this.http.get<AttendanceRecord[]>(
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
    const recent = [...records].slice(0, 5);
    return { total, absences, late, excused, percentage, recent };
  }

  passList(payload: PassListPayload) {
    return this.http.post<AttendanceRecord[]>(
      `${environment.apiUrl}/attendance/pass-list/`,
      payload,
    );
  }
}
