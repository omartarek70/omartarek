import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GOOGLE_CLIENT_ID } from './google-config';

declare const google: any;

@Component({
  selector: 'app-google-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="google-area" *ngIf="visible">
      <div class="or-divider"><span>or</span></div>
      <div #host class="gbtn-host"></div>
    </div>
  `,
  styles: [`
    .google-area { grid-column: span 2; width: 100%; margin-top: 6px; }
    .or-divider { display: flex; align-items: center; gap: 12px; color: rgba(255,255,255,0.6); font-size: 13px; margin: 4px 0 12px; }
    .or-divider::before, .or-divider::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.15); }
    .gbtn-host { display: flex; justify-content: center; }
  `],
})
export class GoogleButton {
  @Input() intent: 'login' | 'student' | 'teacher' = 'login';
  @Output() credential = new EventEmitter<string>();
  @ViewChild('host') host!: ElementRef;
  visible = GOOGLE_CLIENT_ID.length > 0;

  ngAfterViewInit() {
    if (!this.visible) return;
    const render = () => {
      if (typeof google === 'undefined' || !google?.accounts?.id) return false;
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (r: any) => this.credential.emit(r.credential),
      });
      google.accounts.id.renderButton(this.host.nativeElement, {
        theme: 'outline', size: 'large', width: 300, shape: 'pill', text: 'continue_with',
      });
      return true;
    };
    if (!render()) {
      const t = setInterval(() => { if (render()) clearInterval(t); }, 250);
      setTimeout(() => clearInterval(t), 10000);
    }
  }
}
