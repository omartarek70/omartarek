import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-book',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './book.html',
  styleUrl: './book.css',
})
export class Book {
  form = new FormGroup({
    grade: new FormControl('', [Validators.required]),
    subject: new FormControl(''),
    paymentMethod: new FormControl(''),
    notes: new FormControl(''),
  });

  submitting = false;
  serverError: string | null = null;
  success = false;

  grades = [
    { key: 'first', label: 'First Secondary', icon: 'fa-seedling', video: 'assets/images/3738727067-preview.mp4' },
    { key: 'second', label: 'Second Secondary', icon: 'fa-flask', video: 'assets/images/1089850103-preview2.mp4' },
    { key: 'third', label: 'Third Secondary', icon: 'fa-rocket', video: 'assets/images/1016943748-preview3.mp4' },
  ];

  constructor(private auth: AuthService) {}

  pickGrade(key: string) {
    this.form.get('grade')?.setValue(key);
    this.success = false;
  }

  submit() {
    this.serverError = null;
    this.success = false;
    if (this.form.invalid) {
      this.form.get('grade')?.markAsTouched();
      return;
    }
    this.submitting = true;
    this.auth.createBooking(this.form.value).subscribe({
      next: () => {
        this.submitting = false;
        this.success = true;
        this.form.reset();
      },
      error: (err: any) => {
        this.submitting = false;
        this.serverError = err?.error?.error || 'Booking failed. Please try again.';
      },
    });
  }
}
