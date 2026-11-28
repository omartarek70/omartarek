import { Routes } from '@angular/router';
import { authGuard, studentGuard, teacherGuard } from './auth-guard';
import { RoleChoice } from './role-choice/role-choice';
import { GetStarted } from './get-started/get-started';
import { TenantPage } from './tenant-page/tenant-page';
import { Login } from './login/login';
import { Register } from './register/register';
import { Home } from './home/home';
import { Grade } from './grade/grade';
import { Book } from './book/book';
import { MyBookings } from './my-bookings/my-bookings';
import { Contact } from './contact/contact';
import { Dashboard } from './dashboard/dashboard';
import { DashboardBookings } from './dashboard-bookings/dashboard-bookings';
import { DashboardLessons } from './dashboard-lessons/dashboard-lessons';
import { DashboardStudents } from './dashboard-students/dashboard-students';
import { DashboardMessages } from './dashboard-messages/dashboard-messages';

export const routes: Routes = [
  { path: '', component: RoleChoice },
  { path: 'get-started', component: GetStarted },
  { path: 't/:slug', component: TenantPage },
  { path: 'login', component: Login },
  { path: 'register', component: Register },

  // student area
  { path: 'home', component: Home, canActivate: [studentGuard] },
  { path: 'grades/:grade', component: Grade, canActivate: [studentGuard] },
  { path: 'book', component: Book, canActivate: [studentGuard] },
  { path: 'my-bookings', component: MyBookings, canActivate: [studentGuard] },
  { path: 'contact', component: Contact, canActivate: [authGuard] },

  // teacher area
  { path: 'dashboard', component: Dashboard, canActivate: [teacherGuard] },
  { path: 'dashboard/bookings', component: DashboardBookings, canActivate: [teacherGuard] },
  { path: 'dashboard/lessons', component: DashboardLessons, canActivate: [teacherGuard] },
  { path: 'dashboard/students', component: DashboardStudents, canActivate: [teacherGuard] },
  { path: 'dashboard/messages', component: DashboardMessages, canActivate: [teacherGuard] },

  // legacy routes from the old version
  { path: 'frist', redirectTo: '/grades/first' },
  { path: 'second', redirectTo: '/grades/second' },
  { path: 'third', redirectTo: '/grades/third' },
  { path: 'fbook', redirectTo: '/book' },
  { path: 'sbook', redirectTo: '/book' },
  { path: 'tbook', redirectTo: '/book' },

  { path: '**', redirectTo: '' },
];
