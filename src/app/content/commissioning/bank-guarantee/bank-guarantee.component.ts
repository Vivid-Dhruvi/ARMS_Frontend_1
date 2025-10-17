import { CommonModule, DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { FilePreviewComponent } from '../../../components/file-preview/file-preview.component';
import { CommissioningApiService } from '../../../services/commissioningApi/commissioning-api.service';
import { DownloadReportService } from '../../../services/downloadReport/download-report.service';
import {
  StepsComponent,
  StepsProperties,
} from '../../../components/steps/steps.component';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { FormsModule } from '@angular/forms';
import {
  NzDescriptionsModule,
  NzDescriptionsItemComponent,
} from 'ng-zorro-antd/descriptions';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import {
  NzOptionComponent,
  NzSelectComponent,
  NzSelectModule,
} from 'ng-zorro-antd/select';
import { NzUploadComponent } from 'ng-zorro-antd/upload';
import {
  NzUploadChangeParam,
  NzUploadFile,
  NzUploadModule,
} from 'ng-zorro-antd/upload';
import { NzMessageService } from 'ng-zorro-antd/message';
import { BankguaranteeApiService } from '../../../services/bankGuaranteeApi/bankguarantee-api.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NzResultComponent } from "ng-zorro-antd/result";

@Component({
  selector: 'commissioning-bank-guarantee',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzInputModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    StepsComponent,
    NzDatePickerModule,
    FormsModule,
    NzDescriptionsModule,
    NzDescriptionsItemComponent,
    NzRadioModule,
    NzSelectModule,
    NzUploadComponent,
    NzResultComponent
],
  templateUrl: './bank-guarantee.component.html',
  styleUrl: './bank-guarantee.component.scss',
})
export class BankGuaranteeComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private commissioning: CommissioningApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private downloadReport: DownloadReportService,
    public datePipe: DatePipe,
    private message: NzMessageService,
    private bankGuaranteeApi: BankguaranteeApiService,
    private sanitizer: DomSanitizer
  ) {
    this.verificationForm = this.fb.group({
      bankGuarantee: this.fb.group({
        bank_name: [null, [Validators.required]],
        reference_no: [null, [Validators.required]],
        amount: [null, [Validators.required, Validators.min(1)]],
        issued_date: [null, [Validators.required]],
        initial_date: [null, [Validators.required]],
        deadline_date: [null, [Validators.required]],
        expiry_date: [null, [Validators.required]],
        companyName: [null],
        registrationNo: [null],
        appointmentLetter: [null],
      }),
      documents: this.fb.group({
        guarantee_doc: [[], [Validators.required]],
        stamp_certificate: [[], [Validators.required]],
      }),
      // confirmations: this.fb.array([])
      confirmation: this.fb.group({
        type: [null, Validators.required],
        dataInfo: this.fb.array([this.createConfirmationData()]),
        documentInfo: this.fb.array([this.createConfirmationDocument()]),
        reviews: [null, Validators.required],
      }),
    });
  }
  bankId: any = null;
 isRenew = false;
 previewVisible = false;
   previewUrl: string | null = null;
   sanitizedPreviewUrl: SafeResourceUrl | null = null;
   currentPreviewFile: NzUploadFile | null = null;
   currentFileTitle: any = null;
   isPreviewPDF = false;
   isPreviewImage = false;
   isPreviewDocument = false;
  @Input() roleId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff
  @Input() formData: any;
  @Input() verificationForm!: FormGroup;
  @Input() filterData: any;
  @Input() userId: any;
  @Input() applicationId: any;
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Input() advertisingId!: string;
  bankGuaranteeId?: any; // add this property
  
  quaryform : boolean = false;
  step: number = 1;

  stepsConfig: StepsProperties = {
    currentStep: this.step - 1, // Adjust to 0-based index
    direction: 'horizontal',
    size: 'default',
    labelPlacement: 'vertical',
    data: [
      { label: 'Maklumat Jaminan Bank' },
      { label: 'Dokumen Sokongan' },
      { label: 'Pengesahan' },
    ],
  };

  validationMessages = {
    bankGuarantee: {
      bank_name: {
        required: 'Nama bank diperlukan',
      },
      reference_no: {
        required: 'No. jaminan bank diperlukan',
      },
      amount: {
        required: 'Amaun jaminan bank diperlukan',
        min: 'Amaun mesti lebih besar daripada 0',
      },
      issued_date: {
        required: 'Sila pilih tarikh dikeluarkan',
      },
      initial_date: {
        required: 'Sila pilih tarikh permulaan',
      },
      deadline_date: {
        required: 'Sila pilih tarikh akhir',
      },
      expiry_date: {
        required: 'Sila pilih tarikh tamat',
      },
    },
    documents: {
      guarantee_doc: {
        required: 'Dokumen jaminan bank diperlukan',
      },
      stamp_certificate: {
        required: 'Sijil setem diperlukan',
      },
    },
    confirmation: {
      type: {
        required: 'Sila pilih jenis pengesahan',
      },
      comment: {
        required: 'Sila masukkan ulasan',
      },
    },
  };

  confirmationType = [
    { value: '1', label: 'Maklumat Data' },
    { value: '2', label: 'Dokumen Sokongan' },
    { value: '3', label: 'Maklumat Data dan Dokumen Sokongan' },
  ];

  onStepChange(index: number) {
    console.log('Step changed to', index);
    this.step = index + 1; // Adjust step to match 1-based index
  }

  ngOnInit(): void {
        const url = this.router.url;

    if (url.includes('/renew/')) {
      this.isRenew = true;
    } else if (url.includes('/new/')) {
      this.isRenew = false;
    }
    this.route.paramMap.subscribe((params) => {
      const appId = params.get('userId'); // "id" must match your route config
      this.applicationId = appId ? Number(appId) : null;

      console.log('Fetched application_id:', this.applicationId);
    });
    if (this.applicationId) {
      // API Call to fetch Existing Data and Patch the Form
      this.loadBankGuaranteeData(this.applicationId);    
    }
    if(this.roleId !== 'agency'){
      this.verificationForm.get('confirmation.type')?.valueChanges.subscribe(type => {
        const dataInfoArray = this.verificationForm.get('confirmation.dataInfo') as FormArray;
        const documentInfoArray = this.verificationForm.get('confirmation.documentInfo') as FormArray;

        if (type === '3') {
          dataInfoArray.controls.forEach(ctrl => ctrl.get('field')?.setValidators([Validators.required]));
          documentInfoArray.controls.forEach(ctrl => ctrl.get('field')?.setValidators([Validators.required]));
        } else {
          dataInfoArray.controls.forEach(ctrl => {
            ctrl.get('field')?.clearValidators();
            ctrl.get('field')?.setValue(null);
            ctrl.get('field')?.updateValueAndValidity();
          });
          documentInfoArray.controls.forEach(ctrl => {
            ctrl.get('field')?.clearValidators();
            ctrl.get('field')?.setValue(null);
            ctrl.get('field')?.updateValueAndValidity();
          });
        }

        dataInfoArray.updateValueAndValidity();
        documentInfoArray.updateValueAndValidity();
      });
    }
  }

  loadBankGuaranteeData(id: number): void {
  this.bankGuaranteeApi.getBankguaranteeById(id).subscribe({
    next: (res) => {
      if (res?.success && res.data?.length) {
        const item = res.data[0]; // ✅ pick first record
        this.bankGuaranteeId = item.id; // <-- add this property in class
        // ✅ Prepare NzUploadFile[] for file upload preview
        const guaranteeDoc: NzUploadFile = {
          uid: '-1',
          name: item.guarantee_doc_name,
          status: 'done',
          url: item.guarantee_doc_url,
          type: item.guarantee_doc_type,
        };

        const stampCert: NzUploadFile = {
          uid: '-2',
          name: item.stamp_certificate_name,
          status: 'done',
          url: item.stamp_certificate_url,
          type: item.stamp_certificate_type,
        };

        // ✅ Patch form values
        this.verificationForm.patchValue({
          bankGuarantee: {
            bank_name: item.bank_name,
            reference_no: item.reference_no,
            amount: item.amount,
            issued_date: item.issued_date ? new Date(item.issued_date) : null,
            initial_date: item.initial_date ? new Date(item.initial_date) : null,
            deadline_date: item.deadline_date ? new Date(item.deadline_date) : null,
            expiry_date: item.expiry_date ? new Date(item.expiry_date) : null,
            companyName: null,
            registrationNo: null,
            appointmentLetter: null,
          },
          documents: {
            guarantee_doc: item.guarantee_doc_url ? [guaranteeDoc] : [],
            stamp_certificate: item.stamp_certificate_url ? [stampCert] : [],
          },
          confirmation: {
            type: null,
            comment: null,
          }
        });        
      }
    },
    error: (err) => {
      //this.message.error('Gagal memuatkan data Jaminan Bank.');
      console.error(err);
    }
  });
}

  getValidationError(controlPath: string[]): string {
    const control = this.verificationForm.get(controlPath);
    if (control && control.errors && control.touched) {
      const errors = control.errors;
      const firstErrorKey = Object.keys(errors)[0];

      // Navigate through validationMessages object to get the right message
      let messages: any = this.validationMessages;
      for (const key of controlPath) {
        messages = messages[key];
        if (!messages) break;
      }

      return messages && messages[firstErrorKey]
        ? messages[firstErrorKey]
        : 'Ralat pengesahan';
    }
    return '';
  }
  ngOnChanges(changes: SimpleChanges): void {
    this.getUserVerificationData();
  }

  get selectedType(): string {
    return this.verificationForm.get('confirmation.type')?.value;
  }

  get confirmationDataArray(): FormArray {
    return this.verificationForm.get('confirmation.dataInfo') as FormArray;
  }

  createConfirmationData(): FormGroup {
    return this.fb.group({
      field: [null, Validators.required],
    });
  }

  addConfirmationData(): void {
    this.confirmationDataArray.push(this.createConfirmationData());
  }

  removeConfirmationData(index: number): void {
    this.confirmationDataArray.removeAt(index);
  }

  get confirmationDocumentArray(): FormArray {
    return this.verificationForm.get('confirmation.documentInfo') as FormArray;
  }

  createConfirmationDocument(): FormGroup {
    return this.fb.group({
      field: [null, Validators.required],
    });
  }

  addConfirmationDocument(): void {
    this.confirmationDocumentArray.push(this.createConfirmationDocument());
  }

  removeConfirmationDocument(index: number): void {
    this.confirmationDocumentArray.removeAt(index);
  }

  getUserVerificationData() {
    this.step = 1;
    this.formData = this.commissioning.getCommissioningDummy();
    this.verificationForm.patchValue(this.formData);
  }

  nextStep() {
    if(this.roleId == 'agency'){

      this.markCurrentStepAsTouched(); // mark fields as touched

      if (!this.isCurrentStepValid()) {
        //this.message.warning('Sila lengkapkan semua medan wajib sebelum ke langkah seterusnya.');
        return; // stop navigation if invalid
      }
    }
    this.step++;
  }

  prevStep() {
    if (this.step > 1) {
      this.step--;
    }
  }
  goToStep(index: number) {
    this.step = index; // Adjust step to match 1-based index
  }
  onSubmit(type: any) {
    if (type == 'agency') {
      this.modal.confirm({
        nzTitle: '<i>Adakah anda pasti?</i>',
        nzContent:
          '<b>Adakah anda pasti ingin menghantar Maklumat Jaminan Bank?</b>',
        nzOnOk: () => {
          this.confirmAgencyBankSubmit();
        },
        nzOkText: 'Ya',
        nzCancelText: 'Tidak',
      });
    } else if (type == 'admin' || type == 'approver'|| type ==  'provider') {
      
      if(this.step == 4 && this.quaryform == true){
        console.log(this.verificationForm.value);        
      }else{

      }
    }
  }

  onQuery(type: any) {
    this.step++;
  }

  // onQuerySubmit() {
  //    console.log('Confirmation Data:', this.verificationForm.get('confirmation')?.value);
  // }
