import { Component, Input, OnInit } from '@angular/core'; // Add OnInit
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../components/list-table/list-table.component';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { NzTableQueryParams, NzTableComponent } from 'ng-zorro-antd/table';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { AdvertisingApiService } from '../../../../services/advertisingApi/advertising-api.service';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzMessageComponent, NzMessageService } from 'ng-zorro-antd/message';
import {
  NzUploadChangeParam,
  NzUploadComponent,
  NzUploadFile,
} from 'ng-zorro-antd/upload';
import { CancellationApiService } from '../../../../services/cancellationApi/cancellation-api.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NzResultComponent } from "ng-zorro-antd/result";

@Component({
  selector: 'app-package-cancellation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    NzRadioModule,
    NzSelectModule,
    NzDropDownModule,
    NzPopoverModule,
    NzInputModule,
    NzBreadCrumbModule,
    NzCardModule,
    NzAlertModule,
    NzStepsModule,
    NzDescriptionsModule,
    NzTableComponent,
    NzUploadComponent,
    NzResultComponent
],
  templateUrl: './package-cancellation.component.html',
  styleUrl: './package-cancellation.component.scss',
})
export class PackageCancellationComponent implements OnInit {
  filterForm!: FormGroup;
  cancellationForm!: FormGroup;
  adjustmentForm!: FormGroup;
  packageId: any;
  clientsList = [
    { value: 'client1', label: 'Media Kreatif Sdn. Bhd' },
    { value: 'client2', label: 'Healthy Fit Sdn. Bhd' },
    { value: 'client3', label: 'D’bakery' },
    { value: 'client4', label: 'Mega Kreatif Sdn. Bhd' },
    { value: 'client5', label: 'Kementerian Komunikasi' },
  ];

  // Flow state
  currentStep: number = 1;
  contractNumber: string = '';
  packageData: any = null;
  cancellationReason: string = '';
  workflowStage:
    | 'approverFirst'
    | 'bppReview'
    | 'approverFinal'
    | 'approverComplete' = 'approverFirst';
  showRejectReason: boolean = false;
  clientDocuments: any[] = [];

  // Roles
  userTypeId = localStorage.getItem('user_role');
  userId = localStorage.getItem('user_id');
  role = 1;

  initializeUserType() {
    if (this.userTypeId == 'provider') {
      this.role = 1;
    } else if (this.userTypeId == 'rtm') {
      this.role = 4;
    } else if (
      this.userTypeId == 'government' ||
      this.userTypeId == 'company' ||
      this.userTypeId == 'user'
    ) {
      this.role = 3;
    } else if (this.userTypeId == 'agency') {
      this.role = 2;
    } else if (this.userTypeId == 'approver') {
      this.role = 5;
    } else {
      this.role = 3;
    }
  }

  showApproverForm: boolean = false;
  selectedStatus: 'agree' | 'disagree' | null = null;
  @Input() advertisingId!: string;
 previewVisible = false;
   previewUrl: string | null = null;
   sanitizedPreviewUrl: SafeResourceUrl | null = null;
   currentPreviewFile: NzUploadFile | null = null;
   currentFileTitle: any = null;
   isPreviewPDF = false;
   isPreviewImage = false;
   isPreviewDocument = false;

