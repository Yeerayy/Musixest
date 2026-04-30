import { Component } from "@angular/core";
import { RouterLinkActive, RouterLink } from "@angular/router";

@Component({
  selector: "footer-mobile",
  imports: [RouterLinkActive, RouterLink],
  host: { class: "block h-16" },
  templateUrl: "./footer-mobile.component.html",
})
export class FooterMobileComponent {}
