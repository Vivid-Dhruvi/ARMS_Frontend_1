import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { UsersApiService } from '../../../../services/usersApi/users-api.service';
import { NzTableModule } from 'ng-zorro-antd/table';
import { PackageApiService } from '../../../../services/packageApi/package-api.service';
import { Router,ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzInputModule,
    NzGridModule,
    NzImageModule,
    NzDescriptionsModule,
    // NzDescriptionsItemComponent,
    NzUploadModule,
    NzSelectModule,
    NzTableModule,
    NzInputNumberModule
  ],
  templateUrl: './edit.component.html',
  styleUrl: './edit.component.scss'
})
export class EditComponent implements OnInit{
  packageId: any;

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private image: NzImageService,
    private message: NzMessageService,
    private http: HttpClient,
    private router: Router,
    private packages: PackageApiService,
    private route: ActivatedRoute
  ){}

  @Input() userType: string = this.getUserType();
  
  private getUserType(): string {
    const userType = localStorage.getItem('user_role')||'';
    console.log('=== EDIT COMPONENT USER TYPE DEBUG ===');
    console.log('Raw user_role from localStorage:', localStorage.getItem('user_role'));
    console.log('Processed userType (lowercase):', userType.toLowerCase());
    console.log('======================================');
    return userType.toLowerCase();
  }
  @Input() formData: any;
  @Input() packageForm!: FormGroup;

  formatterRinggit = (value: number): string => `RM ${value}`;
  parserRinggit = (value: string): string => value.replace('RM ', '');
  packageStatus: any;


  ngOnInit(): void {
    console.log('=== EDIT COMPONENT INITIALIZED ===');
    console.log('UserType on init:', this.userType);
    console.log('localStorage user_role:', localStorage.getItem('user_role'));
    
    this.packageForm = this.fb.group({
      contractNo: [null],
      clientName: [null],
      clientCode: [null],
      mediaType: [null],
      itemDescription: [null],
      itemAmount: [{value: 0, disabled: false}, Validators.required],
      roundingAmount: [{value: 0, disabled: false}, Validators.required],
      totalAmount: [{value: 0, disabled: true}, Validators.required],
      packageDocumentName: [null],
      packageDocumentUrl: [null],
      packageDocumentSize: [null],
      packageDocumentMimeType: [null],
      picName: [null, Validators.required],
      picPhone: [null, Validators.required],
      remark: [null],
    });
   
    this.route.paramMap.subscribe(params => {
    const id = params.get('packageId'); 
    if (id) {
      this.packageId = +id; 
      this.getPackageData(this.packageId);
    }
  });


    this.packageForm.get('itemAmount')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe(value => {
      let itemAmount = this.packageForm.get('itemAmount')?.value;
      let roundingAmount = this.packageForm.get('roundingAmount')?.value;

      this.packageForm.patchValue({
        totalAmount: (Number(itemAmount) + Number(roundingAmount)).toFixed(2)
      }, { emitEvent: false });
    });

    this.packageForm.get('roundingAmount')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe(value => {
      let itemAmount = this.packageForm.get('itemAmount')?.value;
      let roundingAmount = this.packageForm.get('roundingAmount')?.value;

      this.packageForm.patchValue({
        totalAmount: (Number(itemAmount) + Number(roundingAmount)).toFixed(2)
      }, { emitEvent: false });
    });
  }

getPackageData(id: number) {
  this.packages.getPackageData(id).subscribe((res) => {
    console.log('Package data response:', res);
    const pack = res.data;
    console.log('Package data:', pack);
    console.log('Documents:', pack.documents);
    this.formData = {
      contractNo: pack.contract_no,
      clientName: pack.client?.name,
      clientCode: pack.client?.id,
      mediaType: pack.media?.id,  // Store media ID, not name
      mediaTypeName: pack.media?.name,  // Store name separately for display if needed
      itemDescription: pack.item_description ?? '',   
      itemAmount: pack.item_amount ?? '',
      roundingAmount: pack.rounding_amount ?? '',
      totalAmount: pack.total_amount,
      packageDocumentName: pack.documents && pack.documents.length > 0 ? pack.documents[0].document_name : '',
      packageDocumentUrl: pack.documents && pack.documents.length > 0 ? pack.documents[0].file_url : '',
      packageDocumentSize: pack.documents && pack.documents.length > 0 ? pack.documents[0].file_size : '',
      packageDocumentMimeType: pack.documents && pack.documents.length > 0 ? pack.documents[0].mime_type : '',
      picName: pack.pic_name || '',       
      picPhone: pack.pic_phone || '',  
      remark: pack.remark,
    };

    this.packageForm.patchValue(this.formData);
    console.log('Form data after patch:', this.formData);
    console.log('Form value after patch:', this.packageForm.value);
  });
}

