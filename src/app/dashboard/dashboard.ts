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
  pw = { current: '', next: '' };
  pwMsg = '';
  pwSaving = false;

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

  savePassword() {
    if (this.pwSaving) return;
    this.pwMsg = '';
    if (!this.pw.current) {
      this.pwMsg = 'Enter your current password.';
      return;
    }
    if ((this.pw.next || '').length < 6) {
      this.pwMsg = 'New password must be at least 6 characters.';
      return;
    }
    this.pwSaving = true;
    this.auth.changePassword(this.pw.current, this.pw.next).subscribe({
      next: () => {
        this.pwSaving = false;
        this.pw = { current: '', next: '' };
        this.pwMsg = 'Password changed. Use the new one next time you log in.';
      },
      error: (err: any) => {
        this.pwSaving = false;
        this.pwMsg = err?.error?.error || 'Could not change the password. Try again.';
      },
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
