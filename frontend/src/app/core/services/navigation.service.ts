import { computed, inject, Injectable, signal } from "@angular/core";
import { AuthService } from "./auth.service";
import { Role } from "../enums/role.enum";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  private authService = inject(AuthService);

  private isMobile = signal(window.innerWidth < 1024);

  // TODO rematar a comprobación de se é mobil ou non
  constructor() {}

  private readonly mobileLinksAndIcons = [
    {
      label: "Inicio",
      path: "panel/",
      iconPath: `<path
        fill="currentColor"
        d="M20 10a1 1 0 1 0-2 0zM6 10a1 1 0 0 0-2 0zm14.293 2.707a1 1 0 0 0 1.414-1.414zM12 3l.707-.707a1 1 0 0 0-1.414 0zm-9.707 8.293a1 1 0 1 0 1.414 1.414zM7 22h10v-2H7zm13-3v-9h-2v9zM6 19v-9H4v9zm15.707-7.707l-9-9l-1.414 1.414l9 9zm-10.414-9l-9 9l1.414 1.414l9-9zM17 22a3 3 0 0 0 3-3h-2a1 1 0 0 1-1 1zM7 20a1 1 0 0 1-1-1H4a3 3 0 0 0 3 3z"
      />`,
    },
    {
      label: "Material",
      path: "panel/material",
      iconPath: `<path
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="1.5"
        d="M8.625 17.65c0 1.574-1.26 2.85-2.812 2.85C4.259 20.5 3 19.224 3 17.65c0-1.573 1.26-2.849 2.813-2.849s2.812 1.276 2.812 2.85m0 0V5.462c0-.52.394-.954.909-1.001l10.375-.956A1 1 0 0 1 21 4.506V16.51m0 0c0 1.573-1.26 2.85-2.812 2.85c-1.554 0-2.813-1.277-2.813-2.85s1.26-2.85 2.813-2.85S21 14.938 21 16.512"
      />`,
    },
    {
      label: "Calendario",
      path: "panel/calendario",
      iconPath: `<path
        fill="currentColor"
        d="M208 34h-26V24a6 6 0 0 0-12 0v10H86V24a6 6 0 0 0-12 0v10H48a14 14 0 0 0-14 14v160a14 14 0 0 0 14 14h160a14 14 0 0 0 14-14V48a14 14 0 0 0-14-14M48 46h26v10a6 6 0 0 0 12 0V46h84v10a6 6 0 0 0 12 0V46h26a2 2 0 0 1 2 2v34H46V48a2 2 0 0 1 2-2m160 164H48a2 2 0 0 1-2-2V94h164v114a2 2 0 0 1-2 2m-98-90v64a6 6 0 0 1-12 0v-54.29l-7.32 3.66a6 6 0 1 1-5.36-10.74l16-8A6 6 0 0 1 110 120m59.57 29.25L148 178h20a6 6 0 0 1 0 12h-32a6 6 0 0 1-4.8-9.6L160 142a10 10 0 1 0-16.65-11a6 6 0 1 1-10.35-6a22 22 0 1 1 36.62 24.26Z"
      />`,
    },
    {
      label: "Asistencia",
      path: "panel/asistencia",
      iconPath: `<g
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="1.5"
      >
        <path d="m6.75 9l3.294 4.611a1.526 1.526 0 0 0 2.414.09L23.25.749" />
        <path
          d="M21.75 10.5v9.75a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-15a3 3 0 0 1 3-3H16.5"
        />
      </g>`,
    },
  ];

  private readonly userLinks = [
    { label: "Material", path: "panel/material" },
    { label: "Calendario", path: "panel/calendario" },
    { label: "Asistencia", path: "panel/asistencia" },
  ];

  private readonly adminLinks = [
    { label: "Dashboard", path: "panel/admin" },
    { label: "Usuarios", path: "panel/admin/usuarios" },
  ];

  public navLinks = computed(() => {
    const user = this.authService.user();

    if (!user) return [];

    if ((user.role as Role) === Role.Admin) {
      return this.adminLinks;
    } else {
      return this.userLinks;
    }
  });
}
