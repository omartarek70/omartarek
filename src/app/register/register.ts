import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  tenantName = '';
  slug = '';
  submitting = false;
  serverError: string | null = null;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.slug = this.auth.tenantSlug;
    if (!this.slug) {
      this.router.navigate(['/']);
      return;
    }
    this.auth.lookupTenant(this.slug).subscribe({
      next: (r: any) => (this.tenantName = r.tenant.name),
      error: () => {},
    });
  }

  submit() {
    this.serverError = null;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((k) => this.form.get(k)?.markAsTouched());
      return;
    }
    if (this.form.get('password')?.value !== this.form.get('confirmPassword')?.value) {
      this.form.get('confirmPassword')?.setErrors({ mismatch: true });
      return;
    }
    this.submitting = true;
    const { name, email, username, password } = this.form.value;
    this.auth.registerStudent({ tenantSlug: this.slug, name, email, username, password }).subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/home']);
      },
      error: (err: any) => {
        this.submitting = false;
        this.serverError = err?.error?.error || 'Registration failed. Please try again.';
      },
    });
  }
}
