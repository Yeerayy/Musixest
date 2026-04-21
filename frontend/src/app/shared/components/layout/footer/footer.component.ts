import { Component } from "@angular/core";
import { FooterDesktopComponent } from "./footer-desktop/footer-desktop.component";
import { FooterMobileComponent } from "./footer-mobile/footer-mobile.component";

@Component({
    selector: "footer-component",
    imports: [FooterDesktopComponent, FooterMobileComponent],
    templateUrl: "./footer.component.html",
})
export class FooterComponent {}
