import { Component, Directive, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Directive()
export class BookingPageBase implements OnInit {
  grade = 'first';
  gradeTitle = 'First secondary';

  bookingsdata: any[] = [];
  searchControl = new FormControl('');

  bookingdata = new FormGroup({
    studentName: new FormControl(),
    subject: new FormControl(),
    paymentMethod: new FormControl(),
    fee: new FormControl(),
    notes: new FormControl(),
  });

  constructor(public auth: AuthService) {}

  ngOnInit() {
    this.load();
    const name = this.auth.user?.name || '';
    this.bookingdata.patchValue({ studentName: name });
  }

  load() {
    this.auth.getBookings().subscribe({
      next: (r: any) => {
        this.bookingsdata = (r.bookings || [])
          .filter((b: any) => b.grade === this.grade && b.status !== 'cancelled')
          .map((b: any) => ({
            id: b.id,
            studentName: this.auth.user?.name || '',
            subject: b.subject,
            fee: '',
            notes: b.notes,
            paymentMethod: b.payment_method,
          }));
      },
    });
  }

  SubmitData() {
    const v = this.bookingdata.value;
    this.auth
      .createBooking({
        grade: this.grade,
        subject: v.subject || '',
        notes: v.notes || '',
        paymentMethod: v.paymentMethod || '',
      })
      .subscribe({
        next: () => {
          alert('Booking sent. Your teacher will confirm it soon.');
          this.bookingdata.reset({ studentName: this.auth.user?.name || '' });
          this.load();
        },
        error: (err: any) => {
          alert(err?.error?.error || 'Could not send the booking.');
        },
      });
  }

  clearForm() {
    this.bookingdata.reset({ studentName: this.auth.user?.name || '' });
  }

  EditRow(index: number) {
    const item = this.bookingsdata[index];
    if (item) this.bookingdata.patchValue(item);
  }

  DeleteRow(index: number) {
    const item = this.bookingsdata[index];
    if (!item) return;
    this.auth.updateBooking(item.id, 'cancelled').subscribe({
      next: () => this.load(),
      error: () => {
        this.bookingsdata.splice(index, 1);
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
