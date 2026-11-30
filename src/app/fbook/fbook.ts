import { Component, Directive, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Directive()
export class BookingPageBase implements OnInit {
  grade = 'first';
  gradeTitle = 'First secondary';

  bookingsdata: any[] = [];
  searchControl = new FormControl('');
  submitting = false;
  loadingBookings = true;
  loadError = false;
  successMsg = '';
  errorMsg = '';

  bookingdata = new FormGroup({
    studentName: new FormControl({ value: '', disabled: true }),
    subject: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    paymentMethod: new FormControl('', [Validators.required]),
    fee: new FormControl(),
    notes: new FormControl('', [Validators.maxLength(500)]),
  });

  constructor(public auth: AuthService) {}

  ngOnInit() {
    this.load();
    this.bookingdata.patchValue({ studentName: this.auth.user?.name || '' });
  }

  paymentLabel(value: string): string {
    const labels: Record<string, string> = { visa: 'Visa', vodafone: 'Vodafone Cash', instapay: 'Instapay' };
    return labels[value] || value || '-';
  }

  get filteredBookings(): any[] {
    const term = String(this.searchControl.value || '').trim().toLowerCase();
    if (!term) return this.bookingsdata;
    return this.bookingsdata.filter((b: any) =>
      [b.subject, b.notes, b.paymentMethod, b.status].some((v: any) =>
        String(v || '').toLowerCase().includes(term)
      )
    );
  }

  load() {
    this.loadingBookings = true;
    this.loadError = false;
    this.auth.getBookings().subscribe({
      next: (r: any) => {
        this.bookingsdata = (r.bookings || [])
          .filter((b: any) => b.grade === this.grade && b.status !== 'cancelled')
          .map((b: any) => ({
            id: b.id,
            studentName: this.auth.user?.name || '',
            subject: b.subject,
            notes: b.notes,
            paymentMethod: b.payment_method,
            status: b.status,
          }));
        this.loadingBookings = false;
      },
      error: () => {
        this.loadingBookings = false;
        this.loadError = true;
      },
    });
  }

  SubmitData() {
    if (this.submitting) return;
    this.successMsg = '';
    this.errorMsg = '';
    this.bookingdata.markAllAsTouched();
    if (this.bookingdata.invalid) {
      this.errorMsg = this.bookingdata.get('paymentMethod')?.invalid
        ? 'Choose how you will pay (Visa, Vodafone Cash or Instapay) before booking.'
        : 'Write the subject you want to book.';
      return;
    }

    const v = this.bookingdata.getRawValue();
    this.submitting = true;
    this.auth
      .createBooking({
        grade: this.grade,
        subject: (v.subject || '').trim(),
        notes: (v.notes || '').trim(),
        paymentMethod: v.paymentMethod || '',
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.successMsg = 'Booking sent. Your teacher will confirm it soon.';
          this.bookingdata.reset({ studentName: this.auth.user?.name || '' });
          this.bookingdata.patchValue({ studentName: this.auth.user?.name || '' });
          this.load();
        },
        error: (err: any) => {
          this.submitting = false;
          const status = err?.status || 0;
          this.errorMsg =
            status === 0 || status >= 500
              ? 'The server did not answer. Check your connection and press Book Course again.'
              : err?.error?.error || 'Could not send the booking. Press Book Course to try again.';
        },
      });
  }

  clearForm() {
    this.successMsg = '';
    this.errorMsg = '';
    this.bookingdata.reset({ studentName: this.auth.user?.name || '' });
    this.bookingdata.patchValue({ studentName: this.auth.user?.name || '' });
  }

  // Kept so older booking templates still compile while they are being replaced.
  EditRow(index: number) {
    const item = this.bookingsdata[index];
    if (item) this.bookingdata.patchValue(item);
  }

  DeleteRow(index: number) {
    const item = this.bookingsdata[index];
    if (item) this.CancelBooking(item);
  }

  CancelBooking(item: any) {
    if (!item || !item.id) return;
    if (!confirm('Cancel this booking?')) return;
    this.successMsg = '';
    this.errorMsg = '';
    this.auth.updateBooking(item.id, 'cancelled').subscribe({
      next: () => this.load(),
      error: (err: any) => {
        const status = err?.status || 0;
        this.errorMsg =
          status === 0 || status >= 500
            ? 'The server did not answer. Press Cancel again.'
            : err?.error?.error || 'Could not cancel this booking. Press Cancel to try again.';
      },
    });
  }
}

@Component({
  selector: 'app-fbook',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './fbook.html',
  styleUrl: './fbook.css',
})
export class Fbook extends BookingPageBase {
  override grade = 'first';
  override gradeTitle = 'First secondary';

  constructor(auth: AuthService) {
    super(auth);
  }
}
