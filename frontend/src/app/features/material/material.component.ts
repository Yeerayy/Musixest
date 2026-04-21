import { Component } from "@angular/core";

@Component({
    selector: "material-component",
    imports: [],
    templateUrl: "./material.component.html",
})
export class MaterialComponent {
    materiales = [
        {
            id: 1,
            titulo: "Canon de Pachelbel",
            tipo: "PDF",
            descripcion: "Adaptación para Marimba (4 baquetas)",
        },
        {
            id: 2,
            titulo: "Rítmica 1",
            tipo: "PDF",
            descripcion: "Estudo de semicorcheas para Caixa",
        },
        {
            id: 3,
            titulo: "Playalong Jazz-Waltz",
            tipo: "MP3",
            descripcion: "Acompañamento de piano e baixo",
        },
        {
            id: 4,
            titulo: "O Pequeno Negro",
            tipo: "PDF",
            descripcion: "Debussy - Versión Percusión melódica",
        },
        {
            id: 5,
            titulo: "Escalas Maiores",
            tipo: "PDF",
            descripcion: "Método técnico para Xilófono",
        },
    ];
}
