import { Component, computed, inject } from "@angular/core";
import { UserService } from "../../../features/user/user.service";
import { Theme } from "../../../core/enums/theme.enum";

@Component({
  selector: "theme-controller-component",
  imports: [],
  templateUrl: "./theme-controller.component.html",
})
export class ThemeControllerComponent {
  private userService = inject(UserService);

  isDarkMode = computed(() => this.userService.theme() === Theme.Dark);

  onThemeChange(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.userService.toggleTheme(isChecked);
    this.userService.updateField("dark_mode", isChecked);
  }
}
