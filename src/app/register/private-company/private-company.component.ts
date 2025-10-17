import { Component, EventEmitter, Output } from '@angular/core';

import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { TermsAndConditionsComponent } from '../terms-and-conditions/terms-and-conditions.component';
import { NzUploadXHRArgs } from 'ng-zorro-antd/upload';
import { Subscription, of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzRadioModule } from 'ng-zorro-antd/radio';

@Component({
  selector: 'app-private-company',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzButtonModule,
    NzUploadModule,
    NzIconModule,
    NzCheckboxModule,
    NzDatePickerModule,
    NzRadioModule
  ],
  providers: [
    NzModalService,
    NzMessageService
  ],
  templateUrl: './private-company.component.html',
  styleUrl: './private-company.component.scss'
})

export class PrivateCompanyComponent {

  agencyForm: FormGroup;
  radioValue = '';


  @Output() submitted = new EventEmitter<any>();

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private message: NzMessageService,
    private router: Router
  ) {
    this.agencyForm = this.fb.group({
      type: ['company', Validators.required],
      company_type: ['private limited', Validators.required],
      ssm_no: [null],
      company_name: [null, Validators.required],
      email: [null, [Validators.required, Validators.email]],
      phone_no: [null, Validators.required],
      ssm_document: [[]],
      pic_name: [null, Validators.required],
      formD: [[]],
      terms_and_conditions: [false, Validators.requiredTrue],
      business_expiration_date: [null]
    });

     //  Watch company_type and apply conditional validation
    const ssmNoControl = this.agencyForm.get('ssm_no');
    const commissionTypeControl = this.agencyForm.get('company_type');
    const endDateTypeControl = this.agencyForm.get('business_expiration_date');
    const applyConditionalValidation = (value: string) => {
      if (value === 'private limited') {
        ssmNoControl?.setValidators([Validators.required]);
        endDateTypeControl?.clearAsyncValidators();
      } else {
        ssmNoControl?.clearValidators();
        endDateTypeControl?.setValidators([Validators.required]);
      }
      ssmNoControl?.updateValueAndValidity();
    };
    applyConditionalValidation(commissionTypeControl?.value);
    applyConditionalValidation(endDateTypeControl?.value)
    commissionTypeControl?.valueChanges.subscribe(applyConditionalValidation);
  }

  // Dummy upload handler: always succeeds, stores file list
  dummyRequest = (item: NzUploadXHRArgs): Subscription => {
    // Simulate a successful upload
    setTimeout(() => {
      item.onSuccess?.({}, item.file, event);
    }, 0);
    // Return a dummy subscription
    return new Subscription();
  };

  handleChange(info: any, controlName: string): void {
    this.agencyForm.get(controlName)?.setValue(info.fileList);
    this.agencyForm.get(controlName)?.markAsDirty();
    this.agencyForm.get(controlName)?.updateValueAndValidity();
  }

  showTerms(): void {
    this.modal.create({
      nzContent: TermsAndConditionsComponent,
      // nzFooter: null,
      nzOkText: "Saya Faham dan Bersetuju ",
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
      return;
    }
     const formData = new FormData();

    const fields = [
      'type',
      'email',
      'phone_no',
      'company_name',
      'ssm_document',
      'pic_name',
      'company_type',
    ];

    fields.forEach((key: string) => {
      const value = this.agencyForm.value[key];

      if (value === null || value === undefined) return;

      if (Array.isArray(value)) {
        // Special handling for file arrays from nz-upload
        if (key === 'ssm_document' || key === 'formD') {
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
     if (this.agencyForm.value['company_type'] == 'private limited') {
      formData.append(
        'ssm_no',
        this.agencyForm.value['ssm_no']
      );
    }else{
      if(this.agencyForm.value['ssm_no']){
        formData.delete("ssm_no")
      }
      formData.append(
        'business_expiration_date',
        this.agencyForm.value['business_expiration_date']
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
    //   nzOnOk: () =>
    //     new Promise<void>((resolve) => {

    //       this.submitted.emit(true);
    //       resolve();
    //       setTimeout(() => {
    //         this.router.navigate(['/dashboard']);
    //       }, 3000);
    //     }),
    //   nzOnCancel: () => {},
    // });
  }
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
          company_name: 'Nama syarikat',
          ssm_no: 'No. SSM Pengenalan',
          pic_name: 'Nama Penuh Pegawai',
          email: 'Emel',
          phone_no: 'No. Telefon',
          business_expiration_date: 'Nombor Telefon',
          ssm_document: 'Salinan Kad Pengenalan',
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
