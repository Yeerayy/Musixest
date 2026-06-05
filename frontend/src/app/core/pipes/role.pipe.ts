import { Pipe, type PipeTransform } from "@angular/core";

import { Role } from "../enums/role.enum";

@Pipe({
  name: "RolePipe",
})
export class RolePipe implements PipeTransform {
  transform(value: string): string {
    if (value == Role.Admin) {
      return "Administrador";
    } else if (value == Role.Student) {
      return "Estudante";
    } else {
      return "Profesor";
    }
  }
}
