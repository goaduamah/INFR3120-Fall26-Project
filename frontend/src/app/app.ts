import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { AuthService } from './services/auth';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {

  loggedIn = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.checkLogin();

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.checkLogin();
      }
    });
  }

  checkLogin() {
    this.authService.checkStatus().subscribe({
      next: (result) => {
        this.loggedIn.set(result.authenticated);
      },
      error: () => {
        this.loggedIn.set(false);
      }
    });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.loggedIn.set(false);
        this.router.navigate(['/login']);
      },
      error: () => {
        alert('Logout failed');
      }
    });
  }
}