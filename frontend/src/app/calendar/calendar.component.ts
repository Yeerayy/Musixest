import { Component, OnInit } from "@angular/core";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import {
  CalendarEvent,
  CalendarView,
  CalendarMonthViewComponent,
  CalendarWeekViewComponent,
  CalendarDayViewComponent,
  CalendarPreviousViewDirective,
  CalendarNextViewDirective,
  CalendarTodayDirective,
  DateAdapter,
  provideCalendar,
} from "angular-calendar";
import {
  startOfMonth,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
} from "date-fns";

import { CalendarService } from "./calendar.service";
import { ScheduleEvent } from "./schedule.interface";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { AsyncPipe } from "@angular/common";

@Component({
  selector: "calendar-component",
  standalone: true,
  imports: [
    CalendarMonthViewComponent,
    CalendarWeekViewComponent,
    CalendarDayViewComponent,
    CalendarPreviousViewDirective,
    CalendarNextViewDirective,
    CalendarTodayDirective,
    AsyncPipe,
  ],
  providers: [
    provideCalendar({ provide: DateAdapter, useFactory: adapterFactory }),
  ],
  host: { class: "w-full px-4 lg:px-15 block" },
  templateUrl: "./calendar.component.html",
})
export class CalendarComponent implements OnInit {
  CalendarView = CalendarView;

  view: CalendarView = CalendarView.Month;
  // FIX: era new Date(2026, 4, 1) — data hardcodeada. Agora usa a data actual.
  viewDate: Date = new Date();

  activeDayIsOpen: boolean = false;

  events$!: Observable<
    CalendarEvent<{ classroomName: string; teacherName: string }>[]
  >;

  constructor(private calendarService: CalendarService) {}

  ngOnInit(): void {
    this.fetchEvents();
  }

  fetchEvents(): void {
    const start = format(startOfMonth(this.viewDate), "yyyy-MM-dd");
    const end = format(endOfMonth(this.viewDate), "yyyy-MM-dd");

    this.events$ = this.calendarService.getSchedules(start, end).pipe(
      map((schedules: ScheduleEvent[]) => {
        return schedules.map(
          (schedule) =>
            ({
              id: schedule.id,
              title: schedule.title,
              start: new Date(schedule.start),
              end: new Date(schedule.end),
              color: { primary: "#0D9488", secondary: "#F1F5F9" },
              meta: {
                classroomName: schedule.classroomName,
                teacherName: schedule.teacherName,
              },
            }) as CalendarEvent,
        );
      }),
    );
    this.activeDayIsOpen = false;
  }

  setView(view: CalendarView): void {
    this.view = view;
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, this.viewDate)) {
      if (
        (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.viewDate = date;
    }
  }
}
