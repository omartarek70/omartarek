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
    message: new FormControl('', [Validators.required]),
  });

  sending = false;
  sent = false;
  serverError: string | null = null;

  constructor(private auth: AuthService) {}

  submit() {
    this.serverError = null;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((k) => this.form.get(k)?.markAsTouched());
      return;
    }
    this.sending = true;
    this.auth.sendMessage({ tenantSlug: this.auth.tenantSlug, ...this.form.value }).subscribe({
      next: () => {
        this.sending = false;
        this.sent = true;
        this.form.reset();
      },
      error: (err: any) => {
        this.sending = false;
        this.serverError = err?.error?.error || 'Could not send your message. Please try again.';
      },
    });
  }
}
