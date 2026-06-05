import { Pipe, type PipeTransform } from "@angular/core";

import { GroupScheduleInterface } from "../../features/group/group.interface";

@Pipe({
  name: "customDatePipe",
  standalone: true,
})
export class CustomDatePipe implements PipeTransform {
  transform(schedules: GroupScheduleInterface[]): string {
    if (!schedules || schedules.length === 0) return "Sen horario";

    const sorted = [...schedules].sort((a, b) => a.weekday - b.weekday);
    return sorted
      .map(
        (s) =>
          `${s.weekday_name} (${s.start_time.slice(0, 5)} - ${s.end_time.slice(0, 5)})`,
      )
      .join(" · ");
  }
}
