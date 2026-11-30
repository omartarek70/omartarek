import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  platformName = '';
  teacherName = '';
  contact: { email: string; phone: string; address: string } = { email: '', phone: '', address: '' };

  constructor(private auth: AuthService) {}

  ngOnInit() {
    const slug = this.auth.tenantSlug;
    if (!slug) return;
    this.auth.lookupTenant(slug).subscribe({
      next: (r: any) => {
        this.platformName = r?.tenant?.name || '';
        this.teacherName = r?.tenant?.teacherName || '';
        this.contact = r?.tenant?.contact || this.contact;
      },
      error: () => {},
    });
  }
}
