import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { BookingPageBase } from '../fbook/fbook';

@Component({
  selector: 'app-sbook',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './sbook.html',
  styleUrl: './sbook.css',
})
export class Sbook extends BookingPageBase {
  override grade = 'second';
  override gradeTitle = 'Second secondary';

  constructor(auth: AuthService) {
    super(auth);
  }
}
