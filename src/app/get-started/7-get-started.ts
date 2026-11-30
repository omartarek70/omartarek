import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { GoogleButton } from '../google-button';

@Component({
  selector: 'app-get-started',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, GoogleButton],
  templateUrl: './get-started.html',
  styleUrl: './get-started.css',
})
export class GetStarted {
  form = new FormGroup({
    platformName: new FormControl('', [Validators.required, Validators.minLength(3)]),
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    phone: new FormControl(''),
    address: new FormControl(''),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  submitting = false;
  serverError: string | null = null;

  constructor(private auth: AuthService, private router: Router) {}

  get slugPreview(): string {
    return (this.form.get('platformName')?.value || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  submit() {
    this.serverError = null;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((k) => this.form.get(k)?.markAsTouched());
      return;
    }
    this.submitting = true;
    this.auth
      .registerTeacher({ ...this.form.value, slug: this.slugPreview })
      .subscribe({
        next: (r: any) => {
          this.submitting = false;
          this.router.navigate(['/dashboard']);
        },
        error: (err: any) => {
          this.submitting = false;
          this.serverError = err?.error?.error || 'Registration failed. Please try again.';
        },
      });
  }

  onGoogle(credential: string) {
    this.serverError = null;
    const platformName = (this.form.get('platformName')?.value || '').trim() || undefined;
    this.auth.googleLogin({ credential, intent: 'teacher', platformName }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err: any) => {
        this.serverError = err?.error?.error || 'Google sign-in failed. Please try again.';
      },
    });
  }
}
