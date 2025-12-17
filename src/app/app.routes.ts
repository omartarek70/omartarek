// import { RouterModule, Routes } from '@angular/router';
// import { canActivate:[authGuard] } from './home/home';
// import { Contact } from './contact/contact';
// import { Book } from './book/book';
// import { Frist } from './frist/frist';
// import { Second } from './second/second';
// import { Third } from './third/third';
// import { Fbook } from './fbook/fbook';
// import { Sbook } from './sbook/sbook';
// import { Tbook } from './tbook/tbook';
// import { Login } from './login/login';
// import { NgModule } from '@angular/core';
// import { Register } from './register/register';
// import { authGuard } from './auth-guard';
// import { Home } from './home/home';


// export const routes: Routes = [

//     { path: '', redirectTo: "/login", pathMatch: 'full' },
//     { path: "home", component: Home, canActivate:[authGuard] },
//     { path: "contact", component: Contact , canActivate:[authGuard]},
//     { path: "book", component: Book , canActivate:[authGuard]},
//     { path: "frist", component: Frist  ,canActivate:[authGuard]},
//     { path: "second", component: Second ,canActivate:[authGuard] },
//     { path: "third", component: Third , canActivate:[authGuard]},
//     { path: "fbook", component: Fbook ,canActivate:[authGuard]},
//     { path: "sbook", component: Sbook },
//     { path: "tbook", component: Tbook, canActivate:[authGuard] },
//     { path: 'login', component: Login },
//     { path: 'register', component: Register },
//     { path: "**", component: Login }




// ];

import { RouterModule, Routes } from '@angular/router';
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
import { authGuard } from './auth-guard';
import { Home } from './home/home';
import { NgModule } from '@angular/core';

export const routes: Routes = [
  { path: '', redirectTo: "/login", pathMatch: 'full' },
  { path: "home", component: Home, canActivate:[authGuard] },
  { path: "contact", component: Contact, canActivate:[authGuard] },
  { path: "book", component: Book, canActivate:[authGuard] },
  { path: "frist", component: Frist, canActivate:[authGuard] },
  { path: "second", component: Second, canActivate:[authGuard] },
  { path: "third", component: Third, canActivate:[authGuard] },
  { path: "fbook", component: Fbook, canActivate:[authGuard] },
  { path: "sbook", component: Sbook ,canActivate:[authGuard]}, // لو عايز تحميه ضيف canActivate
  { path: "tbook", component: Tbook, canActivate:[authGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: "**", redirectTo: '/login' } // غالبًا redirect أفضل من component هنا
];
