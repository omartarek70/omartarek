import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-dashboard-students',
  imports: [CommonModule],
  templateUrl: './dashboard-students.html',
  styleUrl: './dashboard-students.css',
})
export class DashboardStudents implements OnInit {
  students: any[] = [];
  loading = true;

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.auth.getStudents().subscribe({
      next: (r: any) => {
        this.students = r.students || [];
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  trackById(_: number, item: any) {
    return item.id;
  }
}
