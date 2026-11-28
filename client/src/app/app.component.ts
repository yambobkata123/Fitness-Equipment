import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'fit-root',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/" aria-label="FitGear home">
        <span class="brand-mark">F</span><span>fitgear<span class="brand-dot">.</span></span>
      </a>
      <nav class="main-nav" aria-label="Main navigation">
        <a routerLink="/equipment" routerLinkActive="active">Shop</a>
        <a class="nav-contact" routerLink="/contact" routerLinkActive="active">Contact</a>
        @if (auth.currentUser$ | async; as user) {
          <a routerLink="/dashboard" routerLinkActive="active">My listings</a>
          <a class="nav-sell" routerLink="/equipment/new">＋ Sell gear</a>
          <span class="nav-user">Hi, {{ user.name.split(' ')[0] }}</span>
          <button class="nav-link" type="button" (click)="logout()">Log out</button>
        } @else {
          <a routerLink="/login" routerLinkActive="active">Log in</a>
          <a class="nav-signup" routerLink="/register">Join FitGear <span>↗</span></a>
        }
      </nav>
    </header>
    <main>
      <router-outlet />
    </main>
    <footer class="site-footer">
      <a class="brand footer-brand" routerLink="/"><span class="brand-mark">F</span><span>fitgear<span class="brand-dot">.</span></span></a>
      <nav class="footer-links" aria-label="Footer navigation">
        <a routerLink="/equipment">Shop</a>
        <a routerLink="/contact">Contact</a>
      </nav>
      <p>Good gear. Better workouts. Less waste.</p>
      <span>Built for every rep.</span>
    </footer>
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
