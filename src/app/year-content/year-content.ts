import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-year-content',
  imports: [CommonModule, RouterModule],
  templateUrl: './year-content.html',
  styleUrl: './year-content.css',
})
export class YearContent implements OnInit {
  grade = 'first';
  kind = 'video';
  lessons: any[] = [];
  loading = true;
  loadError = false;

  private readonly gradeTitles: Record<string, string> = {
    first: 'First secondary',
    second: 'Second secondary',
    third: 'Third secondary',
  };
  private readonly kindTitles: Record<string, string> = {
    video: 'Video Explanation',
    questions: 'Questions',
    notes: 'Notes',
    exams: 'Exams',
  };
  private readonly gradeRoutes: Record<string, string> = {
    first: '/frist',
    second: '/second',
    third: '/third',
  };

  constructor(private route: ActivatedRoute, public auth: AuthService) {}

  ngOnInit() {
    this.grade = this.route.snapshot.paramMap.get('grade') || 'first';
    this.kind = this.route.snapshot.paramMap.get('kind') || 'video';
    this.load();
  }

  get gradeTitle(): string {
    return this.gradeTitles[this.grade] || 'Lessons';
  }

  get kindTitle(): string {
    return this.kindTitles[this.kind] || 'Lessons';
  }

  get backLink(): string {
    return this.gradeRoutes[this.grade] || '/home';
  }

  load() {
    this.loading = true;
    this.loadError = false;
    this.lessons = [];
    this.auth.getLessons(this.grade, this.kind).subscribe({
      next: (r: any) => {
        this.lessons = r.lessons || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  isVideoUrl(url: string): boolean {
    return /\.(mp4|webm|mov)(\?|$)/i.test(url || '') || (url || '').includes('.blob.vercel-storage.com');
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
