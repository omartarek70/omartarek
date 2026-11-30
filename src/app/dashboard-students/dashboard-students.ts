import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-dashboard-students',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-students.html',
  styleUrl: './dashboard-students.css',
})
export class DashboardStudents implements OnInit {
  students: any[] = [];
  loading = true;
  loadError = false;

  resetId: number | null = null;
  newPassword = '';
  resetMsg = '';
  resetError = '';
  saving = false;

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.loadError = false;
    this.auth.getStudents().subscribe({
      next: (r: any) => {
        this.students = r.students || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  trackById(_: number, item: any) {
    return item.id;
  }

  startReset(s: any) {
    this.resetId = s.id;
    this.newPassword = '';
    this.resetMsg = '';
    this.resetError = '';
  }

  cancelReset() {
    this.resetId = null;
    this.newPassword = '';
    this.resetMsg = '';
    this.resetError = '';
  }

  saveReset(s: any) {
    if (this.saving) return;
    this.resetMsg = '';
    this.resetError = '';
    if ((this.newPassword || '').length < 6) {
      this.resetError = 'Password must be at least 6 characters.';
      return;
    }
    this.saving = true;
    this.auth.resetStudentPassword(s.id, this.newPassword).subscribe({
      next: () => {
        this.saving = false;
        this.resetMsg = `New password saved for ${s.name}. Tell them the password you typed.`;
        this.newPassword = '';
      },
      error: (err: any) => {
        this.saving = false;
        this.resetError = err?.error?.error || 'Could not save the password. Try again.';
      },
    });
  }
}
