import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { DatePipe, TitleCasePipe } from "@angular/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { AttendanceService } from "./attendance.service";
import { AttendanceSummary } from "./attendance.interface";

@Component({
  selector: "attendance-component",
  imports: [DatePipe, TitleCasePipe],
  host: { class: "w-full px-4 lg:px-15" },
  templateUrl: "./attendance.component.html",
})
export class AttendanceComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private attendanceService = inject(AttendanceService);

  protected summary = signal<AttendanceSummary | null>(null);
  protected loading = signal(true);
  protected error = signal<string | null>(null);

  ngOnInit() {
    this.attendanceService
      .getMyAttendance()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (records) => {
          this.summary.set(this.attendanceService.getSummary(records));
          this.loading.set(false);
        },
        error: () => {
          this.error.set("Erro ao cargar a asistencia.");
          this.loading.set(false);
        },
      });
  }

  statusLabel(status: string): string {
    switch (status) {
      case "PRESENT":
        return "Presente";
      case "EXCUSED":
        return "Xustificada";
      case "LATE":
        return "Tardanza";
      default:
        return "Falta";
    }
  }

  statusBadge(status: string): string {
    switch (status) {
      case "PRESENT":
        return "badge-success";
      case "EXCUSED":
        return "badge-warning";
      case "LATE":
        return "badge-info";
      default:
        return "badge-error";
    }
  }
}
