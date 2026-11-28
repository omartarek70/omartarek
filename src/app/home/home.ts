import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  constructor(public auth: AuthService) {}

  get firstName(): string {
    return (this.auth.user?.name || '').split(' ')[0] || 'there';
  }

  grades = [
    {
      key: 'first',
      label: 'First Secondary',
      icon: 'fa-seedling',
      desc: 'Build your base: physical quantities, units, motion and forces made simple.',
      img: 'assets/images/b15ef59d2e4f9dcc9329f26942df05b5.jpg',
    },
    {
      key: 'second',
      label: 'Second Secondary',
      icon: 'fa-flask',
      desc: 'Level up: electricity, magnetism and modern physics step by step.',
      img: 'assets/images/ooo.jpg',
    },
    {
      key: 'third',
      label: 'Third Secondary',
      icon: 'fa-rocket',
      desc: 'The big year: full curriculum, exam practice and final revision.',
      img: 'assets/images/43b69a274f2657dd2d5c22567a58c612.jpg',
    },
  ];

  perks = [
    { icon: 'fa-video', title: 'Watch', text: 'Clear video explanations for every lesson, anytime you need them.' },
    { icon: 'fa-circle-question', title: 'Practice', text: 'Questions and exams that train you for the real thing.' },
    { icon: 'fa-note-sticky', title: 'Review', text: 'Notes that sum up every unit so revision stays easy.' },
    { icon: 'fa-calendar-check', title: 'Book', text: 'Book your course online in seconds and track your bookings.' },
  ];
}
