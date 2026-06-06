import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { TitleCasePipe } from "@angular/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { InstrumentsService } from "../../../../core/services/instruments/instruments.service";
import { InstrumentInterface } from "../../../../core/services/instruments/instrument.interface";
import { UserInteractionService } from "../../../../shared/components/user-interaction/user-interaction.service";
import { filter, switchMap } from "rxjs";
import { RouterLink } from "@angular/router";

@Component({
  selector: "view-instruments-component",
  imports: [TitleCasePipe, RouterLink],
  templateUrl: "./view-instruments.component.html",
})
export class ViewInstrumentsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private instrumentsService = inject(InstrumentsService);
  private userInteractionService = inject(UserInteractionService);

  instruments = signal<InstrumentInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  familyLabel(value: string): string {
    const map: Record<string, string> = {
      WOODWIND: "Vento-madeira",
      BRASS: "Vento-metal",
      STRING: "Corda",
      PERCUSSION: "Percusión",
      KEYBOARD: "Teclado",
      VOICE: "Voz",
    };
    return map[value] ?? value;
  }

  ngOnInit() {
    this.instrumentsService
      .get_all_instruments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.instruments.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set("Erro ao cargar os instrumentos.");
          this.loading.set(false);
          console.error(err);
        },
      });
  }

  deleteInstrument(id: string, name: string) {
    this.userInteractionService
      .ask(`Eliminar "${name}"?`, "")
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => this.instrumentsService.delete_instrument(id)),
      )
      .subscribe({
        next: () =>
          this.instruments.update((list) => list.filter((i) => i.id !== id)),
        error: (err) => {
          this.error.set("Non se puido eliminar.");
          console.error(err);
        },
      });
  }

  toggleActive(instrument: InstrumentInterface) {
    this.instrumentsService
      .patch_instrument(instrument.id, {
        ...instrument,
        is_active: !instrument.is_active,
      })
      .subscribe({
        next: (updated) =>
          this.instruments.update((list) =>
            list.map((i) => (i.id === updated.id ? updated : i)),
          ),
        error: (err) => console.error(err),
      });
  }
}
