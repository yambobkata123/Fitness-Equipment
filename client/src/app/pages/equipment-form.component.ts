import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EquipmentCategory, EquipmentCondition } from '../core/models';
import { AuthService } from '../core/auth.service';
import { EquipmentService } from '../core/equipment.service';
import { getApiError } from '../core/api-error';

interface EquipmentFormControls {
  name: FormControl<string>;
  description: FormControl<string>;
  brand: FormControl<string>;
  category: FormControl<EquipmentCategory>;
  condition: FormControl<EquipmentCondition>;
  price: FormControl<number>;
  discountPrice: FormControl<number | null>;
  imageUrl: FormControl<string>;
  location: FormControl<string>;
}

function discountPriceValidator(control: AbstractControl): ValidationErrors | null {
  const price = control.get('price')?.value;
  const discountPrice = control.get('discountPrice')?.value;
  if (discountPrice === null || discountPrice === undefined || discountPrice === '') return null;
  if (typeof price !== 'number' || typeof discountPrice !== 'number') return null;
  return discountPrice < price ? null : { discountPriceNotLower: true };
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="form-page">
      <div class="form-intro"><a class="back-link" routerLink="/dashboard">← Back to my listings</a><span class="eyebrow"><span class="eyebrow-line"></span> PASS IT ON</span><h1>{{ isEdit ? 'Give your listing' : 'Make room for' }}<br><em>{{ isEdit ? 'a little polish.' : 'a new favorite.' }}</em></h1><p>Clear details help the right gear find the right person.</p></div>
      <div class="listing-form-wrap">
        @if (error) { <div class="notice notice-error" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-section-label"><span>01</span><div><strong>THE ESSENTIALS</strong><small>Tell us what makes this gear great.</small></div></div>
          <div class="form-grid">
            <label class="form-field form-field-wide"><span>Listing title</span><input class="form-input" formControlName="name" placeholder="e.g. Adjustable dumbbell set"><small class="field-error" [hidden]="!invalid('name')">Use 3–100 characters.</small></label>
            <label class="form-field"><span>Brand</span><input class="form-input" formControlName="brand" placeholder="Brand name"><small class="field-error" [hidden]="!invalid('brand')">Brand is required.</small></label>
            <label class="form-field"><span>Category</span><select class="form-input" formControlName="category">@for (option of categories; track option) { <option [value]="option">{{ option }}</option> }</select></label>
            <label class="form-field"><span>Condition</span><select class="form-input" formControlName="condition">@for (option of conditions; track option) { <option [value]="option">{{ option }}</option> }</select></label>
            <label class="form-field"><span>Price (€)</span><input class="form-input" formControlName="price" type="number" min="0.01" step="0.01" placeholder="0.00"><small class="field-error" [hidden]="!invalid('price')">Enter a price greater than zero.</small></label>
            <label class="form-field"><span>Discount price (€) · optional</span><input class="form-input" formControlName="discountPrice" type="number" min="0.01" max="1000000" step="0.01" placeholder="Leave blank for no discount"><small class="field-hint">Must be less than the regular price.</small><small class="field-error" [hidden]="!invalid('discountPrice')">Enter a valid discount price.</small><small class="field-error" [hidden]="!discountPriceNotLower">Discount price must be lower than the regular price.</small></label>
            <label class="form-field form-field-wide"><span>Description</span><textarea class="form-input" formControlName="description" rows="5" placeholder="Share the details a future owner would want to know..."></textarea><small class="field-hint">20–2,000 characters</small><small class="field-error" [hidden]="!invalid('description')">Description must be at least 20 characters.</small></label>
          </div>
          <div class="form-section-label form-section-second"><span>02</span><div><strong>THE HAND-OFF</strong><small>Help your new owner picture the pickup.</small></div></div>
          <div class="form-grid">
            <label class="form-field form-field-wide"><span>Image URL</span><input class="form-input" formControlName="imageUrl" type="url" placeholder="https://..."><small class="field-error" [hidden]="!invalid('imageUrl')">Enter a valid http or https image URL.</small></label>
            <label class="form-field form-field-wide"><span>Pickup location</span><input class="form-input" formControlName="location" placeholder="City or neighborhood"><small class="field-error" [hidden]="!invalid('location')">Location is required.</small></label>
          </div>
          <div class="form-submit-row"><p>Your listing will be visible to the FitGear community.</p><button class="button button-dark" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : (isEdit ? 'Save changes' : 'Publish listing') }} <span>↗</span></button></div>
        </form>
      </div>
    </section>
  `
})
export class EquipmentFormComponent implements OnInit {
  readonly categories: EquipmentCategory[] = ['Cardio', 'Strength', 'Free Weights', 'Accessories', 'Recovery', 'Apparel'];
  readonly conditions: EquipmentCondition[] = ['New', 'Like new', 'Good', 'Fair'];
  readonly form: FormGroup<EquipmentFormControls>;
  isEdit = false;
  saving = false;
  error = '';
  private itemId = '';

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(EquipmentService);
  private readonly auth = inject(AuthService);

  constructor() {
    this.form = this.fb.nonNullable.group<EquipmentFormControls>({
      name: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]),
      description: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]),
      brand: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(60)]),
      category: this.fb.nonNullable.control<EquipmentCategory>('Strength', Validators.required),
      condition: this.fb.nonNullable.control<EquipmentCondition>('Good', Validators.required),
      price: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0.01), Validators.max(1000000)]),
      discountPrice: this.fb.control<number | null>(null, [Validators.min(0.01), Validators.max(1000000)]),
      imageUrl: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]),
      location: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)])
    }, { validators: discountPriceValidator });
  }

  ngOnInit(): void {
    this.itemId = this.route.snapshot.paramMap.get('id') ?? '';
    this.isEdit = Boolean(this.itemId);
    if (!this.isEdit) return;

    this.service.getById(this.itemId).subscribe({
      next: ({ item }) => {
        if (item.owner._id !== this.auth.currentUser?._id) {
          void this.router.navigate(['/dashboard']);
          return;
        }
        this.form.patchValue(this.service.toInput(item));
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Could not load this listing.');
      }
    });
  }

  invalid(control: keyof EquipmentFormControls): boolean {
    const field = this.form.controls[control];
    return field.invalid && (field.dirty || field.touched);
  }

  get discountPriceNotLower(): boolean {
    const touched = this.form.controls.discountPrice.touched || this.form.controls.price.touched;
    return touched && Boolean(this.form.errors?.['discountPriceNotLower']);
  }

  submit(): void {
    this.error = '';
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving = true;
    const request = this.isEdit
      ? this.service.update(this.itemId, this.form.getRawValue())
      : this.service.create(this.form.getRawValue());
    request.subscribe({
      next: ({ item }) => {
        this.saving = false;
        void this.router.navigate(['/equipment', item._id]);
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Could not save your listing.');
        this.saving = false;
      }
    });
  }
}
