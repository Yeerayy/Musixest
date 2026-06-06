import { Component, Input } from "@angular/core";

@Component({
  selector: "icon-component",
  imports: [],
  templateUrl: "./icon.component.html",
})
export class IconComponent {
  @Input({ required: true }) name!: string;
}
