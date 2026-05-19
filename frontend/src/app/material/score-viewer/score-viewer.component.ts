import { Component, HostListener, signal } from "@angular/core";
import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";

@Component({
  selector: "score-viewer",
  imports: [NgxExtendedPdfViewerModule],
  templateUrl: "./score-viewer.html",
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class ScoreViewer {
  isFullscreen = signal(false);

  @HostListener("document:fullscreenchange")
  onFullscreenChange(): void {
    this.isFullscreen.set(!!document.fullscreenElement);
  }

  toggleFullscreen(): void {
    const elem = document.querySelector(".visor-container");
    if (!document.fullscreenElement) {
      elem?.requestFullscreen().catch((err) => {
        console.error(`Erro ao tentar modo pantalla completa: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }
}
