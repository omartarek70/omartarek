import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

const GRADE_LABELS: Record<string, string> = {
  first: 'First Secondary',
  second: 'Second Secondary',
  third: 'Third Secondary',
};

@Component({
  selector: 'app-my-bookings',
  imports: [CommonModule, RouterLink],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css',
})
export class MyBookings implements OnInit {
  bookings: any[] = [];
  loading = true;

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

  gradeLabel(key: string): string {
    return GRADE_LABELS[key] || key;
  }

  cancel(b: any) {
    this.auth.updateBooking(b.id, 'cancelled').subscribe({
      next: () => this.load(),
      error: () => {},
    });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
