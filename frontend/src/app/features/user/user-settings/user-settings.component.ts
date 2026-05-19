import { Component, inject } from "@angular/core";
import { UserService } from "../user.service";

@Component({
  selector: "user-settings-component",
  imports: [],
  templateUrl: "./user-settings.component.html",
})
export class UserSettingsComponent {
  private userService = inject(UserService);

  user = this.userService.user();

  onThemeChange(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.userService.toggleTheme(isChecked);
  }

  saveUserPreferences() {}
}
