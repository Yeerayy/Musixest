export interface AttendanceRecord {
  id: string;
  enrollment: string;
  academic_year: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes: string;
  student_name: string;
}

export interface PassListPayload {
  group_id: string;
  academic_year_id: string;
  date: string;
  records: AttendanceRecordOverride[];
}

export interface AttendanceRecordOverride {
  enrollment_id: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes: string;
}

export interface GroupStudentWithEnrollment {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  enrollment_id: string;
}

export interface AttendanceSummary {
  total: number;
  absences: number;
  late: number;
  excused: number;
  percentage: number;
  recent: AttendanceRecord[];
}

export interface IndividualPassListPayload {
  individual_lesson_id: string;
  academic_year_id: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes: string;
}

export interface IndividualLesson {
  id: string;
  teacher: string;
  student: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  subject: string;
  classroom: string;
  schedules: Array<{
    id: string;
    weekday: number;
    weekday_name: string;
    start_time: string;
    end_time: string;
  }>;
  is_active: boolean;
}
