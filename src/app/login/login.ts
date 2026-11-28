import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  form = new FormGroup({
    identifier: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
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
    if (this.auth.isLoggedIn) {
      this.router.navigate([this.auth.role === 'teacher' ? '/dashboard' : '/home']);
    }
  }

  submit() {
    this.serverError = null;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((k) => this.form.get(k)?.markAsTouched());
      return;
    }
    this.submitting = true;
    this.auth
      .login({ tenantSlug: this.slug, ...this.form.value })
      .subscribe({
        next: (r: any) => {
          this.submitting = false;
          this.router.navigate([r.user.role === 'teacher' ? '/dashboard' : '/home']);
        },
        error: (err: any) => {
          this.submitting = false;
          this.serverError = err?.error?.error || 'Login failed. Please try again.';
        },
      });
  }
}
