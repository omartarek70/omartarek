import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-nav',
  imports: [RouterModule, CommonModule],
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})
export class Nav implements OnInit {
  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        const el = document.getElementById('navbarCollapse');
        if (el) { el.classList.remove('show', 'collapsing'); el.style.height = ''; }
      }
    });
  }

  get login(): boolean {
    return this.auth.isLoggedIn;
  }

  get isTeacher(): boolean {
    return this.auth.role === 'teacher';
  }

  get brand(): string {
    return this.auth.tenant?.name || localStorage.getItem('pt_tenant_name') || 'Physics';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
