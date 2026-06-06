import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { InstrumentsService } from "../../../../core/services/instruments/instruments.service";

@Component({
  selector: "create-instruments-component",
  imports: [FormsModule, RouterLink],
  templateUrl: "./create-instruments.component.html",
})
export class CreateInstrumentsComponent {
  private instrumentsService = inject(InstrumentsService);

  loading = signal(false);
  success = signal(false);
  error = signal<string | null>(null);

  families = [
    { value: "WOODWIND", label: "Vento-madeira" },
    { value: "BRASS", label: "Vento-metal" },
    { value: "STRING", label: "Corda" },
    { value: "PERCUSSION", label: "Percusión" },
    { value: "KEYBOARD", label: "Teclado" },
    { value: "VOICE", label: "Voz" },
  ];

  form = { name: "", description: "", family: "", is_active: true };

  onSubmit() {
    this.loading.set(true);
    this.error.set(null);
    this.instrumentsService.post_instrument(this.form as any).subscribe({
      next: () => {
        this.success.set(true);
        this.loading.set(false);
        this.form = { name: "", description: "", family: "", is_active: true };
      },
      error: (err) => {
        this.error.set("Erro ao crear o instrumento.");
        this.loading.set(false);
        console.error(err);
      },
    });
  }
}
