import { Pipe, type PipeTransform } from "@angular/core";
import { GroupScheduleInterface } from "../services/groups/group.interface";

@Pipe({
  name: "customDatePipe",
})
export class CustomDatePipe implements PipeTransform {
  transform(schedules: GroupScheduleInterface[]): string {
    if (!schedules || schedules.length === 0) return "Sen horario";

    const sorted = [...schedules].sort((a, b) => a.weekday - b.weekday);
    const next = sorted[0];

    return `${next.weekday_name} (${next.start_time.slice(0, 5)} - ${next.end_time.slice(0, 5)})`;
  }
}
