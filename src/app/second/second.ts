import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { GradePageBase } from '../frist/frist';

@Component({
  selector: 'app-second',
  imports: [CommonModule, RouterModule],
  templateUrl: './second.html',
  styleUrl: './second.css',
})
export class Second extends GradePageBase {
  override grade = 'second';

  constructor(auth: AuthService) {
    super(auth);
  }
}
