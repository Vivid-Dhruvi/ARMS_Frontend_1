import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AuthenticationService } from '../services/authentication/authentication.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NzIconModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    FormsModule,
    CommonModule,
    NzBreadCrumbModule,
    RouterModule,
  ],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm: FormGroup;
  isSubmitting: boolean = false;
  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;
  token: string | null = null;
  email: string | null = null;

  constructor(
    private fb: FormBuilder,
    private message: NzMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthenticationService
  ) {
    this.resetPasswordForm = this.fb.group({
      password: [null, [Validators.required, Validators.minLength(8)]],
      confirmPassword: [null, [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      this.email = params['email'];

      if (!this.token || !this.email) {
        this.message.error('Pautan reset kata laluan tidak sah atau telah tamat tempoh.');
        this.router.navigate(['/forgot-password']);
      }
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      return null;
    }
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    if (!this.token || !this.email) {
      this.message.error('Pautan reset kata laluan tidak sah.');
      return;
    }

    this.isSubmitting = true;
    const password = this.resetPasswordForm.get('password')?.value;

    this.authService.resetPassword(this.token, this.email, password, password).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.message.success('Kata laluan anda telah berjaya dikemaskini.');
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.isSubmitting = false;
        if (error.status === 422 && error.error.errors) {
          // Handle validation errors
          const errors = error.error.errors;
          if (errors.token) {
            this.message.error('Token reset kata laluan tidak sah atau telah tamat tempoh.');
          } else if (errors.email) {
            this.message.error('Emel tidak sah.');
          } else if (errors.password) {
            this.message.error('Kata laluan mesti sekurang-kurangnya 8 aksara.');
          } else {
            this.message.error('Ralat pengesahan. Sila semak maklumat anda.');
          }
        } else {
          this.message.error('Ralat semasa menetapkan kata laluan baharu. Sila cuba lagi.');
        }
        console.error('Reset password error:', error);
      }
    });
  }
}
