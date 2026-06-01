import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";

import { AttendanceService } from "./attendance.service";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { AttendanceSummary } from "./attendance.interface";

@Component({
  selector: "attendance-component",
  imports: [DatePipe],
  host: { class: "w-full px-4 lg:px-15" },
  templateUrl: "./attendance.component.html",
})
export class AttendanceComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private attendanceService = inject(AttendanceService);

  summary = signal<AttendanceSummary | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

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
    return status === "PRESENT"
      ? "Presente"
      : status === "JUSTIFIED"
        ? "Xustificada"
        : "Falta";
  }

  statusBadge(status: string): string {
    return status === "PRESENT"
      ? "badge-success"
      : status === "JUSTIFIED"
        ? "badge-warning"
        : "badge-error";
  }
}
