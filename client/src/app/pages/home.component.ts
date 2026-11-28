import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow"><span class="eyebrow-line"></span> THE GEAR EXCHANGE FOR EVERY BODY</span>
        <h1>Your next<br>level starts<br><span>right here.</span></h1>
        <p>Discover great fitness equipment from people who love to move. Buy, sell, and get more out of every workout.</p>
        <div class="hero-actions">
          <a class="button button-dark" routerLink="/equipment">Explore the shop <span>↗</span></a>
          <a class="text-link" routerLink="/register">Join the community <span>→</span></a>
        </div>
        <div class="hero-proof">
          <div class="avatar-stack"><span>M</span><span>A</span><span>J</span><b>+</b></div>
          <div><strong>Move more, waste less.</strong><small>Quality gear deserves another round.</small></div>
        </div>
      </div>
      <div class="hero-visual">
        <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=90" alt="Sunlit modern fitness studio with strength equipment">
        <div class="hero-sticker"><span>GOOD GEAR</span><strong>GOOD<br>ENERGY</strong><i>✳</i></div>
        <div class="hero-caption"><span class="caption-dot"></span> YOUR COMMUNITY, IN MOTION</div>
      </div>
      <div class="hero-index">01 <span>/</span> 03</div>
    </section>

    <section class="home-categories section-wrap">
      <div class="section-heading">
        <div><span class="eyebrow">FIND YOUR FIT</span><h2>Make room for <em>progress.</em></h2></div>
        <a class="text-link" routerLink="/equipment">Shop everything <span>↗</span></a>
      </div>
      <div class="category-grid">
        <a class="category-card category-strength" routerLink="/equipment" [queryParams]="{ category: 'Strength' }">
          <span class="category-number">01 / POWER</span><strong>Strength</strong><span class="category-arrow">↗</span>
        </a>
        <a class="category-card category-cardio" routerLink="/equipment" [queryParams]="{ category: 'Cardio' }">
          <span class="category-number">02 / PACE</span><strong>Cardio</strong><span class="category-arrow">↗</span>
        </a>
        <a class="category-card category-weights" routerLink="/equipment" [queryParams]="{ category: 'Free Weights' }">
          <span class="category-number">03 / CONTROL</span><strong>Free weights</strong><span class="category-arrow">↗</span>
        </a>
        <a class="category-card category-recovery" routerLink="/equipment" [queryParams]="{ category: 'Recovery' }">
          <span class="category-number">04 / RESET</span><strong>Recovery</strong><span class="category-arrow">↗</span>
        </a>
        <a class="category-card category-apparel" routerLink="/equipment" [queryParams]="{ category: 'Apparel' }">
          <span class="category-number">05 / STYLE</span><strong>Apparel</strong><span class="category-arrow">↗</span>
        </a>
      </div>
    </section>

    <section class="home-note">
      <span class="note-symbol">✳</span>
      <p>Good equipment should get used.<br><em>Pass it on. Pick it up. Keep moving.</em></p>
      <a class="button button-light" routerLink="/equipment">Find your gear <span>↗</span></a>
    </section>
  `
})
export class HomeComponent {}
