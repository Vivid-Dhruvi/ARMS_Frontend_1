import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { Router, RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication/authentication.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NzIconModule,
    NzButtonModule,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
    RouterLink
  ],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent {
private authenticationApi = inject(AuthenticationService);
private router = inject(Router);
private fb = inject(NonNullableFormBuilder);
  constructor (private message: NzMessageService){}
  validateForm = this.fb.group({
    id: this.fb.control('', [Validators.required]),
    password: this.fb.control('', [Validators.required]),
    remember: this.fb.control(true)
  });

  submitForm(): void {
    if (this.validateForm.invalid) {
      this.validateForm.markAllAsTouched();
      return;
    }

    const { id, password } = this.validateForm.value;
    this.authenticationApi.loginUser({ id: id!, password: password! }).subscribe({
      next: (res) => {
        // Token is already stored by the service
        // Redirect to dashboard or home
         this.message.success(
            'Log masuk berjaya'
          );  
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // Handle login error (show message, etc.)
        this.message.error(err.error.message)
      }
    });
  }

  scrollToSection(section: string) {
    if (section === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.validateForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        const fieldLabels: { [key: string]: string } = {          
          id: 'Emel',
          password :'kata laluan'          
        };
        return `Sila isi ${fieldLabels[fieldName]}!`;
      }
      if (field.errors['email']) {
        return 'Format emel tidak sah!';
      }
    }
    return '';
  }

   isFieldInvalid(fieldName: string): boolean {
    const field = this.validateForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
