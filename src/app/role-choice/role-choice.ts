import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-role-choice',
  imports: [RouterLink],
  templateUrl: './role-choice.html',
  styleUrl: './role-choice.css',
})
export class RoleChoice {
  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn) {
      this.router.navigate([this.auth.role === 'teacher' ? '/dashboard' : '/home']);
    }
  }
}
