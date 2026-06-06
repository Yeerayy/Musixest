import {
  Component,
  effect,
  inject,
  viewChild,
  ElementRef,
} from "@angular/core";

import { UserInteractionService } from "./user-interaction.service";

@Component({
  selector: "user-interaction-component",
  templateUrl: "./user-interaction.component.html",
})
export class UserInteractionComponent {
  confirmService = inject(UserInteractionService);

  private dialogRef = viewChild<ElementRef<HTMLDialogElement>>("confirmDialog");

  constructor() {
    effect(() => {
      const dialog = this.dialogRef()?.nativeElement;
      if (!dialog) return;
      if (this.confirmService.isOpen()) {
        dialog.showModal();
      } else {
        dialog.close();
      }
    });
  }
}
