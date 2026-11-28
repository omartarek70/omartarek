import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { GradePageBase } from '../frist/frist';

@Component({
  selector: 'app-third',
  imports: [CommonModule, RouterModule],
  templateUrl: './third.html',
  styleUrl: './third.css',
})
export class Third extends GradePageBase {
  override grade = 'third';

  constructor(auth: AuthService) {
    super(auth);
  }
}
