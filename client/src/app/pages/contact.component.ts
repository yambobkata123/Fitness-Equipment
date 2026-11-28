import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="contact-page">
      <div class="contact-intro">
        <span class="eyebrow"><span class="eyebrow-line"></span> HERE TO HELP</span>
        <h1>Let’s talk<br><em>gear.</em></h1>
        <p>Questions about a listing, buying or selling? Send us a note and we’ll get back to you.</p>
        <div class="contact-email-card">
          <span>EMAIL US DIRECTLY</span>
          <a [href]="'mailto:' + contactEmail">{{ contactEmail }}</a>
          <small>We’re happy to help you find your next favorite.</small>
        </div>
      </div>

      <div class="contact-form-card">
        <div class="contact-form-heading">
          <span>YOUR NOTE TO US</span>
          <h2>What’s on your mind?</h2>
        </div>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="contact-form-grid">
            <label class="form-field">
              <span>Your name</span>
              <input class="form-input" formControlName="name" autocomplete="name" placeholder="How should we call you?">
              @if (form.controls.name.touched && form.controls.name.invalid) { <small class="field-error">Enter at least 2 characters.</small> }
            </label>
            <label class="form-field">
              <span>Email address</span>
              <input class="form-input" formControlName="email" type="email" autocomplete="email" placeholder="you@example.com">
              @if (form.controls.email.touched && form.controls.email.invalid) { <small class="field-error">Enter a valid email address.</small> }
            </label>
            <label class="form-field contact-field-wide">
              <span>Subject</span>
              <input class="form-input" formControlName="subject" placeholder="What can we help with?">
              @if (form.controls.subject.touched && form.controls.subject.invalid) { <small class="field-error">Please add a subject.</small> }
            </label>
            <label class="form-field contact-field-wide">
              <span>Message</span>
              <textarea class="form-input" formControlName="message" rows="5" placeholder="Tell us a little more..."></textarea>
              @if (form.controls.message.touched && form.controls.message.invalid) { <small class="field-error">Write at least 10 characters.</small> }
            </label>
          </div>
          <div class="contact-submit-row">
            <p>This opens your email app to send the message.</p>
            <button class="button button-dark" type="submit">Open email app <span>↗</span></button>
          </div>
        </form>
      </div>
    </section>
  `
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  readonly contactEmail = 'yambobiyam@gmail.com';
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    subject: ['', [Validators.required, Validators.maxLength(120)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]]
  });

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { name, email, subject, message } = this.form.getRawValue();
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:${this.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
