import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { GoogleButton } from '../google-button';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule, GoogleButton],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class Register {
  registerForm = new FormGroup({
    teacherCode: new FormControl('', [Validators.required]),
    firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  isSubmitting = false;
  serverError: string | null = null;

  constructor(private auth: AuthService, private _Router: Router) {
    const slug = this.auth.tenantSlug;
    if (slug) {
      this.registerForm.get('teacherCode')?.setValue(slug);
    }
  }

  markAllTouched() {
    Object.keys(this.registerForm.controls).forEach((key) => {
      this.registerForm.get(key)?.markAsTouched();
    });
  }

  submitData() {
    this.serverError = null;
    if (this.registerForm.invalid) {
      this.markAllTouched();
      return;
    }

    const pwd = this.registerForm.get('password')?.value;
    const cpwd = this.registerForm.get('confirmPassword')?.value;
    if (pwd !== cpwd) {
      this.registerForm.get('confirmPassword')?.setErrors({ mismatch: true });
      return;
    }

    const tenantSlug = (this.registerForm.get('teacherCode')?.value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');
    if (!tenantSlug) {
      this.serverError = 'Enter your teacher\'s platform code.';
      return;
    }

    const payload = {
      tenantSlug,
      name: `${this.registerForm.get('firstName')?.value} ${this.registerForm.get('lastName')?.value}`.trim(),
      email: this.registerForm.get('email')?.value,
      username: this.registerForm.get('username')?.value,
      password: pwd,
    };

    this.isSubmitting = true;
    this.auth.registerStudent(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        alert('Registration successful! Please login.');
        this._Router.navigate(['/login']);
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.serverError = err?.error?.error || 'Registration failed. Please try again.';
      },
    });
  }

  onGoogle(credential: string) {
    this.serverError = null;
    const tenantSlug = (this.registerForm.get('teacherCode')?.value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');
    if (!tenantSlug) {
      this.serverError = "Enter your teacher's platform code first.";
      return;
    }
    this.auth.googleLogin({ credential, intent: 'student', tenantSlug }).subscribe({
      next: () => this._Router.navigate(['/home']),
      error: (err: any) => {
        this.serverError = err?.error?.error || 'Google sign-in failed. Please try again.';
      },
    });
  }

  clearForm() {
    this.registerForm.reset();
    this.serverError = null;
  }
}
