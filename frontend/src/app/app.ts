import { Component, effect, inject, signal } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { FooterComponent } from "./shared/layout/footer/footer.component";
import { HeaderComponent } from "./shared/layout/header/header.component";
import { UserService } from "./features/user/user.service";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, FooterComponent, HeaderComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  protected readonly title = signal("musixest");

  private userService = inject(UserService);

  constructor() {
    effect(() => {
      const theme = this.userService.theme();
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("musixest_theme", theme);
    });
  }
}
