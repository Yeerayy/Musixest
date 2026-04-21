import { Component, inject } from "@angular/core";
import { TitleCasePipe } from "@angular/common";
import { AuthService } from "../../core/services/auth.service";

@Component({
    selector: "home-component",
    imports: [TitleCasePipe],
    host: { class: "w-full px-15" },
    templateUrl: "./home.component.html",
})
export class HomeComponent {
    authService = inject(AuthService);
}
