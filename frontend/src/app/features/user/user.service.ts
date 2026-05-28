import { Injectable, signal } from "@angular/core";

import { Theme } from "../../core/enums/theme.enum";
import { UserInterface } from "../../core/services/users/user.interface";
import { InstrumentInterface } from "../../core/services/instruments/instrument.interface";

@Injectable({
  providedIn: "root",
})
export class UserService {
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
}
