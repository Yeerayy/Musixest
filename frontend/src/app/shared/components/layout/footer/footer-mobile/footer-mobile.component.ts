import { Component } from "@angular/core";
import { RouterLinkActive, RouterLinkWithHref } from "@angular/router";

@Component({
    selector: "footer-mobile",
    imports: [RouterLinkActive, RouterLinkWithHref],
    host: { class: "block h-16" },
    templateUrl: "./footer-mobile.component.html",
})
export class FooterMobileComponent {}
