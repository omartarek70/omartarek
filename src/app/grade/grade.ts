import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

const GRADE_LABELS: Record<string, string> = {
  first: 'First Secondary',
  second: 'Second Secondary',
  third: 'Third Secondary',
};

const KIND_META: Record<string, { label: string; icon: string }> = {
  video: { label: 'Video Lessons', icon: 'fa-video' },
  questions: { label: 'Questions', icon: 'fa-circle-question' },
  notes: { label: 'Notes', icon: 'fa-note-sticky' },
  exams: { label: 'Exams', icon: 'fa-file-circle-check' },
};

@Component({
  selector: 'app-grade',
  imports: [CommonModule, RouterLink],
  templateUrl: './grade.html',
  styleUrl: './grade.css',
})
export class Grade implements OnInit {
  grade = 'first';
  activeKind = 'video';
  lessons: any[] = [];
  loading = true;
  kindMeta = KIND_META;
  kinds = Object.keys(KIND_META);

  constructor(private route: ActivatedRoute, private auth: AuthService) {}

  ngOnInit() {
    this.route.paramMap.subscribe((pm) => {
      const g = pm.get('grade') || 'first';
      this.grade = GRADE_LABELS[g] ? g : 'first';
      this.load();
    });
  }

  get gradeLabel(): string {
    return GRADE_LABELS[this.grade];
  }

  setKind(kind: string) {
    this.activeKind = kind;
    this.load();
  }

  load() {
    this.loading = true;
    this.auth.getLessons(this.grade, this.activeKind).subscribe({
      next: (r: any) => {
        this.lessons = r.lessons || [];
        this.loading = false;
      },
      error: () => {
        this.lessons = [];
        this.loading = false;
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
