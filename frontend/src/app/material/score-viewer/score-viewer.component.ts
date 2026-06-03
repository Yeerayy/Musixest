import {
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { NgxExtendedPdfViewerModule } from "ngx-extended-pdf-viewer";
import { UserService } from "../../features/user/user.service";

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
export class ScoreViewer implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);

  src = signal<string | null>(null);
  isFullscreen = signal(false);

  private wakeLock: WakeLockSentinel | null = null;

  readonly isIosSafari = signal(
    /iP(hone|ad|od)/.test(navigator.userAgent) &&
      /WebKit/.test(navigator.userAgent) &&
      !/CriOS/.test(navigator.userAgent),
  );

  ngOnInit(): void {
    const url = this.route.snapshot.queryParamMap.get("src");
    this.src.set(url);

    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  ngOnDestroy(): void {
    this.releaseWakeLock();
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
  }

  @HostListener("document:fullscreenchange")
  onFullscreenChange(): void {
    const isNowFullscreen = !!document.fullscreenElement;
    this.isFullscreen.set(isNowFullscreen);

    if (isNowFullscreen) {
      this.acquireWakeLock();
    } else {
      this.releaseWakeLock();
    }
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

  private async acquireWakeLock(): Promise<void> {
    const keepScreenOn = this.userService.user()?.keep_screen_on;
    console.log("keep_screen_on:", keepScreenOn);
    if (!keepScreenOn) return;
    if (!("wakeLock" in navigator)) {
      console.warn("Wake Lock API non soportada neste navegador");
      return;
    }
    try {
      this.wakeLock = await navigator.wakeLock.request("screen");
      console.log("Wake Lock activado ✓");
    } catch (err) {
      console.warn("Wake Lock non dispoñible:", err);
    }
  }

  private async releaseWakeLock(): Promise<void> {
    if (this.wakeLock) {
      await this.wakeLock.release();
      this.wakeLock = null;
    }
  }

  private onVisibilityChange = async (): Promise<void> => {
    if (document.visibilityState === "visible" && this.isFullscreen()) {
      await this.acquireWakeLock();
    }
  };
}
