import { Component, inject } from "@angular/core";
import { RouterLinkActive, RouterLink } from "@angular/router";
import { NavigationService } from "../../../../../core/services/navigation.service";

@Component({
  selector: "footer-mobile",
  imports: [RouterLinkActive, RouterLink],
  host: { class: "block h-16" },
  templateUrl: "./footer-mobile.component.html",
})
export class FooterMobileComponent {
  navigationLinks = inject(NavigationService).navLinks;
}