onQuerySubmit() {
  let resultType = '33'; // same for new and renew
  if(this.roleId == 'approver')
  {
    resultType = '38'; // same for new and renew
  }
if (this.verificationForm.get('confirmation')?.invalid) {
      this.verificationForm.get('confirmation')?.markAllAsTouched();
      return;
    }
    const formValue = this.verificationForm.value;
    const confirmation = formValue.confirmation;

    
    const formData = new FormData();
    formData.append('application_id', this.applicationId);
    formData.append('status', 'query');

    let queryIndex = 0; 
    
    if (confirmation.type === '1') {
      // Just reason + review
      formData.append(`query_reason[${queryIndex}][reason]`, 'data-information');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');
      queryIndex++;
    }

    if (confirmation.type === '2') {
      // Just reason + review
      formData.append(`query_reason[${queryIndex}][reason]`, 'supporting-documents');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');
      queryIndex++;
    }

    if (confirmation.type === '3') {
      // Combined reason + review + sub-arrays
      formData.append(`query_reason[${queryIndex}][reason]`, 'data-information-and-supporting-documents');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');

      confirmation.dataInfo.forEach((info: any, infoIdx: number) => {
        formData.append(`query_reason[${queryIndex}][information][${infoIdx}]`, info.field || '');
      });

      confirmation.documentInfo.forEach((doc: any, docIdx: number) => {
        formData.append(`query_reason[${queryIndex}][document][${docIdx}]`, doc.field || '');
      });

      queryIndex++;
    }  
    console.log('Final queryIndex:', queryIndex);
   this.bankGuaranteeApi.updateStatus(formData).subscribe({
        next: (res) => {
          this.message.success(res?.message || 'Permohonan telah dihantar');
          // this.router.navigate(['/dashboard/commissioning/list'])
          this.router.navigate(['/result/commissioning'], {
            queryParams: { resultType: resultType, commissionId: this.userId },
          });
        },
        error: (err) => {
          this.message.error(
            err?.error?.message ||
              'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
          );
          console.error(err);
        },
      });
  // ... API call logic ...

}


  onApprove(type: any) {
    this.modal.confirm({
      nzTitle: '<i>Adakah anda pasti?</i>',
      nzContent:
        '<b>Adakah anda pasti ingin menghantar Maklumat Jaminan Bank?</b>',
      nzOnOk: () => {
        this.confirmUpdateStatus();
      },
      nzOnCancel: () => {

      },
      nzOkText: 'Ya',
      nzCancelText: 'Tidak',
    });
  }

  confirmAgencyBankSubmit() {
    const formValue = this.verificationForm.value;
    const formData = new FormData();

    // --- Bank Guarantee Details ---
    formData.append('bank_name', formValue.bankGuarantee.bank_name);
    formData.append('reference_no', formValue.bankGuarantee.reference_no);
    formData.append('amount', formValue.bankGuarantee.amount);
    formData.append(
      'issued_date',
      this.datePipe.transform(
        formValue.bankGuarantee.issued_date,
        'yyyy-MM-dd'
      ) || ''
    );
    formData.append(
      'initial_date',
      this.datePipe.transform(
        formValue.bankGuarantee.initial_date,
        'yyyy-MM-dd'
      ) || ''
    );
    formData.append(
      'deadline_date',
      this.datePipe.transform(
        formValue.bankGuarantee.deadline_date,
        'yyyy-MM-dd'
      ) || ''
    );
    formData.append(
      'expiry_date',
      this.datePipe.transform(
        formValue.bankGuarantee.expiry_date,
        'yyyy-MM-dd'
      ) || ''
    );

    // --- File Uploads ---
    const guaranteeDoc = formValue.documents.guarantee_doc?.[0];
    const stampCert = formValue.documents.stamp_certificate?.[0];

    if (guaranteeDoc.originFileObj) {
      formData.append('guarantee_doc', guaranteeDoc.originFileObj);
    }
    if (stampCert.originFileObj) {
      formData.append('stamp_certificate', stampCert.originFileObj);
    }

    // --- Other Required Fields ---
    formData.append('status', 'send');
    formData.append('application_id', this.applicationId); // or use advertisingId if that's the intended mapping
    
    // --- API Call ---
    if(!this.bankGuaranteeId){
      let resultType = '5';
      if(this.isRenew)
        resultType = '25';
      this.bankGuaranteeApi.submitBankGauranteeByAgency(formData).subscribe({
        next: (res) => {
          if (res.success) {
            this.message.success(
              res?.message || 'Maklumat Jaminan Bank berjaya dihantar.'
            );
             this.router.navigate(['/result/commissioning'], {
                  queryParams: { resultType: resultType, commissionId: this.userId },
                });
          }
        },
        error: (err) => {
          this.message.error(
            err?.error?.message ||
              'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
          );
          console.error(err);
        },
      });
    }else{
      let resultType = '8';
      if(this.isRenew)
         resultType = '28';
      this.bankGuaranteeApi.draftBankGauranteeByAgency(formData).subscribe({
        next: (res) => {
          
          if (res.success) {
            this.message.success(
              res?.message || 'Maklumat Jaminan Bank berjaya dihantar.'
            );
            this.router.navigate(['/result/commissioning'], {
                  queryParams: { resultType: resultType, commissionId: this.userId },
                });
          }
        },
        error: (err) => {
          this.message.error(
            err?.error?.message ||
              'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
          );
          console.error(err);
        },
      });
    }
  }

  confirmUpdateStatus(){
    const formData = new FormData();
    let resultType = '32';
    if(this.roleId == 'provider'){
      resultType = '32'
      formData.append('status', 'send');
    }else if(this.roleId == 'approver'){
      resultType = '17'
      formData.append('status', 'send');
    }

    formData.append('application_id', this.applicationId);
    this.bankGuaranteeApi.updateStatus(formData).subscribe({
      next: (res) => {
        this.message.success(
          res?.message || 'Status berjaya dikemas kini.'
        );
        this.router.navigate(['/result/commissioning'], {
          queryParams: { resultType: resultType, commissionId: this.userId },
        });
      },
      error: (err) => {
        this.message.error(
          err?.error?.message ||
            'Gagal mengemas kini status. Sila cuba lagi.'
        );
        console.error(err);
      },
    });
  }

  // handleAttachment(action: 'preview' | 'download', field: string) {
  //   const file = this.formData.bankGuarantee.appointmentLetter[field];
  //   if (!file) return;

  //   const fileExtension = file.split('.').pop()?.toLowerCase();
  //   const url =
  //     action === 'preview'
  //       ? `/api/attachments/preview/${file}`
  //       : `/api/attachments/download/${file}`;

  //   if (action === 'preview') {
  //     if (fileExtension === 'pdf') {
  //       this.modal.create({
  //         nzTitle: 'Preview PDF',
  //         nzContent: FilePreviewComponent,
  //         nzData: { fileUrl: url },
  //         nzWidth: '80vw',
  //       });
  //     } else if (
  //       ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(
  //         fileExtension || ''
  //       )
  //     ) {
  //       this.image.preview([{ src: url }]);
  //     } else {
  //       window.open(url, '_blank');
  //     }
  //   } else {
  //     let fileName = 'Test Report.pdf';
  //     let docDefinition = {
  //       content: [
  //         { text: 'Invoice', style: 'header' },
  //         { text: `Date: ${new Date().toLocaleDateString()}` },
  //         { text: ' ' },
  //         {
  //           table: {
  //             headerRows: 1,
  //             widths: ['*', '*', '*'],
  //             body: [
  //               ['Product', 'Quantity', 'Price'],
  //               ['Test 1', '1', 'RM 1.00'],
  //               ['Test 2', '10', 'RM 2.00'],
  //               ['Test 3', '100', 'RM 3.00'],
  //             ],
  //           },
  //         },
  //         { text: ' ' },
  //         { text: `Total: RM 6.00`, bold: true },
  //       ],
  //       styles: { header: { fontSize: 18, bold: true } },
  //     };
  //     this.downloadReport.downloadPdf(docDefinition, fileName);
  //   }
  // }

    handleAttachment(action: string, controlName: string, title?: string) {
    if (action === 'preview') {
      this.currentFileTitle = title;
      this.showPreview(controlName);
    } else if (action === 'download') {
      this.downloadFile(controlName);
    }
  }
  showPreview(controlName: string) {
    const files = this.verificationForm.get(['documents', controlName])        
      ?.value as NzUploadFile[];      
      console.log('showPreview files:', files); 
    if (files && files.length > 0) {
      const file = files[0];
      
      this.currentPreviewFile = file;
      // Create preview URL
      if (file.originFileObj) {
        this.createPreviewUrl(file.originFileObj);
      } else if (file.url) {
        this.previewUrl = file.url + '#toolbar=0&navpanes=0&scrollbar=0';
        this.sanitizedPreviewUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
        this.setPreviewType(file.name);
      }

      this.previewVisible = true;
    }
  }
  createPreviewUrl(file: File) {
    if (file.type === 'application/pdf') {
      const blobUrl = URL.createObjectURL(file);
      // Add viewer params here
      const finalUrl = blobUrl + '#toolbar=0&navpanes=0&scrollbar=0';

      this.previewUrl = finalUrl;
      this.sanitizedPreviewUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(finalUrl);
      this.setPreviewType(file.name);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.previewUrl = result;
        this.sanitizedPreviewUrl =
          this.sanitizer.bypassSecurityTrustResourceUrl(result);
        this.setPreviewType(file.name);
      };
      reader.readAsDataURL(file);
    }
  }

  setPreviewType(fileName: string) {
    const extension = fileName.split('.').pop()?.toLowerCase();

    // Reset all preview types
    this.isPreviewPDF = false;
    this.isPreviewImage = false;
    this.isPreviewDocument = false;

    switch (extension) {
      case 'pdf':
        this.isPreviewPDF = true;
        break;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        this.isPreviewImage = true;
        break;
      case 'doc':
      case 'docx':
        this.isPreviewDocument = true;
        break;
      default:
        this.isPreviewDocument = true;
    }
  }
