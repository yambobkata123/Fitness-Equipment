import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, HostListener, OnInit, ViewChild, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EquipmentService } from '../core/equipment.service';
import { EquipmentCategory, EquipmentListResponse } from '../core/models';
import { getApiError } from '../core/api-error';

@Component({
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-intro catalog-intro">
      <div>
        <span class="eyebrow"><span class="eyebrow-line"></span> THE COMMUNITY SHOP</span>
        <h1>Find gear that<br><em>moves you.</em></h1>
      </div>
      <p>Pre-loved favorites and fresh finds, ready for their next workout. Every listing comes from a real member of the FitGear community.</p>
    </section>

    <section class="catalog-shell">
      <div class="catalog-toolbar">
        <div class="search-box" role="search">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 4.2 4.2"></path></svg>
          <input #searchInput [formControl]="search" type="search" placeholder="Search equipment, brands..." aria-label="Search equipment">
          @if (search.value) {
            <button class="search-clear" type="button" aria-label="Clear search" (click)="clearSearch()">×</button>
          } @else {
            <kbd><span>CTRL</span> K</kbd>
          }
        </div>
        <details #categoryMenu class="category-menu">
          <summary #categorySummary class="category-trigger" aria-label="Filter by category">
            <span class="category-trigger-copy"><small>CATEGORY</small><strong>{{ category.value || 'All categories' }}</strong></span>
            <span class="category-trigger-icon" aria-hidden="true">⌄</span>
          </summary>
          <div class="category-options" aria-label="Choose equipment category">
            <div class="category-options-heading"><span>SHOP BY</span><strong>Choose a category</strong></div>
            <button class="category-option" type="button" [class.selected]="!category.value" [attr.aria-pressed]="!category.value" (click)="selectCategory('', categoryMenu)">
              <span class="category-option-copy"><strong>All equipment</strong><small>Everything in the shop</small></span>
              @if (!category.value) { <span class="category-option-check" aria-hidden="true">✓</span> }
            </button>
            @for (item of categories; track item) {
              <button class="category-option" type="button" [class.selected]="category.value === item" [attr.aria-pressed]="category.value === item" (click)="selectCategory(item, categoryMenu)">
                <span class="category-option-copy"><strong>{{ item }}</strong><small>{{ categoryDescriptions[item] }}</small></span>
                @if (category.value === item) { <span class="category-option-check" aria-hidden="true">✓</span> }
              </button>
            }
          </div>
        </details>
      </div>

      <div class="catalog-meta"><span>COMMUNITY PICKS</span><span>01 — {{ items.length.toString().padStart(2, '0') }}</span></div>
      @if (error) {
        <div class="notice notice-error" role="alert">{{ error }} <button type="button" (click)="refresh()">Try again</button></div>
      }
      @if (loading) {
        <div class="empty-state"><span class="loader"></span><p>Finding your next favorite...</p></div>
      } @else if (items.length) {
        <div class="equipment-grid">
          @for (item of items; track item._id; let index = $index) {
            <article class="equipment-card">
              <a class="equipment-image" [routerLink]="['/equipment', item._id]">
                <img [src]="item.imageUrl" [alt]="item.name" [loading]="index > 2 ? 'lazy' : 'eager'">
                <span class="condition-tag">{{ item.condition }}</span>
                @if (item.discountPrice !== undefined && item.discountPrice !== null) { <span class="discount-tag">SALE</span> }
                <span class="image-arrow">↗</span>
              </a>
              <div class="equipment-info">
                <div class="equipment-topline"><span>{{ item.category }}</span><span>{{ item.location }}</span></div>
                <a class="equipment-name" [routerLink]="['/equipment', item._id]">{{ item.name }}</a>
                <div class="equipment-bottom">
                  <span>{{ item.brand }}</span>
                  <span class="equipment-price-stack">
                    @if (item.discountPrice !== undefined && item.discountPrice !== null) { <del>{{ item.price | currency:'EUR':'symbol':'1.2-2' }}</del> }
                    <strong [class.discounted-price]="item.discountPrice !== undefined && item.discountPrice !== null">{{ (item.discountPrice ?? item.price) | currency:'EUR':'symbol':'1.2-2' }}</strong>
                  </span>
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <div class="empty-state empty-catalog">
          <span class="empty-icon">⌕</span><h2>No gear found. Yet.</h2>
          <p>Try a different search or category. Your next favorite might be just around the corner.</p>
          <button class="button button-dark" type="button" (click)="clearFilters()">Clear filters</button>
        </div>
      }
    </section>
  `
})
export class EquipmentListComponent implements OnInit {
  readonly categories: EquipmentCategory[] = ['Cardio', 'Strength', 'Free Weights', 'Accessories', 'Recovery', 'Apparel'];
  readonly categoryDescriptions: Record<EquipmentCategory, string> = {
    Cardio: 'Treadmills, bikes & more',
    Strength: 'Machines & training gear',
    'Free Weights': 'Dumbbells, plates & bars',
    Accessories: 'The finishing touches',
    Recovery: 'Rest, reset & recharge',
    Apparel: 'Leggings, tops & training gear'
  };
  readonly search = new FormControl('', { nonNullable: true });
  readonly category = new FormControl('', { nonNullable: true });
  items: EquipmentListResponse['items'] = [];
  loading = true;
  error = '';

  private readonly equipmentService = inject(EquipmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;
  @ViewChild('categoryMenu') private categoryMenu?: ElementRef<HTMLDetailsElement>;

  ngOnInit(): void {
    const selectedCategory = this.route.snapshot.queryParamMap.get('category') ?? '';
    if (this.categories.some((item) => item === selectedCategory)) {
      this.category.setValue(selectedCategory);
    }

    combineLatest([
      this.search.valueChanges.pipe(startWith(this.search.value), debounceTime(250)),
      this.category.valueChanges.pipe(startWith(this.category.value))
    ]).pipe(
      map(([search, category]) => ({ search: search.trim(), category })),
      distinctUntilChanged((previous, current) =>
        previous.search === current.search && previous.category === current.category
      ),
      switchMap(({ search, category }) => {
        this.loading = true;
        this.error = '';
        return this.equipmentService.list(search, category).pipe(
          catchError((error: unknown) => {
            this.error = getApiError(error, 'Could not load equipment listings.');
            return of({ items: [] });
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((response) => {
      this.items = response.items;
      this.loading = false;
    });
  }

  refresh(): void {
    this.loading = true;
    this.error = '';
    this.equipmentService.list(this.search.value, this.category.value).pipe(
      catchError((error: unknown) => {
        this.error = getApiError(error, 'Could not load equipment listings.');
        return of({ items: [] });
      })
    ).subscribe((response) => {
      this.items = response.items;
      this.loading = false;
    });
  }

  clearFilters(): void {
    this.search.setValue('');
    this.category.setValue('');
  }

  clearSearch(): void {
    this.search.setValue('');
    this.searchInput?.nativeElement.focus();
  }

  selectCategory(value: string, menu: HTMLDetailsElement): void {
    this.category.setValue(value);
    menu.open = false;
    menu.querySelector('summary')?.focus();
  }

  @HostListener('document:click', ['$event'])
  closeCategoryMenuOnOutsideClick(event: MouseEvent): void {
    const menu = this.categoryMenu?.nativeElement;
    if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
      menu.open = false;
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardShortcuts(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
    }

    if (event.key === 'Escape' && this.categoryMenu?.nativeElement.open) {
      this.categoryMenu.nativeElement.open = false;
      this.categoryMenu.nativeElement.querySelector('summary')?.focus();
    }
  }
}
