import { inject, Injectable, signal } from "@angular/core";

import { Theme } from "../../core/enums/theme.enum";
import { UserInterface } from "./user.interface";
import { InstrumentInterface } from "../../core/services/instruments/instrument.interface";
import { UsersService } from "../../core/services/users.service";

@Injectable({
  providedIn: "root",
})
export class UserService {
  usersService = inject(UsersService);

  user = signal<UserInterface | null>(null);

  instrument = signal<InstrumentInterface | null>(null);

  theme = signal<string>(localStorage.getItem("musixest_theme") || Theme.Dark);

  setUser(user: UserInterface | null) {
    this.user.set(user);
    if (user) {
      this.theme.set(user.dark_mode ? Theme.Dark : Theme.Light);
    }
  }

  toggleTheme(isChecked: boolean) {
    this.theme.set(isChecked ? Theme.Dark : Theme.Light);
  }

  updateField(field: keyof UserInterface, value: any) {
    const current = this.user();
    if (current) this.setUser({ ...current, [field]: value });
  }

  updateFieldAndSave(field: keyof UserInterface, value: any) {
    this.updateField(field, value);
    const current = this.user();
    if (current) {
      this.usersService
        .patch_user(current.id, { [field]: value }) // ← patch_user, non update
        .subscribe({
          error: (err) => console.error("Erro gardando preferencia:", err),
        });
    }
  }
}
