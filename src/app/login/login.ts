import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginform = new FormGroup({
    username: new FormControl(),
    password: new FormControl(),
  });

  constructor(private auth: AuthService, private _Router: Router) {
    if (this.auth.isLoggedIn) {
      this._Router.navigate([this.auth.role === 'teacher' ? '/dashboard' : '/home']);
    }
  }

  goRegister() {
    this._Router.navigate(['/choose-role']);
  }

  submitData() {
    const tenantSlug = this.auth.tenantSlug;
    if (!tenantSlug) {
      alert('Open your teacher\'s link or enter their platform code first.');
      this._Router.navigate(['/']);
      return;
    }
    const payload = {
      tenantSlug,
      identifier: this.loginform.value.username,
      password: this.loginform.value.password,
    };
    this.auth.login(payload).subscribe({
      next: (r: any) => {
        if (r?.user?.role === 'teacher') {
          this._Router.navigate(['/dashboard']);
        } else {
          this._Router.navigate(['/home']);
        }
      },
      error: () => {
        alert('Login failed');
      },
    });
  }
}
