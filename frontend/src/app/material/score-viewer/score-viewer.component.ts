import { Component, HostListener, inject, OnInit, signal } from "@angular/core";
import { ActivatedRoute } from "@angular/router";

import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";

@Component({
  selector: "score-viewer-component",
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
export class ScoreViewer implements OnInit {
  private route = inject(ActivatedRoute);

  src = signal<string | null>(null);
  isFullscreen = signal(false);

  /** iOS Safari non soporta dvh de forma consistente — usamos vh como fallback */
  readonly isIosSafari = signal(
    /iP(hone|ad|od)/.test(navigator.userAgent) &&
      /WebKit/.test(navigator.userAgent) &&
      !/CriOS/.test(navigator.userAgent),
  );

  ngOnInit(): void {
    const url = this.route.snapshot.queryParamMap.get("src");
    this.src.set(url);
  }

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
