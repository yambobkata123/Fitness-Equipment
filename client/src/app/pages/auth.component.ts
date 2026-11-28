import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { getApiError } from '../core/api-error';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-layout">
      <div class="auth-art">
        <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85" alt="">
        <div class="auth-art-copy"><span>MAKE YOUR<br>MOVE.</span><small>GOOD GEAR. GOOD PEOPLE. GOOD ENERGY.</small></div>
      </div>
      <div class="auth-panel">
        <span class="eyebrow"><span class="eyebrow-line"></span> {{ isRegister ? 'JOIN THE MOVEMENT' : 'WELCOME BACK' }}</span>
        <h1>{{ isRegister ? 'Find your people.' : 'Good to see you.' }}</h1>
        <p class="auth-intro">{{ isRegister ? 'Create an account to find, share, and pass on great gear.' : 'Log in to pick up where your next workout begins.' }}</p>
        @if (error) { <div class="notice notice-error" role="alert">{{ error }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (isRegister) {
            <label class="field-label" for="name">Your name</label>
            <input id="name" class="form-input" formControlName="name" autocomplete="name" placeholder="How should we call you?">
            @if (form.controls.name.touched && form.controls.name.invalid) { <small class="field-error">Please enter at least 2 characters.</small> }
          }
          <label class="field-label" for="email">Email address</label>
          <input id="email" class="form-input" formControlName="email" type="email" autocomplete="email" placeholder="you@example.com">
          @if (form.controls.email.touched && form.controls.email.invalid) { <small class="field-error">Enter a valid email address.</small> }
          <label class="field-label" for="password">Password</label>
          <input id="password" class="form-input" formControlName="password" type="password" [autocomplete]="isRegister ? 'new-password' : 'current-password'" placeholder="At least 8 characters">
          @if (form.controls.password.touched && form.controls.password.invalid) { <small class="field-error">Password must be at least 8 characters.</small> }
          <button class="button button-dark auth-submit" type="submit" [disabled]="loading">
            {{ loading ? 'One moment...' : (isRegister ? 'Create my account' : 'Log in') }} <span>↗</span>
          </button>
        </form>
        <p class="auth-switch">
          {{ isRegister ? 'Already part of the crew?' : 'New around here?' }}
          <a [routerLink]="isRegister ? '/login' : '/register'">{{ isRegister ? 'Log in' : 'Create an account' }}</a>
        </p>
        <p class="auth-terms">By continuing, you agree to keep FitGear a friendly place to move.</p>
      </div>
    </section>
  `
})
export class AuthComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.minLength(2), Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]]
  });
  isRegister = false;
  loading = false;
  error = '';

  ngOnInit(): void {
    this.isRegister = this.route.snapshot.data['mode'] === 'register';
    if (this.isRegister) {
      this.form.controls.name.setValidators([
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(60)
      ]);
      this.form.controls.name.updateValueAndValidity();
    }
  }

  submit(): void {
    this.error = '';
    this.form.markAllAsTouched();
    const { name, email, password } = this.form.getRawValue();
    if (this.form.invalid || (this.isRegister && name.trim().length < 2)) {
      return;
    }

    this.loading = true;
    const request = this.isRegister
      ? this.auth.register(name.trim(), email.trim(), password)
      : this.auth.login(email.trim(), password);

    request.subscribe({
      next: () => {
        this.loading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl?.startsWith('/') ? returnUrl : '/dashboard');
      },
      error: (error: unknown) => {
        this.error = getApiError(error, 'Could not complete your request. Please try again.');
        this.loading = false;
      }
    });
  }
}