  steps = [
    { title: 'Masukkan No. Kontrak', description: 'Cari pakej iklan' },
    { title: 'Maklumat Pakej', description: 'Semak maklumat pakej' },
    { title: 'Sebab Pembatalan', description: 'Nyatakan sebab pembatalan' },
  ];

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private message: NzMessageService,
    private cancelApi: CancellationApiService,
    private sanitizer: DomSanitizer
  ) {
    this.packageId = this.activatedRoute.snapshot.paramMap.get('packageId');
    this.filterForm = this.fb.group({
      mediaType: [null],
      clientNo: [null],
      clientName: [null],
    });

    this.cancellationForm = this.fb.group({
      contractNumber: ['', Validators.required],
      cancellationReason: ['', Validators.required],
      approverReason: [''],
      approver_document_path: [null],
      bpp_review_comment: [''],
    });

    this.adjustmentForm = this.fb.group({
      selectedAction: ['', Validators.required],
      receiptFile: [null],
      bankStatementFile: [null],
      receiverFile: [null],
      swornStatementFile: [null],
      ulasan: [''],
    });
  }

  ngOnInit(): void {
    this.initializeUserType();
    
    
    if (this.role === 2 || this.role === 3) {
      this.cancellationForm
        .get('cancellationReason')
        ?.setValidators([Validators.required]);
      this.cancellationForm.get('cancellationReason')?.updateValueAndValidity();
    }

    if (this.role === 5) {
      this.cancellationForm
        .get('approverReason')
        ?.setValidators([Validators.required]);
      this.cancellationForm.get('approverReason')?.updateValueAndValidity();

      this.cancellationForm
        .get('approver_document_path')
        ?.setValidators([this.fileRequiredValidator]);
      this.cancellationForm
        .get('approver_document_path')
        ?.updateValueAndValidity();
    }
    if (this.role === 4) {
      this.cancellationForm
        .get('bpp_review_comment')
        ?.setValidators([Validators.required]);
      this.cancellationForm.get('bpp_review_comment')?.updateValueAndValidity();
    }

    if (this.packageId) {
      this.getPackageData();
      this.currentStep = 2;
    }
  }

  getPackageData() {
    this.cancelApi.getPackageById(this.packageId).subscribe({
      next: (res :any) => {
        if (res?.status) {
          
          this.packageData = res.data; // ✅ store API response in packageData
          this.currentStep = 2;
          
          const approverData = this.packageData.cancellation;

          if (approverData?.bpp_review_comment) {
            this.cancellationForm.patchValue({
              bpp_review_comment: approverData?.bpp_review_comment,
            });
            // If BPP has reviewed, approver sees readonly + Accept/Reject
            if (this.role === 5) {
              this.workflowStage = 'approverFinal';
            }
          } else if (approverData?.approver_comment) {
            // Approver already submitted, waiting for BPP
            if (this.role === 4) this.workflowStage = 'bppReview';
          } else {
            this.workflowStage = 'approverFirst';
          }

          if (
            
            approverData?.status === 'Semak' ||
            approverData?.refund_method
          ) {
            this.workflowStage = 'approverComplete';
          }

          // Patch Approver comment
          if (approverData?.approver_comment) {
            this.cancellationForm.patchValue({
              approverReason: approverData?.approver_comment || null,
            });
          }

          // Patch Approver PDF as NzUploadFile
          if (approverData?.documents && approverData.documents.length) {
            
            const approverDoc = approverData.documents.find(
              (doc: any) => doc.document_type === 'approver_doc'
            );
            if (approverDoc) {
              const fileObj: NzUploadFile = {
                uid: '-1',
                name: approverDoc.original_name || 'document.pdf',
                status: 'done',
                url: approverDoc.path,
                response: 'Server response',
              };

              this.cancellationForm
                .get('approver_document_path')
                ?.setValue(fileObj);
            }
          }

          if (approverData?.bpp_review_comment) {
            this.cancellationForm.patchValue({
              bpp_review_comment: approverData?.bpp_review_comment || null,
            });
          }
          if (this.packageData?.cancellation?.refund_method === 'tuntutan') {
            this.clientDocuments =
              this.packageData.cancellation.documents.filter((doc: any) =>
                doc.document_type.startsWith('client_doc_')
              );
          }
          
          if(this.packageData?.cancellation?.status === 'Tidak_Diluluskan')
          {
            this.cancellationForm.patchValue({
              rejectReason: this.packageData?.cancellation?.approver_decision_reason
            });
          }
        } else {
          this.packageData = null;
          this.message.error('Kontrak tidak ditemui.');
        }
        this.makeAdjustmentFormValidators();
      },
      error: (err :any) => {
        console.error('Error fetching contract:', err);
        this.message.error(
          err?.error?.message || 'Ralat semasa memanggil API kontrak.'
        );
      },
    });
  }

  makeAdjustmentFormValidators() {
    if (
      (this.role === 2 || this.role === 3) &&
      this.packageData &&
      this.packageData?.cancellation &&
      this.packageData?.cancellation?.status === 'Kemaskini'
    ) {
      // Always require selectedAction
      this.adjustmentForm
        .get('selectedAction')
        ?.setValidators([Validators.required]);
      this.adjustmentForm.get('selectedAction')?.updateValueAndValidity();

      // ✅ Listen for changes in selectedAction
      this.adjustmentForm
        .get('selectedAction')
        ?.valueChanges.subscribe((value: string) => {
          
          console.log('Selected Action changed to:', value);
          const ulasanCtrl = this.adjustmentForm.get('ulasan');
          const receiptCtrl = this.adjustmentForm.get('receiptFile');
          const bankCtrl = this.adjustmentForm.get('bankStatementFile');
          const receiverCtrl = this.adjustmentForm.get('receiverFile');
          const swornCtrl = this.adjustmentForm.get('swornStatementFile');

          if (value === 'tuntutan') {
            // require 4 files, remove ulasan requirement
            ulasanCtrl?.clearValidators();
            ulasanCtrl?.setValue('');

            receiptCtrl?.setValidators([
              this.fileRequiredValidator,
              this.fileSizeValidator(2),
            ]);
            bankCtrl?.setValidators([
              this.fileRequiredValidator,
              this.fileSizeValidator(2),
            ]);
            receiverCtrl?.setValidators([
              this.fileRequiredValidator,
              this.fileSizeValidator(2),
            ]);
            swornCtrl?.setValidators([
              this.fileRequiredValidator,
              this.fileSizeValidator(2),
            ]);
          } else if (value === 'kredit' || value === 'bawa') {
            // require ulasan, remove file requirements
            ulasanCtrl?.setValidators([Validators.required]);

            receiptCtrl?.clearValidators();
            receiptCtrl?.setValue('');
            bankCtrl?.clearValidators();
            bankCtrl?.setValue('');
            receiverCtrl?.clearValidators();
            receiverCtrl?.setValue('');
            swornCtrl?.clearValidators();
            swornCtrl?.setValue('');
          } else {
            // nothing selected — clear all
            ulasanCtrl?.clearValidators();
            receiptCtrl?.clearValidators();
            bankCtrl?.clearValidators();
            receiverCtrl?.clearValidators();
            swornCtrl?.clearValidators();
          }

          // ✅ update validation state
          ulasanCtrl?.updateValueAndValidity();
          receiptCtrl?.updateValueAndValidity();
          bankCtrl?.updateValueAndValidity();
          receiverCtrl?.updateValueAndValidity();
          swornCtrl?.updateValueAndValidity();
        });
    }
  }

  getCancellationError(): string | undefined {
    const control = this.cancellationForm.get('cancellationReason');
    if (control?.invalid && control.touched) {
      if (control.errors?.['required']) {
        return 'Sila masukkan ulasan sebab pembatalan.';
      }
    }
    return undefined; // <-- changed from null
  }

  uploadChange(event: any, controlName: string): void {
    
    const file = event.file?.originFileObj;
    if (!file) return;

    const validTypes = ['application/pdf'];
    if (!validTypes.includes(file.type)) {
      this.cancellationForm.get(controlName)?.setErrors({ fileInvalid: true });
      return;
    }

    // Save the File object directly
    this.cancellationForm.get(controlName)?.setValue(file);
    this.cancellationForm.get(controlName)?.updateValueAndValidity();
  }

  fileRequiredValidator(control: any) {
    return control.value ? null : { fileRequired: true };
  }

  getFileName(controlName: string): string {
    
    const file = this.cancellationForm.get(controlName)?.value as File;
    return file ? file.name : '';
  }

  uploadChangeAdjustment(event: any, controlName: string): void {
    
    const file = event.file?.originFileObj;
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validTypes.includes(file.type)) {
      
      this.adjustmentForm.get(controlName)?.setErrors({ fileInvalid: true });
      this.adjustmentForm.get(controlName)?.markAsTouched();
      this.adjustmentForm.get(controlName)?.updateValueAndValidity();
      return;
    }

    if (file?.size && file.size > 2 * 1024 * 1024) {
      // 2 MB
      this.adjustmentForm.get(controlName)?.setErrors({ fileTooLarge: true });
      this.adjustmentForm.get(controlName)?.markAsTouched();
      this.adjustmentForm.get(controlName)?.updateValueAndValidity();
      return;
    }
    const uploadFile: NzUploadFile = {
      uid: Date.now().toString(),
      name: file.name,
      status: 'done',
      originFileObj: file,
    };

    this.adjustmentForm.get(controlName)?.setValue([uploadFile]);
    this.adjustmentForm.get(controlName)?.updateValueAndValidity();
  }

  getFileNameAdjustment(controlName: string): string {
    const files = this.adjustmentForm.get(controlName)?.value as NzUploadFile[];
    return files && files.length ? files[0].name : '';
  }

  fileSizeValidator(maxSizeMB: number) {
    
    return (control: any) => {
      const files = control.value as NzUploadFile[];
      if (!files || files.length === 0) return null;

      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      const invalidFile = files.find(
        (file) =>
          file.originFileObj?.size && file.originFileObj.size > maxSizeBytes
      );

      return invalidFile ? { fileTooLarge: { maxSizeMB } } : null;
    };
  }

  // --- Client Methods (role = 2 or 3) ---

  searchContract() {
    const contractNo = this.cancellationForm.get('contractNumber')?.value;

    if (!contractNo) {
      return;
    }

    this.cancelApi.getPackage(contractNo, this.userId).subscribe({
      next: (res :any) => {
        if (res?.status) {
          this.packageData = res.data; // ✅ store API response in packageData
          this.currentStep = 2;
        } else {
          this.packageData = null;
          this.message.error('Kontrak tidak ditemui.');
        }
      },
      error: (err :any) => {
        this.packageData = null;
        console.error('Error fetching contract:', err);
        this.message.error(
          err?.error?.message || 'Ralat semasa memanggil API kontrak.'
        );
      },
    });
  }

  proceedToReason() {
    this.currentStep = 3;
  }

  submitCancellation() {
    if (this.cancellationForm.invalid) {
      this.cancellationForm.markAllAsTouched();
      return;
    }
    this.cancellationReason =
      this.cancellationForm.get('cancellationReason')?.value;

    if (!this.cancellationReason || this.cancellationReason.trim() === '') {
      this.message.error('Sila isi ulasan sebab pembatalan.');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin batal pakej iklan ini?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmCancellation(),
      nzCancelText: 'Tidak',
    });
  }

  confirmCancellation() {
    let resultType = 0;
    if (this.role === 2 || this.role === 3) resultType = 7; // ✅ Client
    else if (this.role === 4) resultType = 8; // ✅ Provider
    else if (this.role === 5) resultType = 9; // ✅ Approver
    const payload = {
      ad_package_id: this.packageData?.id,
      client_cancellation_reason: this.cancellationReason,
    };

    console.log('Cancelling package:', payload);

    this.cancelApi.submitCancellation(payload).subscribe({
      next: (res: any) => {
        if (res?.success) {
          this.message.success('Pembatalan berjaya dihantar.');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType,
              advertisementId: this.advertisingId || null,
            },
          });
        } else {
          this.message.error(res.message || 'Pembatalan gagal.');
        }
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar pembatalan.'
        );
      },
    });
  }

  // --- Provider Methods (role = 4) ---

  submitToApprover() {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent:
        'Adakah anda pasti ingin hantar maklumat pembatalan pakej iklan ini ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmSubmissionProviderAccept(),
      nzCancelText: 'Tidak',
    });
  }

  confirmSubmissionProviderAccept() {
    let resultType = '15';

    console.log('Submitting to Approver:', {
      contractNumber: this.packageData.contractNo,
    });
    
    const payload = {
      ad_package_id: this.packageData?.cancellation?.ad_package_id,
      ad_package_cancellation_id: this.packageData?.cancellation?.id,
    };

    this.cancelApi.providerApproveCancellation(payload).subscribe({
      next: (res :any) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: this.advertisingId || null,
          },
        });
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar maklumat.'
        );
        console.error(err);
      },
    });
  }

  // --- Approver Methods (role = 5) ---

  approveCancellation() {
    this.selectedStatus = 'agree';
    this.showApproverForm = true;
    this.cancellationForm.get('approverReason')?.setValue('');
  }

  // Approver clicks "Tidak Setuju"
  disapproveCancellation() {
    this.selectedStatus = 'disagree';
    this.showApproverForm = true;
    this.cancellationForm.get('approverReason')?.setValue('');
  }

  submitApproval() {
    const approverControl = this.cancellationForm.get('approverReason');
    const documentControl = this.cancellationForm.get('approver_document_path');

    approverControl?.markAsTouched();
    documentControl?.markAsTouched();

    if (approverControl?.valid && documentControl?.valid) {
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent:
          'Adakah anda pasti ingin hantar maklumat pembatalan pakej iklan ini ?',
        nzOkText: 'Ya',
        nzOkType: 'primary',
        nzOnOk: () => this.confirmApproval(),
        nzCancelText: 'Tidak',
      });
    }
  }

  confirmApproval() {
    const reason = this.cancellationForm.get('approverReason')?.value;
    const file = this.cancellationForm.get('approver_document_path')?.value;

    
    const formData = new FormData();
    formData.append(
      'ad_package_id',
      this.packageData?.cancellation?.ad_package_id
    );
    formData.append(
      'ad_package_cancellation_id',
      this.packageData?.cancellation?.id
    );
    formData.append('approver_document_path', file);
    formData.append('approver_comment', reason);

    // Call service instead of direct HTTP
    this.cancelApi.approveCancellation(formData).subscribe({
      next: (res :any) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        let resultType = '12';
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: this.advertisingId || null,
          },
        });
        this.cancellationForm.reset();
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar maklumat.'
        );
        console.error(err);
      },
    });
  }

  submitBPPApproval() {
    const bppControl = this.cancellationForm.get('bpp_review_comment');

    bppControl?.markAsTouched();

    if (bppControl?.valid) {
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent:
          'Adakah anda pasti ingin hantar maklumat pembatalan pakej iklan ini ?',
        nzOkText: 'Ya',
        nzOkType: 'primary',
        nzOnOk: () => this.confirmBPPApproval(),
        nzCancelText: 'Tidak',
      });
    }
  }

  confirmBPPApproval() {
    const reason = this.cancellationForm.get('bpp_review_comment')?.value;

    
    const formData = new FormData();
    formData.append(
      'ad_package_id',
      this.packageData?.cancellation?.ad_package_id
    );
    formData.append(
      'ad_package_cancellation_id',
      this.packageData?.cancellation?.id
    );
    formData.append('bpp_review_comment', reason);

    // Call service instead of direct HTTP
    this.cancelApi.approveBPPCancellation(formData).subscribe({
      next: (res :any) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        let resultType = '12';
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: this.advertisingId || null,
          },
        });
        this.cancellationForm.reset();
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar maklumat.'
        );
        console.error(err);
      },
    });
  }

  acceptAfterBPP() {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin batal pakej iklan ini?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmAcceptAfterBPP(),
      nzCancelText: 'Tidak',
    });
  }

  confirmAcceptAfterBPP() {
    let resultType = 16;

    const payload = {
      ad_package_id: this.packageData?.cancellation?.ad_package_id,
      ad_package_cancellation_id: this.packageData?.cancellation?.id,
      is_approve: true,
    };

    console.log('Cancelling package:', payload);

    this.cancelApi.approveApproverCancellation(payload).subscribe({
      next: (res: any) => {
        if (res?.success) {
          this.message.success(res?.message || 'Pembatalan berjaya dihantar.');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType,
              advertisementId: this.advertisingId || null,
            },
          });
        } else {
          this.message.error(res.message || 'Pembatalan gagal.');
        }
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar pembatalan.'
        );
      },
    });
  }

  rejectAfterBPP() {
    this.showRejectReason = true;

    // Add a new form control dynamically if not already added
    if (!this.cancellationForm.get('rejectReason')) {
      this.cancellationForm.addControl(
        'rejectReason',
        this.fb.control('', Validators.required)
      );
    }
  }

  rejectConfirmAfterBPP() {
    const rejectControl = this.cancellationForm.get('rejectReason');
    rejectControl?.markAsTouched();
    if (rejectControl?.valid) {
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent: 'Adakah anda pasti ingin batal pakej iklan ini?',
        nzOkText: 'Ya',
        nzOkType: 'primary',
        nzOnOk: () => this.confirmRejectAfterBPP(),
        nzCancelText: 'Tidak',
      });
    }
  }

  confirmRejectAfterBPP() {
    let resultType = 9;
    const reason = this.cancellationForm.get('rejectReason')?.value;
    const payload = {
      ad_package_id: this.packageData?.cancellation?.ad_package_id,
      ad_package_cancellation_id: this.packageData?.cancellation?.id,
      is_approve: false,
      rejection_reason: reason,
    };
    this.cancelApi.approveApproverCancellation(payload).subscribe({
      next: (res: any) => {
        if (res?.success) {
          this.message.success(res?.message || 'Pembatalan berjaya dihantar.');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType,
              advertisementId: this.advertisingId || null,
            },
          });
        } else {
          this.message.error(res.message || 'Pembatalan gagal.');
        }
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar pembatalan.'
        );
      },
    });
  }

  onSubmitClientDecision() {
    
    if (this.adjustmentForm.invalid) {
      this.adjustmentForm.markAllAsTouched();
      return;
    }

    const action = this.adjustmentForm.get('selectedAction')?.value;
    const ulasan = this.adjustmentForm.get('ulasan')?.value;

    // Extract files as File objects
    const receiptFile = this.extractFile('receiptFile');
    const bankFile = this.extractFile('bankStatementFile');
    const receiverFile = this.extractFile('receiverFile');
    const swornFile = this.extractFile('swornStatementFile');

    // Create FormData for API submission
    const formData = new FormData();
    formData.append(
      'ad_package_cancellation_id',
      this.packageData?.cancellation?.id
    );
    formData.append('refund_method', action);

    if (action === 'tuntutan') {
      // Attach all 4 files
      if (receiptFile) formData.append('file_upload_1', receiptFile);
      if (bankFile) formData.append('file_upload_2', bankFile);
      if (receiverFile) formData.append('file_upload_3', receiverFile);
      if (swornFile) formData.append('file_upload_4', swornFile);
    } else if (action === 'kredit' || action === 'bawa') {
      // Attach ulasan
      formData.append('client_refund_comment', ulasan || '');
    }

    console.log('FormData to submit:', formData);

    // Call your API
    this.cancelApi.submitAdjustment(formData).subscribe({
      next: (res :any) => {
        let resultType = '10';
        this.message.success(res?.message || 'Pelarasan berjaya dihantar.');
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: this.advertisingId || null,
          },
        });
      },
      error: (err :any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar pelarasan.'
        );
      },
    });
  }

  private extractFile(controlName: string): File | null {
    const files = this.adjustmentForm.get(controlName)?.value as
      | NzUploadFile[]
      | undefined;
    return files && files.length > 0 ? files[0].originFileObj ?? null : null;
  }

  getClientDoc(docType: string): any {
    return this.packageData?.cancellation?.documents?.find(
      (doc: any) => doc.document_type === docType
    );
  }

  approverComplete(type: any) {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent:
        'Adakah anda pasti ingin hantar maklumat pembatalan pakej iklan ini ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.approverCompleteSubmit(type),
      nzCancelText: 'Tidak',
    });
  }

  approverCompleteSubmit(type: any) {
    let resultType = '17';
    const payload = {
      ad_package_cancellation_id: this.packageData?.cancellation?.id,
    };

    this.cancelApi.approverCompleteCancellation(payload).subscribe({
      next: (res :any) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        if (type === 'kredit') {
          resultType = '18';
        } else if (type === 'bawa') {
          resultType = '19';
        }
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: this.advertisingId || null,
          },
        });
      },
      error: (err: any) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar maklumat.'
        );
        console.error(err);
      },
    });
  }

  getDocumentUrl(type: string): string | null {
  const doc = this.packageData?.documents?.find((d : any) => d.document_type === type);
  return doc ? doc.file_url : null;
}

