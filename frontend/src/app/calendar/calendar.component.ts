import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  OnInit,
  signal,
  ViewChild,
} from "@angular/core";
import { AsyncPipe, DatePipe, TitleCasePipe } from "@angular/common";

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
  startOfDay,
} from "date-fns";

import { CalendarService } from "./calendar.service";
import { ScheduleEvent } from "./schedule.interface";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { UserService } from "../features/user/user.service";
import { Role } from "../core/enums/role.enum";
import { CalendarClassModalComponent } from "./calendar-class-modal/calendar-class-modal.component";

interface CalendarEventMeta {
  classroomName: string;
  teacherName: string;
  groupId: string | null;
  studentId: string | null;
  studentName: string | null;
  eventType: "group" | "individual";
  date: string;
}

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
    CalendarClassModalComponent,
    TitleCasePipe,
    DatePipe,
  ],
  providers: [
    provideCalendar({ provide: DateAdapter, useFactory: adapterFactory }),
  ],
  host: { class: "w-full px-4 lg:px-15 block" },
  templateUrl: "./calendar.component.html",
})
export class CalendarComponent implements OnInit {
  @ViewChild("calendar-class-modal") miModal!: ElementRef<HTMLDialogElement>;
  private userService = inject(UserService);

  isTeacher = computed(() => this.userService.user()?.role === Role.Teacher);

  CalendarView = CalendarView;
  view: CalendarView = CalendarView.Month;

  viewDate: Date = new Date();
  activeDayIsOpen: boolean = false;

  isMobile = signal(window.innerWidth < 1024);

  @HostListener("window:resize")
  onResize() {
    this.isMobile.set(window.innerWidth < 1024);
    if (
      this.isMobile() &&
      (this.view === CalendarView.Month || this.view === CalendarView.Week)
    ) {
      this.view = CalendarView.Day;
    }
  }

  events$!: Observable<CalendarEvent<CalendarEventMeta>[]>;
  groupedEvents$!: Observable<any[]>;
  selectedEvent = signal<CalendarEvent<CalendarEventMeta> | null>(null);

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
              meta: {
                classroomName: schedule.classroomName,
                teacherName: schedule.teacherName,
                groupId: schedule.groupId,
                studentId: schedule.studentId,
                studentName: schedule.studentName,
                eventType: schedule.eventType,
                date: schedule.date,
              },
            }) as CalendarEvent<CalendarEventMeta>,
        );
      }),
    );

    this.groupedEvents$ = this.events$.pipe(
      map((events) => {
        const groups = new Map<
          string,
          {
            monthDate: Date;
            days: Map<
              string,
              { dayDate: Date; events: CalendarEvent<CalendarEventMeta>[] }
            >;
          }
        >();

        events.forEach((ev) => {
          const monthKey = format(ev.start, "yyyy-MM");
          const dayKey = format(ev.start, "yyyy-MM-dd");

          if (!groups.has(monthKey)) {
            groups.set(monthKey, {
              monthDate: startOfMonth(ev.start),
              days: new Map(),
            });
          }

          const monthGroup = groups.get(monthKey)!;

          if (!monthGroup.days.has(dayKey)) {
            monthGroup.days.set(dayKey, {
              dayDate: startOfDay(ev.start),
              events: [],
            });
          }

          monthGroup.days.get(dayKey)!.events.push(ev);
        });

        return Array.from(groups.values())
          .sort((a, b) => a.monthDate.getTime() - b.monthDate.getTime())
          .map((monthGroup) => ({
            monthDate: monthGroup.monthDate,
            days: Array.from(monthGroup.days.values()).sort(
              (a, b) => a.dayDate.getTime() - b.dayDate.getTime(),
            ),
          }));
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

  eventClicked({ event }: { event: CalendarEvent<any> }): void {
    this.selectedEvent.set(event);
    const modal = document.getElementById(
      "calendar-class-modal",
    ) as HTMLDialogElement;
    modal?.showModal();
  }
}
