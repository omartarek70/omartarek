import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    message: new FormControl('', [Validators.required, Validators.minLength(5)]),
  });

  submitting = false;
  success = false;
  serverError: string | null = null;

  constructor(public auth: AuthService) {
    const u = this.auth.user;
    if (u) {
      this.form.patchValue({ name: u.name, email: u.email });
    }
  }

  submit() {
    this.serverError = null;
    this.success = false;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((k) => this.form.get(k)?.markAsTouched());
      return;
    }
    this.submitting = true;
    this.auth
      .sendMessage({ tenantSlug: this.auth.tenantSlug, ...this.form.value })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.success = true;
          this.form.get('message')?.reset();
        },
        error: (err: any) => {
          this.submitting = false;
          this.serverError = err?.error?.error || 'Could not send your message. Please try again.';
        },
      });
  }
}
