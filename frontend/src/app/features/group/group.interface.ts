export interface GroupInterface {
  id: string;
  name: string;
  subject: string;
  classroom: string;
  schedules: GroupScheduleInterface[];
  is_active: boolean;
  teacher: string;
  student_count: number;
  teacher_info: TeacherInfo | null;
}

export interface TeacherInfo {
  id: string;
  first_name: string;
  last_name: string;
}

export interface GroupScheduleInterface {
  id: string;
  weekday: number;
  weekday_name: string;
  start_time: string;
  end_time: string;
}

export type CreateGroupPayload = Omit<
  GroupInterface,
  "id" | "student_count" | "teacher_info"
>;
