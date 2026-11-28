import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-dashboard-messages',
  imports: [CommonModule],
  templateUrl: './dashboard-messages.html',
  styleUrl: './dashboard-messages.css',
})
export class DashboardMessages implements OnInit {
  messages: any[] = [];
  loading = true;

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.auth.getMessages().subscribe({
      next: (r: any) => {
        this.messages = r.messages || [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
