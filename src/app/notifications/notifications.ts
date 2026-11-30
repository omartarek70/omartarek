import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-notifications',
  imports: [CommonModule, RouterModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
})
export class Notifications implements OnInit {
  items: any[] = [];
  loading = true;
  loadError = false;

  constructor(public auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  get backLink(): string {
    return this.auth.role === 'teacher' ? '/dashboard' : '/home';
  }

  get unreadCount(): number {
    return this.items.filter((n) => !n.read_at).length;
  }

  load() {
    this.loading = true;
    this.loadError = false;
    this.auth.getNotifications().subscribe({
      next: (r: any) => {
        this.items = r.notifications || [];
        this.loading = false;
        this.auth.refreshUnread();
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  open(n: any) {
    if (!n.read_at) {
      this.auth.markRead(n.id).subscribe({
        next: () => {
          n.read_at = new Date().toISOString();
          this.auth.refreshUnread();
        },
        error: () => {},
      });
    }
  }

  markAll() {
    this.auth.markAllRead().subscribe({
      next: () => {
        const now = new Date().toISOString();
        this.items.forEach((n) => (n.read_at = n.read_at || now));
        this.auth.refreshUnread();
      },
      error: () => {},
    });
  }

  trackById(_: number, n: any) {
    return n.id;
  }
}
