import { Component, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Nav } from './nav/nav';
import { Login } from './login/login';
import { Register } from './register/register';
// Removed direct imports of route components to avoid NG8113 warnings
// Route components are loaded via the router; they don't need to be listed
// in `App`'s `imports` unless directly used in the template.
import { CommonModule } from '@angular/common';
import { RevealOnScrollDirective } from './directives/reveal-on-scroll';
import { Footer } from './footer/footer';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Nav, Login, Register, CommonModule,RevealOnScrollDirective,Footer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('my-app');
  
  constructor(private router: Router) {}
  
  isLoginPage(): boolean {
    return this.router.url.includes('login') || this.router.url.includes('register') || this.router.url === '/';
  }
}
