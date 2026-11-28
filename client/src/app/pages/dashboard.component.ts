import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { EquipmentService } from '../core/equipment.service';
import { Equipment } from '../core/models';
import { getApiError } from '../core/api-error';

@Component({
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <section class="dashboard-head">
      <div><span class="eyebrow"><span class="eyebrow-line"></span> YOUR FITGEAR SPACE</span><h1>Your gear,<br><em>your next move.</em></h1></div>
      <a class="button button-dark" routerLink="/equipment/new">＋ Create a listing</a>
    </section>
    <section class="dashboard-content">
      <div class="dashboard-welcome"><div><span class="dashboard-avatar">{{ firstInitial }}</span><div><span class="eyebrow">WELCOME BACK</span><h2>{{ displayName }}</h2></div></div><p>Keep your listings fresh and make space for your next favorite.</p></div>
      <div class="dashboard-list-head"><div><h2>My listings <span>{{ items.length.toString().padStart(2, '0') }}</span></h2><p>Equipment you have shared with the community.</p></div></div>
      @if (error) { <div class="notice notice-error" role="alert">{{ error }} <button type="button" (click)="load()">Try again</button></div> }
      @if (loading) {
        <div class="empty-state"><span class="loader"></span><p>Loading your listings...</p></div>
      } @else if (items.length) {
        <div class="dashboard-list">
          @for (item of items; track item._id) {
            <article class="dashboard-item">
              <img [src]="item.imageUrl" [alt]="item.name">
              <div class="dashboard-item-copy"><span>{{ item.category }} · {{ item.condition }}</span><a [routerLink]="['/equipment', item._id]">{{ item.name }}</a><small>{{ item.location }} · {{ item.brand }}</small></div>
              <span class="dashboard-price-stack">
                <strong class="dashboard-price">{{ (item.discountPrice ?? item.price) | currency:'EUR':'symbol':'1.2-2' }}</strong>
                @if (item.discountPrice !== undefined && item.discountPrice !== null) { <del>{{ item.price | currency:'EUR':'symbol':'1.2-2' }}</del> }
              </span>
              <div class="dashboard-actions"><a [routerLink]="['/equipment', item._id, 'edit']">Edit</a><button type="button" (click)="remove(item)">Remove</button></div>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state dashboard-empty"><span class="empty-icon">✳</span><h2>Your first listing starts here.</h2><p>Got equipment you no longer use? Give it a new home and help someone else get moving.</p><a class="button button-dark" routerLink="/equipment/new">List your first item <span>↗</span></a></div>
      }
    </section>
  `
})
export class DashboardComponent implements OnInit {
  items: Equipment[] = [];
  loading = true;
  error = '';
  private readonly auth = inject(AuthService);
  private readonly service = inject(EquipmentService);

  get displayName(): string {
    return this.cachedName || 'Member';
  }

  private cachedName = '';

  get firstInitial(): string {
    return this.cachedName.charAt(0).toUpperCase() || 'F';
  }

  ngOnInit(): void {
    this.auth.currentUser$.subscribe((user) => {
      this.cachedName = user?.name ?? '';
    });
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.service.myListings().subscribe({
      next: ({ items }) => {
        this.items = items;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Could not load your listings.');
        this.loading = false;
      }
    });
  }

  remove(item: Equipment): void {
    if (!window.confirm(`Remove "${item.name}" from the shop?`)) {
      return;
    }
    this.service.delete(item._id).subscribe({
      next: () => {
        this.items = this.items.filter((listing) => listing._id !== item._id);
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Could not remove this listing.');
      }
    });
  }
}
