import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MaterialService } from "./material.service";
import { AsyncPipe } from "@angular/common";
import { toSignal } from "@angular/core/rxjs-interop";
import { catchError, of } from "rxjs";

@Component({
  selector: "material-component",
  imports: [RouterLink],
  templateUrl: "./material.component.html",
})
export class MaterialComponent {
  private materialService = inject(MaterialService);

  materiales = toSignal(
    this.materialService.getMateriales().pipe(
      catchError((err) => {
        console.error("Erro cargando material", err);
        return of([]);
      }),
    ),
    { initialValue: [] },
  );
}