// updateCurrentPackage() {
//   if (this.packageForm.invalid) {
//     this.packageForm.markAllAsTouched();
//     return;
//   }

//   const packageId = this.packageId; // get from route or selected package
//   const formData = this.packageForm.value;

//   this.packages.updatePackage(packageId, formData).subscribe({
//     next: (res) => {
//       console.log('Package updated successfully', res);
//       // optionally show success message
//     },
//     error: (err) => {
//       console.error('Error updating package', err);
//       // optionally show error message
//     }
//   });
// }

  // onSubmit(type: any){
  //   console.log('onSubmit', this.packageForm.value)

  //   this.packageStatus = type;
  //   if(this.packageStatus == 'approve'){
  //     this.modal.confirm({
  //       nzTitle: '<b>Adakah anda pasti?</b>',
  //       nzContent: 'Adakah anda pasti ingin bersetuju dengan pakej iklan ini ?',
  //       nzOkText: 'Ya',
  //       nzCancelText: 'Tidak',
  //       nzOnOk: () => {
  //         this.router.navigate(['/result/commissioning'], { queryParams: { resultType: '14' } });
  //       },
  //     });
  //   } else if(this.packageStatus == 'rejected'){
  //     this.modal.confirm({
  //       nzTitle: '<b>Adakah anda pasti?</b>',
  //       nzContent: 'Adakah anda pasti ingin tolak pakej iklan ini ?',
  //       nzOkText: 'Ya',
  //       nzCancelText: 'Tidak',
  //       nzOnOk: () => {
  //         this.router.navigate(['/result/commissioning'], { queryParams: { resultType: '14' } });
  //       },
  //     });
  //   } else if(this.packageStatus == 'draft'){
  //     this.modal.confirm({
  //       nzTitle: '<b>Adakah anda pasti?</b>',
  //       nzContent: 'Adakah anda pasti ingin jana surat tuntutan untuk maklumat pakej ini ?',
  //       nzOkText: 'Ya',
  //       nzCancelText: 'Tidak',
  //       nzOnOk: () => {
  //         this.router.navigate(['/result/commissioning'], { queryParams: { resultType: '14' } });
  //       },
  //     });
  //   }
  // }
  onSubmit(type: any) {
  console.log('onSubmit', this.packageForm.value);

  if (this.packageForm.invalid) {
    this.packageForm.markAllAsTouched();
    return;
  }

  this.packageStatus = type;

  const modalMessages: { [key: string]: string } = {
    approve: 'Adakah anda pasti ingin bersetuju dengan pakej iklan ini?',
    rejected: 'Adakah anda pasti ingin tolak pakej iklan ini?',
    draft: 'Adakah anda pasti ingin jana surat tuntutan untuk maklumat pakej ini?',
  };

  const content = modalMessages[this.packageStatus];

  if (!content) return; 

  this.modal.confirm({
    nzTitle: '<b>Adakah anda pasti?</b>',
    nzContent: content,
    nzOkText: 'Ya',
    nzCancelText: 'Tidak',
    nzOnOk: () => {
      // Convert camelCase to snake_case for backend
      // Use getRawValue() to get all form values including disabled fields
      const formValue = this.packageForm.getRawValue();
      
      const formData = {
        media_id: formValue.mediaType,  // Backend expects media_id
        item_description: formValue.itemDescription,
        item_amount: parseFloat(formValue.itemAmount) || 0,
        rounding_amount: parseFloat(formValue.roundingAmount) || 0,
        total_amount: parseFloat(formValue.totalAmount) || 0,
        pic_name: formValue.picName,
        pic_phone: formValue.picPhone,
        remark: formValue.remark,
        status: 'Semak',
      };
      
      console.log('=== PACKAGE UPDATE DEBUG ===');
      console.log('Form raw value:', formValue);
      console.log('Media Type value:', formValue.mediaType);
      console.log('Package update data (snake_case):', formData);
      console.log('Media ID being sent:', formData.media_id);
      console.log('Package ID:', this.packageId);
      this.packages.updatePackage(this.packageId, formData).subscribe({
        next: (res) => {
          console.log('=== PACKAGE UPDATE SUCCESS ===');
          console.log('Full response:', res);
          console.log('Response data:', res.data);
          const pdfUrl = res.data?.pdf_url;
          console.log('PDF URL extracted:', pdfUrl);
          
          // Show success message
          // Note: PDF generation will be added after wkhtmltopdf installation
          this.message.success('Pakej iklan berjaya dikemaskini!');
          
          // Navigate to result page
          console.log('Navigating to result page with params:', {
            resultType: '40',
            pdfUrl: pdfUrl || null,
            packageId: this.packageId
          });
          
          this.router.navigate(['/result/commissioning'], { 
            queryParams: { 
              resultType: '40',  // Package Demand Letter result type
              pdfUrl: pdfUrl || null,
              packageId: this.packageId
            } 
          });
        },
        error: (err) => {
          console.error('Error updating package', err);
          console.error('Error details:', err.error);
          console.error('Error message:', err.error?.message);
          console.error('Validation errors:', err.error?.errors);
          
          // Show detailed error message
          let errorMessage = 'Ralat semasa menyimpan pakej iklan';
          if (err.error?.message) {
            errorMessage = err.error.message;
          }
          if (err.error?.errors) {
            const errorDetails = Object.values(err.error.errors).flat().join(', ');
            errorMessage += ': ' + errorDetails;
          }
          
          this.message.error(errorMessage);
        }
      });
    }
  });
}

