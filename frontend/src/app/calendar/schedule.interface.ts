export interface ScheduleEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  classroomName: string;
  teacherName: string;
  groupId: string | null;
  studentId: string | null;
  studentName: string | null;
  eventType: "group" | "individual";
  date: string;
}
