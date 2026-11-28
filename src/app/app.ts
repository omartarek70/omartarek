import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { Nav } from './nav/nav';
import { Footer } from './footer/footer';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Nav, Footer, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  chromeVisible = false;

  constructor(private router: Router, private auth: AuthService) {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const url = this.router.url;
      const isAuthScreen = url === '/' || url.startsWith('/login') || url.startsWith('/register') ||
        url.startsWith('/get-started') || url.startsWith('/t/');
      this.chromeVisible = !isAuthScreen && this.auth.isLoggedIn;
    });
  }
}
