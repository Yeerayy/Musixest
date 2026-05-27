import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";

import { environment } from "../../environment/environment";

export interface AttendanceRecord {
  id: string;
  enrollment: string;
  academic_year: string;
  date: string; // "YYYY-MM-DD"
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes: string;
  student_name: string;
}

export interface AttendanceSummary {
  total: number;
  absences: number; // ABSENT
  late: number; // LATE
  excused: number; // EXCUSED
  percentage: number; // presentes / total
  recent: AttendanceRecord[];
}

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
}
