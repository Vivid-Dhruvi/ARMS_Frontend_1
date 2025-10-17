import { UsersApiService } from './../../services/usersApi/users-api.service';
import { Component, EventEmitter, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule, NzUploadFile } from 'ng-zorro-antd/upload';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';

import { TermsAndConditionsComponent } from '../terms-and-conditions/terms-and-conditions.component';
import { NzUploadXHRArgs } from 'ng-zorro-antd/upload';
import { Subscription, of } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-individual',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzButtonModule,
    NzUploadModule,
    NzIconModule,
    NzCheckboxModule,
    CommonModule
  ],
  providers: [NzModalService, NzMessageService],
  templateUrl: './individual.component.html',
  styleUrl: './individual.component.scss'
})
export class IndividualComponent {
  agencyForm: FormGroup;
  @Output() submitted = new EventEmitter<any>();

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private message: NzMessageService,
    private router: Router,
    private usersService: UsersApiService
  ) {
    this.agencyForm = this.fb.group({
      type: ['user', Validators.required],
      email: [null, [Validators.required, Validators.email]],
      phone_no: [null, Validators.required],
      full_name: [null, Validators.required],
      ic_no: [null,   [
    Validators.required,
    Validators.minLength(12),
    Validators.maxLength(12),
    Validators.pattern(/^[0-9\-]{12,14}$/) // only numbers
  ] ],
      identity_document: [[], Validators.required],
      terms_and_conditions: [false, Validators.requiredTrue] // Use requiredTrue for checkboxes
    });
  }

  // Dummy upload handler: always succeeds, stores file list
  dummyRequest = (item: NzUploadXHRArgs): Subscription => {
    // Simulate a successful upload
    setTimeout(() => {
      item.onSuccess?.({}, item.file, undefined);
    }, 0);
    // Return a dummy subscription
    return new Subscription();
  };

  handleChange(info: any, controlName: string): void {
    const { fileList } = info;
    this.agencyForm.get(controlName)?.setValue(fileList);
    this.agencyForm.get(controlName)?.markAsDirty();
    this.agencyForm.get(controlName)?.updateValueAndValidity();
  }

  showTerms(): void {
    this.modal.create({
      nzContent: TermsAndConditionsComponent,
      nzOkText: "Saya Faham dan Bersetuju",
      nzCancelText: "Batalkan",
      nzWidth: 985,
      nzOnCancel: () => {
        this.agencyForm.get('terms_and_conditions')?.setValue(false);
      },
      nzOnOk: () => {
        this.agencyForm.get('terms_and_conditions')?.setValue(true);
      },
    });
  }

  private prepareFormData(): FormData | any {
    const formData = new FormData();
    const formValue = { ...this.agencyForm.value };

    // Handle file upload - get the actual file from the first item
    const icFileArray = this.agencyForm.get('identity_document')?.value as NzUploadFile[];
    if (icFileArray && Array.isArray(icFileArray) && icFileArray.length > 0) {
      const firstFile = icFileArray[0];
      if (firstFile.originFileObj) {
        // If using FormData (for multipart/form-data)
        formData.append('identity_document', firstFile.originFileObj);

        // Remove file array from form value and add other fields to FormData
        delete formValue.identity_document;
        Object.keys(formValue).forEach(key => {
          if (formValue[key] !== null && formValue[key] !== undefined) {
            formData.append(key, formValue[key].toString());
          }
        });

        return formData;
      } else {
        // If your API expects just the file object reference
        formValue.identity_document = firstFile;
      }
    } else {
      // No file uploaded
      formValue.identity_document = null;
    }

    // Return regular object if not using FormData
    return formValue;
  }

  onSubmit(): void {
    if (!this.agencyForm.get('terms_and_conditions')?.value) {
      this.message.warning(
        'Sila baca dan setuju dengan Terma dan Syarat sebelum mendaftar.'
      );
      this.showTerms();
      return;
    }

    if (this.agencyForm.invalid) {
      this.agencyForm.markAllAsTouched();
      this.message.error('Sila lengkapkan semua maklumat yang diperlukan.');
      return;
    }

    // Check if file is uploaded
    const icFileArray = this.agencyForm.get('identity_document')?.value as NzUploadFile[];
    if (!icFileArray || icFileArray.length === 0) {
      this.message.error('Sila muat naik salinan kad pengenalan.');
      return;
    }
     const formData = new FormData();

    const fields = [
      'type',
      'email',
      'phone_no',
      'full_name',      
      'ic_no',
      'identity_document'
    ];

    fields.forEach((key: string) => {
      const value = this.agencyForm.value[key];

      if (value === null || value === undefined) return;

      if (Array.isArray(value)) {
        // Special handling for file arrays from nz-upload
        if (key === 'identity_document' || key === 'formD') {
          value.forEach((fileItem, i) => {
            const file = fileItem.originFileObj || fileItem;
            if (file instanceof File) {
              formData.append(key, file, fileItem.name || file.name);
            }
          });
        } else {
          // Handle other arrays normally
          value.forEach((item, i) => {
            formData.append(`${key}[${i}]`, String(item));
          });
        }
      } else {
        formData.append(key, String(value));
      }
    });
     if (this.agencyForm.value['commissionType'] == 'sdnbhd') {
      formData.append(
        'client_private_ssm_no',
        this.agencyForm.value['client_private_ssm_no']
      );
    }else{
      if(this.agencyForm.value['client_private_ssm_no']){
        formData.delete("client_private_ssm_no")
      }
      formData.append(
        'endDate',
        this.agencyForm.value['endDate']
      );
    }

    if(this.agencyForm.value['terms_and_conditions'] == true) {
      formData.append('terms_and_conditions','1')
    }else{
      formData.append('terms_and_conditions','0')
    }
    this.submitted.emit(formData)

    // this.modal.confirm({
    //   nzTitle: 'Adakah anda pasti?',
    //   nzContent:
    //     'Sila pastikan semua maklumat dan dokumen adalah lengkap dan betul sebelum meneruskan.',
    //   nzOkText: 'Ya',
    //   nzCancelText: 'Tidak',
    //   nzIconType: 'warning',
    //   nzOnOk: () => {
    //     return new Promise<void>((resolve, reject) => {
    //       const submitData = this.prepareFormData();
    //       console.log('Submitting data:', submitData);

    //       this.usersService.createUser(submitData).subscribe({
    //         next: (res) => {
    //           console.log('Response:', res);
    //           if (res === true || res?.success) { // Adjust condition based on your API response
    //             this.message.success('Pendaftaran berjaya! Sila semak emel untuk aktivasi akaun.');
    //             this.submitted.emit(true);
    //             this.router.navigate(['/login']);
    //           } else {
    //             this.message.error('Pendaftaran tidak berjaya. Sila cuba lagi.');
    //           }
    //           resolve();
    //           this.submitted.emit(true);
    //           setTimeout(() => {
    //             this.router.navigate(['/dashboard']);
    //           }, 3000);
    //         },
    //         error: (err) => {
    //           console.error('Submission error:', err);
    //           let errorMessage = 'Ralat berlaku semasa pendaftaran. Sila cuba lagi.';

    //           // Handle specific error messages from API
    //           if (err.error?.message) {
    //             errorMessage = err.error.message;
    //           } else if (err.status === 409) {
    //             errorMessage = 'Emel atau nombor IC telah didaftarkan.';
    //           } else if (err.status === 400) {
    //             errorMessage = 'Maklumat yang dihantar tidak lengkap atau tidak sah.';
    //           }

    //           this.message.error(errorMessage);
    //           reject(); // Keep modal open if needed
    //         }
    //       });
    //     });
    //   },
    //   nzOnCancel: () => {},
    // });
  }

  // Helper method to check if form field has error and is touched
  isFieldInvalid(fieldName: string): boolean {
    const field = this.agencyForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  // Helper method to get specific error message for a field
  getFieldError(fieldName: string): string {
    const field = this.agencyForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        const fieldLabels: { [key: string]: string } = {
          'full_name': 'Nama Penuh',
          'ic_no': 'No. Kad Pengenalan',
          'email': 'Emel',
          'phone_no': 'No. Telefon',
          'identity_document': 'Salinan Kad Pengenalan'
        };
        return `Sila isi ${fieldLabels[fieldName]}!`;
      }
      if (field.errors['email']) {
        return 'Format emel tidak sah!';
      }
    }
    return '';
  }
}
