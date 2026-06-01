export interface AttendanceRecord {
  id: string;
  enrollment: string;
  academic_year: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes: string;
  student_name: string;
}

export interface PassAttendancePayload {
  student: string;
  group: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE";
  notes: string;
}

export interface AttendanceSummary {
  total: number;
  absences: number;
  late: number;
  excused: number;
  percentage: number;
  recent: AttendanceRecord[];
}
