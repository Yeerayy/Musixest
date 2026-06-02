import { Injectable, signal } from "@angular/core";

import { Observable, Subject } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class UserInteractionService {
  isOpen = signal(false);
  title = signal("");
  message = signal("");

  private confirmSubject = new Subject<boolean>();

  ask(title: string, message: string): Observable<boolean> {
    this.title.set(title);
    this.message.set(message);
    this.isOpen.set(true);

    return this.confirmSubject.asObservable();
  }

  respond(result: boolean) {
    this.isOpen.set(false);
    this.confirmSubject.next(result);
  }
}
