import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { upload } from '@vercel/blob/client';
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

  selectedFile: File | null = null;
  uploadProgress = 0;
  uploading = false;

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

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files && input.files.length ? input.files[0] : null;
    this.uploadProgress = 0;
  }

  private async uploadFile(): Promise<string> {
    if (!this.selectedFile) return (this.form.get('url')?.value || '').trim();
    this.uploading = true;
    this.uploadProgress = 0;
    const file = this.selectedFile;
    const path = `tenant-${this.auth.tenant?.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
    const blob = await upload(path, file, {
      access: 'public',
      handleUploadUrl: '/api/blob-upload',
      headers: { Authorization: `Bearer ${this.auth.token}` },
      multipart: file.size > 5 * 1024 * 1024,
      onUploadProgress: (e) => {
        this.uploadProgress = Math.round(e.percentage);
      },
    });
    this.uploading = false;
    return blob.url;
  }

  async submit() {
    this.serverError = null;
    if (this.form.invalid) {
      this.form.get('title')?.markAsTouched();
      return;
    }
    if (!this.selectedFile && !(this.form.get('url')?.value || '').trim()) {
      this.serverError = 'Upload a file or paste a link.';
      return;
    }
    this.submitting = true;
    try {
      const url = await this.uploadFile();
      this.auth.addLesson({ ...this.form.value, url }).subscribe({
        next: () => {
          this.submitting = false;
          this.selectedFile = null;
          this.uploadProgress = 0;
          this.form.reset({ grade: 'first', kind: 'video', title: '', description: '', url: '' });
          this.load();
        },
        error: (err: any) => {
          this.submitting = false;
          this.serverError = err?.error?.error || 'Could not add the lesson.';
        },
      });
    } catch (e: any) {
      this.submitting = false;
      this.uploading = false;
      this.serverError = 'Upload failed: ' + (e?.message || 'try again');
    }
  }

  remove(l: any) {
    this.auth.deleteLesson(l.id).subscribe({ next: () => this.load() });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
