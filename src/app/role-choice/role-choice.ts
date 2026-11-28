import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-role-choice',
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './role-choice.html',
  styleUrl: './role-choice.css',
})
export class RoleChoice {
  slugControl = new FormControl('', [Validators.required]);
  slugError: string | null = null;
  checking = false;

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn) {
      this.router.navigate([this.auth.role === 'teacher' ? '/dashboard' : '/home']);
    }
  }

  extractSlug(value: string): string {
    const v = (value || '').trim().toLowerCase();
    const m = v.match(/\/t\/([a-z0-9-]+)/);
    if (m) return m[1];
    return v.replace(/[^a-z0-9-]/g, '');
  }

  continueAsStudent() {
    this.slugError = null;
    const slug = this.extractSlug(this.slugControl.value || '');
    if (!slug) {
      this.slugError = 'Enter your teacher\'s code first · اكتب كود المدرس الأول';
      return;
    }
    this.checking = true;
    this.auth.lookupTenant(slug).subscribe({
      next: () => {
        this.checking = false;
        localStorage.setItem('pt_slug', slug);
        this.router.navigate(['/t', slug]);
      },
      error: () => {
        this.checking = false;
        this.slugError = 'We could not find that platform. Check the code with your teacher. · الكود ده مش موجود، اتأكد من مدرسك';
      },
    });
  }
}
