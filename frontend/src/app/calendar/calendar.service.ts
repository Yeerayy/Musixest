import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";

import { Observable } from "rxjs";

import { environment } from "../../environment/environment";
import { ScheduleEvent } from "./schedule.interface";

@Injectable({
  providedIn: "root",
})
export class CalendarService {
  private peticion = inject(HttpClient);

  getSchedules(
    startDate: string,
    endDate: string,
  ): Observable<ScheduleEvent[]> {
    const params = new HttpParams()
      .set("start_date", startDate)
      .set("end_date", endDate);

    return this.peticion.get<ScheduleEvent[]>(
      `${environment.apiUrl}/groups/schedules/`,
      { params },
    );
  }
}
