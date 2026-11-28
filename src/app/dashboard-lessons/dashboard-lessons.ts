import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

const GRADE_LABELS: Record<string, string> = {
  first: 'First Secondary',
  second: 'Second Secondary',
  third: 'Third Secondary',
};

const KIND_META: Record<string, { label: string; icon: string }> = {
  video: { label: 'Video', icon: 'fa-video' },
  questions: { label: 'Questions', icon: 'fa-circle-question' },
  notes: { label: 'Notes', icon: 'fa-note-sticky' },
  exams: { label: 'Exam', icon: 'fa-file-circle-check' },
};

@Component({
  selector: 'app-dashboard-lessons',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-lessons.html',
  styleUrl: './dashboard-lessons.css',
})
export class DashboardLessons implements OnInit {
  lessons: any[] = [];
  loading = true;
  submitting = false;
  serverError: string | null = null;
  kindMeta = KIND_META;

  form = new FormGroup({
    grade: new FormControl('first', [Validators.required]),
    kind: new FormControl('video', [Validators.required]),
    title: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    url: new FormControl(''),
  });

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.auth.getLessons().subscribe({
      next: (r: any) => {
        this.lessons = r.lessons || [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  gradeLabel(key: string): string {
    return GRADE_LABELS[key] || key;
  }

  submit() {
    this.serverError = null;
    if (this.form.invalid) {
      this.form.get('title')?.markAsTouched();
      return;
    }
    this.submitting = true;
    this.auth.addLesson(this.form.value).subscribe({
      next: () => {
        this.submitting = false;
        this.form.reset({ grade: 'first', kind: 'video', title: '', description: '', url: '' });
        this.load();
      },
      error: (err: any) => {
        this.submitting = false;
        this.serverError = err?.error?.error || 'Could not add the lesson.';
      },
    });
  }

  remove(l: any) {
    this.auth.deleteLesson(l.id).subscribe({ next: () => this.load() });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
