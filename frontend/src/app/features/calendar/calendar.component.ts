import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import "cally";

@Component({
    selector: "calendar-component",
    imports: [],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    templateUrl: "./calendar.component.html",
})
export class CalendarComponent {}
