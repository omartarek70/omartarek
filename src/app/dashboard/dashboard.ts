import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';

const GRADE_LABELS: Record<string, string> = {
  first: 'First Secondary',
  second: 'Second Secondary',
  third: 'Third Secondary',
};

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  bookings: any[] = [];
  students: any[] = [];
  lessons: any[] = [];
  loading = true;
  contact = { email: '', phone: '', address: '' };
  contactMsg = '';

  constructor(public auth: AuthService) {}

  ngOnInit() {
    const slug = this.auth.tenantSlug;
    if (slug) {
      this.auth.lookupTenant(slug).subscribe({
        next: (r: any) => (this.contact = { ...this.contact, ...(r?.tenant?.contact || {}) }),
        error: () => {},
      });
    }
    let done = 0;
    const finish = () => (++done === 3 ? (this.loading = false) : null);
    this.auth.getBookings().subscribe({ next: (r: any) => { this.bookings = r.bookings || []; finish(); }, error: () => finish() });
    this.auth.getStudents().subscribe({ next: (r: any) => { this.students = r.students || []; finish(); }, error: () => finish() });
    this.auth.getLessons().subscribe({ next: (r: any) => { this.lessons = r.lessons || []; finish(); }, error: () => finish() });
  }

  saveContact() {
    this.contactMsg = 'Saving...';
    this.auth.updateContact(this.contact).subscribe({
      next: () => (this.contactMsg = 'Saved. Your footer now shows these details.'),
      error: () => (this.contactMsg = 'Could not save. Try again.'),
    });
  }

  get pendingCount(): number {
    return this.bookings.filter((b) => b.status === 'pending').length;
  }

  get recentBookings(): any[] {
    return this.bookings.slice(0, 5);
  }

  get pageUrl(): string {
    return `/t/${this.auth.tenant?.slug}`;
  }

  gradeLabel(key: string): string {
    return GRADE_LABELS[key] || key;
  }
}