getFileName2(type: string): string {
  const doc = this.packageData?.documents?.find((d : any) => d.document_name === type);
  return doc ? doc.file_path.split('/').pop() || '' : 'Tiada fail';
}

  // --- Common ---
  goBack() {
    this.router.navigate(['/dashboard/credit_adjustment/cancellation']);
  }
 
handleAttachment(action: string, documentType: string, documentLabel: string): void {
  debugger
  if (action !== 'preview') return;

  const fileUrl = this.getFileUrl(documentType);
  const fileName = this.getFileName2(documentType);
  if (fileUrl) {
    const pdfUrl = fileUrl + '#toolbar=0&navpanes=0&scrollbar=0';
    this.sanitizedPreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(pdfUrl);
    this.setPreviewType(fileName);
    this.previewVisible = true;
  } else {
    this.message.warning(`Dokumen ${documentLabel} tidak tersedia.`);
  }
}

getFileUrl(documentType: string): string | null {
  // Case 1: documents stored in `packageData.documents`
  debugger
  const doc = this.packageData?.documents?.find(
    (d: any) => d.document_name === documentType
  );
  if (doc && (doc.file_url || doc.path)) {
    return doc.file_url || doc.path;
  }

  // Case 2: documents stored as direct fields (fallback)
  switch (documentType) {
    case 'guarantee_doc':
      return this.packageData?.guarantee_doc || null;
    case 'claim':
      return this.packageData?.claim_doc || null;
    case 'proof':
      return this.packageData?.proof_doc || null;
    default:
      return null;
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

  closeApp(){
    this.router.navigate(['/dashboard/credit_adjustment/cancellation']);
  }
}
