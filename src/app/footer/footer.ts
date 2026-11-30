import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-footer',
  imports: [CommonModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer implements OnInit {
  contact: { email: string; phone: string; address: string } = { email: '', phone: '', address: '' };

  platformName = '';
  teacherName = '';
  year = new Date().getFullYear();

  constructor(private auth: AuthService) {}

  ngOnInit() {
    const slug = this.auth.tenantSlug;
    if (!slug) return;
    this.auth.lookupTenant(slug).subscribe({
      next: (r: any) => {
        this.contact = r?.tenant?.contact || this.contact;
        this.platformName = r?.tenant?.name || '';
        this.teacherName = r?.tenant?.teacherName || '';
      },
      error: () => {},
    });
  }
}
