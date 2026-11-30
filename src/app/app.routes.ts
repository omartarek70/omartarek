import { Routes } from '@angular/router';
import { Contact } from './contact/contact';
import { Book } from './book/book';
import { Frist } from './frist/frist';
import { Second } from './second/second';
import { Third } from './third/third';
import { Fbook } from './fbook/fbook';
import { Sbook } from './sbook/sbook';
import { Tbook } from './tbook/tbook';
import { Login } from './login/login';
import { Register } from './register/register';
import { Home } from './home/home';
import { authGuard, studentGuard, teacherGuard } from './auth-guard';
import { RoleChoice } from './role-choice/role-choice';
import { GetStarted } from './get-started/get-started';
import { TenantPage } from './tenant-page/tenant-page';
import { YearContent } from './year-content/year-content';
import { Notifications } from './notifications/notifications';
import { Dashboard } from './dashboard/dashboard';
import { DashboardLessons } from './dashboard-lessons/dashboard-lessons';
import { DashboardBookings } from './dashboard-bookings/dashboard-bookings';
import { DashboardStudents } from './dashboard-students/dashboard-students';
import { DashboardMessages } from './dashboard-messages/dashboard-messages';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'get-started', component: GetStarted },
  { path: 't/:slug', component: TenantPage },
  { path: 'home', component: Home, canActivate: [studentGuard] },
  { path: 'contact', component: Contact, canActivate: [studentGuard] },
  { path: 'book', component: Book, canActivate: [studentGuard] },
  { path: 'frist', component: Frist, canActivate: [studentGuard] },
  { path: 'second', component: Second, canActivate: [studentGuard] },
  { path: 'third', component: Third, canActivate: [studentGuard] },
  { path: 'fbook', component: Fbook, canActivate: [studentGuard] },
  { path: 'sbook', component: Sbook, canActivate: [studentGuard] },
  { path: 'tbook', component: Tbook, canActivate: [studentGuard] },
  { path: 'year/:grade/:kind', component: YearContent, canActivate: [studentGuard] },
  { path: 'notifications', component: Notifications, canActivate: [authGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [teacherGuard] },
  { path: 'dashboard/lessons', component: DashboardLessons, canActivate: [teacherGuard] },
  { path: 'dashboard/bookings', component: DashboardBookings, canActivate: [teacherGuard] },
  { path: 'dashboard/students', component: DashboardStudents, canActivate: [teacherGuard] },
  { path: 'dashboard/messages', component: DashboardMessages, canActivate: [teacherGuard] },
  { path: 'login', component: Login },
  { path: 'choose-role', component: RoleChoice },
  { path: 'register', component: Register },
  { path: '**', redirectTo: '' },
];
