import { Injectable, NgZone } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataRefreshService {
  private refreshSubject = new Subject<void>();
  private channel: BroadcastChannel | null = null;
  changes = this.refreshSubject.asObservable();

  constructor(private ngZone: NgZone) {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel('apexshop-data-refresh');
      this.channel.onmessage = () => this.refreshSubject.next();
    }

  }

  notify(): void {
    this.refreshSubject.next();
    this.channel?.postMessage({ source: 'apexshop' });
  }
}