viewDocument() {
  const documentUrl = this.packageForm.value.packageDocumentUrl;
  console.log('Attempting to view document with URL:', documentUrl);
  console.log('Full form value:', this.packageForm.value);
  
  if (documentUrl && documentUrl !== '') {
    // Open document in new tab
    console.log('Opening document in new tab:', documentUrl);
    window.open(documentUrl, '_blank');
  } else {
    console.error('No document URL available for this package');
    console.log('Document URL is empty or undefined');
  }
}

onClientAcknowledge(action: string) {
  console.log('Client action:', action);

  // Simple confirmation dialog
  const confirmMessage = action === 'approve' 
    ? 'Adakah anda bersetuju dengan pakej iklan ini?' 
    : 'Adakah anda tidak bersetuju dengan pakej iklan ini?';

  this.modal.confirm({
    nzTitle: 'Adakah anda pasti?',
    nzContent: confirmMessage,
    nzOkText: 'Ya',
    nzCancelText: 'Tidak',
    nzOnOk: () => {
      // Direct API call without popup
      console.log('Client action confirmed:', action);
      
      let apiCall;
      if (action === 'approve') {
        apiCall = this.packages.clientApprovePackage(this.packageId);
      } else {
        const remark = this.packageForm.value.remark || '';
        apiCall = this.packages.clientRejectPackage(this.packageId, remark);
      }
      
      apiCall.subscribe({
        next: (res) => {
          console.log('Client action success:', res);
          
          // Navigate to result page
          const resultType = action === 'approve' ? 'package_approved' : 'package_rejected';
          
          this.router.navigate(['/result/commissioning'], { 
            queryParams: { 
              resultType: resultType,
              packageId: this.packageId
            } 
          });
        },
        error: (err) => {
          console.error('Error submitting client action', err);
          
          let errorMessage = 'Ralat semasa menghantar maklum balas';
          if (err.error?.message) {
            errorMessage = err.error.message;
          }
          
          this.message.error(errorMessage);
        }
      });
    }
  });
}

}
