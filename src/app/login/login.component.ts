import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import {
  FormsModule,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { debounceTime, distinctUntilChanged, filter, Subscription } from 'rxjs';

// NgZorro Modules
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzSpaceModule } from 'ng-zorro-antd/space';

// Services
import { AuthenticationService } from '../services/authentication/authentication.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    NzButtonModule,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
    NzIconModule,
    NzTypographyModule,
    NzAlertModule,
    NzSpaceModule,
  ],
})
export class LoginComponent implements OnInit, OnDestroy {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthenticationService);
  private router = inject(Router);
  private emailSub?: Subscription;

  loginForm = this.fb.group({
    id: this.fb.control('', [Validators.required]),
    password: this.fb.control('', [Validators.required]),
    remember: this.fb.control(false),
  });

  forgotPasswordForm = this.fb.group({
    email: this.fb.control('', [Validators.required, Validators.email]),
  });

  emailStatus: boolean = false;
  emailStatusMessage: string | null = 'Hantar';
  passwordVisible = false;
  forgotPassword = false;
  unverified = false;
emailSuccessMessage: string = '';
isMailSent: boolean = false;
  constructor(private message: NzMessageService) {
    
  }
  ngOnInit(): void {
    //this.listenToEmailCheck();
  }

  ngOnDestroy(): void {
    this.emailSub?.unsubscribe();
  }

  // Toggle forgot password section
  toggleForgotPassword(): void {
    this.forgotPassword = !this.forgotPassword;
  }

  // Login form submission
  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { id, password } = this.loginForm.value;

    this.authService.loginUser({ id: id!, password: password! }).subscribe({
      next: (res) => {
        // Token is already stored by the service
        // Redirect to dashboard or home
        if(res?.success){
          this.message.success(res?.message || 'Log Masuk Berjaya');
        }
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // Handle login error (show message, etc.)
       this.message.error(err?.error?.message || 'Log Masuk Gagal')
        console.error('Login failed', err.error.error_type);
      },
    });
  }

  submitForgotPassword(): void {    
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched(); // 👈 force errors to show
      this.forgotPasswordForm?.markAsDirty();
      this.forgotPasswordForm.updateValueAndValidity();
      return;
    }
    const email = this.forgotPasswordForm.value.email || '';
    let emailControl = this.forgotPasswordForm.get('email');

    this.authService.forgotPassword(email).subscribe({
      next: (res: any) => {
        
        if(res?.success){
          this.message.success(res?.message);
          this.isMailSent = true;
           this.emailSuccessMessage = res.message;
        }else{
           this.emailSuccessMessage = '';
            this.isMailSent = false;
        }
                if (emailControl) {
          const errors = { ...emailControl.errors };
          delete errors['serverError'];
          delete errors['notRegistered'];
          emailControl.setErrors(Object.keys(errors).length ? errors : null);
        }
      },
      error: (err) => {
         this.emailSuccessMessage = '';
          this.isMailSent = false;
              if (emailControl) {
    const serverMessage = err?.error?.message || 'Ralat semasa menyemak emel.';
    emailControl.setErrors({ ...emailControl.errors, serverError: serverMessage });
    emailControl.markAsTouched(); // ensure error shows
  }
      },
    });

  }

  private listenToEmailCheck(): void {
    this.emailSub = this.forgotPasswordForm
      .get('email')!
      .valueChanges.pipe(
        // debounceTime(500),
        distinctUntilChanged(),
        filter(() => this.forgotPasswordForm.get('email')!.valid)
      )
      .subscribe((email) => this.checkIfEmailRegistered(email));
  }

  private checkIfEmailRegistered(email: string): void {
    this.emailStatusMessage = 'Memeriksa emel...';
    //this.emailStatus = false;
    let emailControl = this.forgotPasswordForm.get('email');
    if (emailControl) {
      emailControl.setErrors({ ...emailControl.errors, notRegistered: true });
    }

    this.authService.checkEmailRegistered(email).subscribe({
      next: (res) => {
        
        this.emailStatus = res.exists;

        if (emailControl) {
          if (!res.exists) {
            // Set custom error if email not found
            emailControl.setErrors({
              ...emailControl.errors,
              notRegistered: true,
            });
            this.emailStatusMessage = 'Emel tidak wujud';
          } else {
            // Remove custom error if email is valid
            const currentErrors = { ...emailControl.errors };
            delete currentErrors['notRegistered'];

            if (Object.keys(currentErrors).length === 0) {
              emailControl.setErrors(null);
            } else {
              emailControl.setErrors(currentErrors);
            }

            this.emailStatusMessage = 'Emel telah berdaftar ✅';
          }
        }
      },
      error: () => {
        this.emailStatusMessage = 'Ralat semasa menyemak emel.';
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return fieldName === 'id'
          ? 'Sila masukkan emel!'
          : 'Sila masukkan kata laluan!';
      }
    }
    return '';
  }

  isForgotPasswordFieldInvalid(fieldName: string): boolean {
    const field = this.forgotPasswordForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getForgotPasswordFieldError(fieldName: string): string {
    const field = this.forgotPasswordForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return 'Sila masukkan emel!';
      }
      if (field.errors['email']) {
        return 'Format emel tidak sah!';
      }
      if (field.errors['notRegistered']) {
        return 'Emel tidak berdaftar dalam sistem!';
      }
          if (field.errors['serverError']) return field.errors['serverError']; // server error
    }
    return '';
  }
  
}
