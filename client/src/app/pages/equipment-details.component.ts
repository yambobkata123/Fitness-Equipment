import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EquipmentService } from '../core/equipment.service';
import { Equipment } from '../core/models';
import { getApiError } from '../core/api-error';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    @if (loading) {
      <div class="empty-state detail-loading"><span class="loader"></span><p>Loading equipment details...</p></div>
    } @else if (error) {
      <section class="empty-state detail-loading"><span class="empty-icon">!</span><h2>We couldn't find that listing.</h2><p>{{ error }}</p><a class="button button-dark" routerLink="/equipment">Back to shop</a></section>
    } @else if (item) {
      <section class="detail-layout">
        <div class="detail-photo"><img [src]="item.imageUrl" [alt]="item.name"></div>
        <div class="detail-copy">
          <a class="back-link" routerLink="/equipment">← Back to shop</a>
          <div class="detail-labels"><span>{{ item.category }}</span><span>{{ item.condition }} condition</span></div>
          <h1>{{ item.name }}</h1>
          <div class="detail-pricing">
            <strong class="detail-price">{{ (item.discountPrice ?? item.price) | currency:'EUR':'symbol':'1.2-2' }}</strong>
            @if (item.discountPrice !== undefined && item.discountPrice !== null) {
              <del class="detail-original-price">{{ item.price | currency:'EUR':'symbol':'1.2-2' }}</del>
              <span class="detail-sale-pill">ON SALE</span>
            }
          </div>
          <p class="detail-description">{{ item.description }}</p>
          <div class="detail-facts">
            <div><span>BRAND</span><strong>{{ item.brand }}</strong></div>
            <div><span>LOCATION</span><strong>{{ item.location }}</strong></div>
            <div><span>LISTED BY</span><strong>{{ item.owner.name }}</strong></div>
            <div><span>ADDED</span><strong>{{ item.createdAt | date:'mediumDate' }}</strong></div>
          </div>
          <a class="button button-dark detail-contact" routerLink="/register">Make it yours <span>↗</span></a>
          <p class="detail-hint">Create an account to get started with this listing.</p>
        </div>
      </section>
      <section class="detail-bottom"><span>GOOD GEAR DESERVES ANOTHER ROUND.</span><a class="text-link" routerLink="/equipment">Discover more <span>↗</span></a></section>
    }
  `
})
export class EquipmentDetailsComponent implements OnInit {
  item: Equipment | null = null;
  loading = true;
  error = '';
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(EquipmentService);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading = false;
      this.error = 'The listing address is incomplete.';
      return;
    }

    this.service.getById(id).subscribe({
      next: ({ item }) => {
        this.item = item;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Please try again later.');
        this.loading = false;
      }
    });
  }
}
