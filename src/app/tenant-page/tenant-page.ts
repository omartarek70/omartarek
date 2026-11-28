import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-tenant-page',
  imports: [CommonModule, RouterLink],
  templateUrl: './tenant-page.html',
  styleUrl: './tenant-page.css',
})
export class TenantPage implements OnInit {
  slug = '';
  tenant: any = null;
  stats: any = null;
  notFound = false;

  constructor(private route: ActivatedRoute, private router: Router, public auth: AuthService) {}

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get('slug') || '';
    localStorage.setItem('pt_slug', this.slug);
    this.auth.lookupTenant(this.slug).subscribe({
      next: (r: any) => {
        this.tenant = r.tenant;
        this.stats = r.stats;
        if (this.auth.isLoggedIn && this.auth.tenant?.slug === this.slug) {
          this.router.navigate([this.auth.role === 'teacher' ? '/dashboard' : '/home']);
        }
      },
      error: () => {
        this.notFound = true;
      },
    });
  }

  get grades() {
    return [
      { key: 'first', label: 'First Secondary', icon: 'fa-seedling' },
      { key: 'second', label: 'Second Secondary', icon: 'fa-flask' },
      { key: 'third', label: 'Third Secondary', icon: 'fa-rocket' },
    ];
  }
}
