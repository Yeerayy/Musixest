import { Routes } from "@angular/router";
import { LegalLayoutComponent } from "./legal-layout.component";

export const legalRoutes: Routes = [
  {
    path: "",
    component: LegalLayoutComponent,
    children: [
      {
        path: "aviso-legal",
        title: "Musixest | Aviso Legal",
        loadComponent: () =>
          import("./legal-advice/legal-advice.component").then(
            (m) => m.LegalAdviceComponent,
          ),
      },
      {
        path: "privacidade",
        title: "Musixest | Política de Privacidade",
        loadComponent: () =>
          import("./privacy/privacy.component").then((m) => m.PrivacyComponent),
      },
      {
        path: "condicions-uso",
        title: "Musixest | Condicións de Uso",
        loadComponent: () =>
          import("./usage-conditions/usage-conditions.component").then(
            (m) => m.UsageConditionsComponent,
          ),
      },
      {
        path: "cookies",
        title: "Musixest | Política de Cookies",
        loadComponent: () =>
          import("./cookies/cookies.component").then((m) => m.CookiesComponent),
      },
      {
        path: "propiedade-intelectual",
        title: "Musixest | Propiedade Intelectual",
        loadComponent: () =>
          import("./intelectual-propperty/intelectual-propperty.component").then(
            (m) => m.IntelectualProppertyComponent,
          ),
      },
      {
        path: "",
        redirectTo: "aviso-legal",
        pathMatch: "full",
      },
    ],
  },
];

export default legalRoutes;
