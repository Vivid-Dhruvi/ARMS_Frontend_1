import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormGroup, Validators, FormBuilder, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { UsersApiService } from '../services/usersApi/users-api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
      ReactiveFormsModule,
      NzIconModule,
      NzButtonModule,
      NzCheckboxModule,
      NzFormModule,
      NzInputModule,
      NzRadioModule,
      FormsModule,
      CommonModule,
      NzBreadCrumbModule,
      RouterModule,
    ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {

  newPassword: FormGroup; 
  token: string | null = null;
  email: string | null = null;
  constructor(
    private fb: FormBuilder,
    private message: NzMessageService, // Add this for user feedback
    private router: Router, // Add this for navigation
    private route : ActivatedRoute,
    private  userService : UsersApiService
  ) {
    this.newPassword = this.fb.group({
      newPassword: [null, [Validators.required, this.strongPasswordValidator()]],
      confirmPassword: [null, [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

    ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.token = params.get('token');
      this.email = params.get('email');
      console.log('Token:', this.token);
      console.log('Email:', this.email);
    });
  }

  onSubmit() {
    if (this.newPassword.valid) {
      // Here you would typically call your API service
      // this.usersApiService.resetPassword(this.newPassword.value.newPassword).subscribe(...)
        this.userService.forgetPassword(`token=${this.token}&email=${this.email}&password=${this.newPassword.value['newPassword']}&password_confirmation=${this.newPassword.value['confirmPassword']}`).subscribe({
        next:(res)=>{
          this.message.success('Kata laluan berjaya dikemaskini!');
        },error: (err)=>{
          this.message.error(err.error.message);
        }
       })
      
      // Redirect to login page after successful password reset
      // this.router.navigate(['/login']);

    } else {
      this.message.error('Sila pastikan semua maklumat diisi dengan betul.');
      this.markFormGroupTouched();
    }
  }

  // Mark all fields as touched to show validation errors
  private markFormGroupTouched(): void {
    Object.keys(this.newPassword.controls).forEach(key => {
      const control = this.newPassword.get(key);
      if (control) {
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });
  }

  strongPasswordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;

      if (!value) {
        return null;
      }

      // At least 12 characters, one uppercase, one lowercase, one number, one special character
      const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{12,}$/;

      const valid = strongPasswordRegex.test(value);
      return valid ? null : { strongPassword: true };
    };
  }

  // Form-level validator for password matching
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const formGroup = control as FormGroup;
    const password = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      // Set error on confirmPassword field specifically
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      // Clear error if passwords match
      const confirmControl = formGroup.get('confirmPassword');
      if (confirmControl?.hasError('passwordMismatch')) {
        confirmControl.setErrors(null);
      }
    }

    return null;
  }

  // Helper method to get error message for confirm password field
  getConfirmPasswordErrorMessage(): string {
    const control = this.newPassword.get('confirmPassword');
    if (control?.hasError('required')) {
      return 'Sila sahkan kata laluan';
    }
    if (control?.hasError('passwordMismatch')) {
      return 'Kata laluan tidak sama!';
    }
    return '';
  }
}
