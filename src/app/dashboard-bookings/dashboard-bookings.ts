import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

const GRADE_LABELS: Record<string, string> = {
  first: 'First Secondary',
  second: 'Second Secondary',
  third: 'Third Secondary',
};

@Component({
  selector: 'app-dashboard-bookings',
  imports: [CommonModule],
  templateUrl: './dashboard-bookings.html',
  styleUrl: './dashboard-bookings.css',
})
export class DashboardBookings implements OnInit {
  bookings: any[] = [];
  loading = true;
  filter = 'all';

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.auth.getBookings().subscribe({
      next: (r: any) => {
        this.bookings = r.bookings || [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  get filtered(): any[] {
    if (this.filter === 'all') return this.bookings;
    return this.bookings.filter((b) => b.status === this.filter);
  }

  paymentLabel(value: string): string {
    const labels: Record<string, string> = { visa: 'Visa', vodafone: 'Vodafone Cash', instapay: 'Instapay' };
    return labels[value] || value || '-';
  }

  gradeLabel(key: string): string {
    return GRADE_LABELS[key] || key;
  }

  setStatus(b: any, status: string) {
    this.auth.updateBooking(b.id, status).subscribe({ next: () => this.load() });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
