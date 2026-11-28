import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, SessionUser, Tenant } from '../auth.service';

@Component({
  selector: 'app-nav',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './nav.html',
  styleUrl: './nav.css',
})
export class Nav {
  user: SessionUser | null = null;
  tenant: Tenant | null = null;
  menuOpen = false;

  constructor(public auth: AuthService, private router: Router) {
    this.auth.user$.subscribe((u) => (this.user = u));
    this.auth.tenant$.subscribe((t) => (this.tenant = t));
  }

  get brand(): string {
    return this.tenant?.name || 'PhysicsHub';
  }

  logout() {
    this.menuOpen = false;
    this.auth.logout();
  }

  closeMenu() {
    this.menuOpen = false;
  }
}
