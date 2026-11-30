import { Component, Directive, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

@Directive()
export class GradePageBase implements OnInit {
  grade = 'first';

  activeKind: string | null = null;
  lessons: any[] = [];
  loading = false;
  loadError = false;

  constructor(public auth: AuthService) {}

  ngOnInit() {}

  show(kind: string) {
    this.activeKind = kind;
    this.loading = true;
    this.lessons = [];
    this.loadError = false;
    this.auth.getLessons(this.grade, kind).subscribe({
      next: (r: any) => {
        this.lessons = r.lessons || [];
        this.loading = false;
      },
      error: () => { this.loading = false; this.loadError = true; },
    });
  }

  isVideoUrl(url: string): boolean {
    return /\.(mp4|webm|mov)(\?|$)/i.test(url || '') || (url || '').includes('.blob.vercel-storage.com');
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}

@Component({
  selector: 'app-frist',
  imports: [CommonModule, RouterModule],
  templateUrl: './frist.html',
  styleUrl: './frist.css',
})
export class Frist extends GradePageBase {
  override grade = 'first';

  constructor(auth: AuthService) {
    super(auth);
  }
}
