import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';
import { BookingPageBase } from '../fbook/fbook';

@Component({
  selector: 'app-tbook',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './tbook.html',
  styleUrl: './tbook.css',
})
export class Tbook extends BookingPageBase {
  override grade = 'third';
  override gradeTitle = 'Third secondary';

  constructor(auth: AuthService) {
    super(auth);
  }
}