triggerFileUpload() {
    // Close preview modal first
    this.closePreview();

    // Clear current file to allow new selection
    this.verificationForm.get(['documents', 'ssm'])?.setValue([]);

    // Small delay to ensure modal is closed before triggering upload
    setTimeout(() => {
      // Trigger the nz-upload file selection
      const uploadElement = document.querySelector(
        'nz-upload input[type="file"]'
      ) as HTMLInputElement;
      if (uploadElement) {
        uploadElement.click();
      }
    }, 100);
  }
  closePreview() {
    this.previewVisible = false;

    // Clean up blob URLs to prevent memory leaks
    if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }

    this.previewUrl = null;
    this.sanitizedPreviewUrl = null;
    this.currentPreviewFile = null;
    this.isPreviewPDF = false;
    this.isPreviewImage = false;
    this.isPreviewDocument = false;
  }

  downloadFile(controlName: string) {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    if (files && files.length > 0) {
      const file = files[0];

      if (file.originFileObj) {
        // Create download link for newly uploaded file
        const url = window.URL.createObjectURL(file.originFileObj);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        link.click();
        window.URL.revokeObjectURL(url);
      } else if (file.url) {
        // Download from server URL
        window.open(file.url, '_blank');
      }
    }
  }
  reject() {
    this.step = 4;
  }

  confirm() {
    this.modal.confirm({
      nzTitle: '<i>Adakah anda pasti?</i>',
      nzContent: '<b>Adakah anda pasti Jaminan Bank adalah Disahkan?</b>',
      nzOkText: 'Ya',
      nzCancelText: 'Tidak',
      nzOnOk: () => {
        this.router.navigate(['/result/commissioning'], {
          queryParams: { resultType: '14', commissionId: this.userId },
        });
      },
    });
  }

  uploadChange(info: NzUploadChangeParam, controlName: string) {
    let fileList: NzUploadFile[] = [...info.fileList];

    // Keep only one file if needed
    if (fileList.length > 1) {
      fileList = fileList.slice(-1);
    }

    this.verificationForm.get(['documents', controlName])?.setValue(fileList);
  }
  getFileName(controlName: string): string | null {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    console.log('getFileName files:', files[0].name);
    return files && files.length ? files[0].name : null;
  }

  isCurrentStepValid(): boolean {
    let stepGroup: FormGroup;
    switch (this.step) {
      case 1:
        stepGroup = this.verificationForm.get('bankGuarantee') as FormGroup;
        break;
      case 2:
        stepGroup = this.verificationForm.get('documents') as FormGroup;
        break;
      case 4:
        stepGroup = this.verificationForm.get('confirmation') as FormGroup;
        break;
      default:
        return true;
    }
    return stepGroup.valid;
  }
  markCurrentStepAsTouched(): void {
    let controls: any;
    switch (this.step) {
      case 1:
        controls = (this.verificationForm.get('bankGuarantee') as FormGroup)
          .controls;
        break;
      case 2:
        controls = (this.verificationForm.get('documents') as FormGroup)
          .controls;
        break;
      case 4:
        controls = (this.verificationForm.get('confirmation') as FormGroup)
          .controls;
        break;
      default:
        return;
    }
    Object.keys(controls).forEach((key) => {
      controls[key].markAsTouched();
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  //     saveDraft() {
  //   // Mark current step as touched to show validation errors
  //   this.markCurrentStepAsTouched();

  //   // For draft, we can be more lenient - just warn but still allow save
  //   if (!this.isCurrentStepValid()) {
  //     return;
  //   } else {
  //     this.proceedWithSaveDraft();
  //   }
  // }
  saveDraft() {
    // Mark touched so user sees validation errors, but allow draft anyway
    this.markCurrentStepAsTouched();

    if (!this.isCurrentStepValid()) {
      return;
    } else {
      this.proceedWithSaveDraft();
    }
  }

  private proceedWithSaveDraft() {
    const formValue = this.verificationForm.value;
    const formData = new FormData();

    // --- Bank Guarantee Details (optional in draft) ---
    if(this.step == 1){
    if (formValue.bankGuarantee.bank_name) {
      formData.append('bank_name', formValue.bankGuarantee.bank_name);
    }
    if (formValue.bankGuarantee.reference_no) {
      formData.append('reference_no', formValue.bankGuarantee.reference_no);
    }
    if (formValue.bankGuarantee.amount) {
      formData.append('amount', formValue.bankGuarantee.amount);
    }
    if (formValue.bankGuarantee.issued_date) {
      formData.append(
        'issued_date',
        this.datePipe.transform(
          formValue.bankGuarantee.issued_date,
          'yyyy-MM-dd'
        ) || ''
      );
    }
    if (formValue.bankGuarantee.initial_date) {
      formData.append(
        'initial_date',
        this.datePipe.transform(
          formValue.bankGuarantee.initial_date,
          'yyyy-MM-dd'
        ) || ''
      );
    }
    if (formValue.bankGuarantee.deadline_date) {
      formData.append(
        'deadline_date',
        this.datePipe.transform(
          formValue.bankGuarantee.deadline_date,
          'yyyy-MM-dd'
        ) || ''
      );
    }
    if (formValue.bankGuarantee.expiry_date) {
      formData.append(
        'expiry_date',
        this.datePipe.transform(
          formValue.bankGuarantee.expiry_date,
          'yyyy-MM-dd'
        ) || ''
      );
    }
  }
    // --- File Uploads (optional in draft) ---
    const guaranteeDoc = formValue.documents.guarantee_doc?.[0];
    const stampCert = formValue.documents.stamp_certificate?.[0];
    if(this.step == 2){
      if (guaranteeDoc.originFileObj) {
        formData.append('guarantee_doc', guaranteeDoc.originFileObj);
      }
      if (stampCert.originFileObj) {
        formData.append('stamp_certificate', stampCert.originFileObj);
      }
    }

    // --- Always include these ---
    formData.append('status', 'save'); // 👈 key difference from submit
    formData.append('application_id', this.applicationId);

    if(!this.bankGuaranteeId){
      this.bankGuaranteeApi.submitBankGauranteeByAgency(formData).subscribe({
        next: (res) => {
          if (res.success) {
            this.bankGuaranteeId = res?.data?.bank_guarantee?.id;
            this.message.success(
              res?.message || 'Maklumat Jaminan Bank berjaya dihantar.'
            );
            this.step++;
          }
        },
        error: (err) => {
          this.message.error(
            err?.error?.message ||
              'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
          );
          console.error(err);
        },
      });
    }else{
      // --- API Call ---
      this.bankGuaranteeApi.draftBankGauranteeByAgency(formData).subscribe({
        next: (res) => {
          this.message.success(
            res?.message || 'Permohonan disimpan sebagai draf.'
          );
          // this.router.navigate(['/result/commissioning'], {
          //   queryParams: { resultType: '1', commissionId: this.applicationId },
          // });
        },
        error: (err) => {
          this.message.error(
            err?.error?.message || 'Permohonan gagal disimpan. Sila cuba lagi.'
          );
          console.error(err);
        },
      });
    }
  }
    
}
