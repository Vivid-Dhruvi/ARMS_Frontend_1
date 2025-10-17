import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { RefundList2Component } from "../refund-list-provider/refund-list-provider.component";
import { PackageApiService } from '../../../../services/packageApi/package-api.service';
import { NzImageService } from 'ng-zorro-antd/image';
import { NzMessageService } from 'ng-zorro-antd/message';
import { RefundApiService } from '../../../../services/refundApi/refund-api.service';
import { CancellationApiService } from '../../../../services/cancellationApi/cancellation-api.service';

@Component({
  selector: 'app-refund-view',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzRadioModule,
    NzTableModule,
    NzInputModule,
    NzUploadModule,
    NzFormModule,
    NzModalModule,
    RefundList2Component
],
  templateUrl: './refund-view.component.html',
  styleUrls: ['./refund-view.component.scss']
})
export class RefundViewComponent implements OnInit {
  form!: FormGroup;
  refundForm!: FormGroup;
  adjustmentForm!: FormGroup;
packageData: any;
currentStep = 1;
packageId: any;
clientDocuments: any[] = [];
  receiptData = {
    no: 'REST-2025',
    date: '16 Jul 2025',
    clientNo: 'A2345',
    clientName: 'Media Kreatif Sdn. Bhd',
    totalAmount: 'RM 5,000.00',
    remainingAmount: 'RM 205.00'
  };

    userTypeId = localStorage.getItem('user_role');
  userId = localStorage.getItem('user_id');
  role = 1;
workflowStage:
    | 'approverFirst'
    | 'bppReview'
    | 'approverFinal'
    | 'approverComplete' = 'approverFirst';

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
  uploadChange(event: any, controlName: string): void {
    
    const file = event.file?.originFileObj;
    if (!file) return;

    const validTypes = ['application/pdf'];
    if (!validTypes.includes(file.type)) {
      this.refundForm.get(controlName)?.setErrors({ fileInvalid: true });
      return;
    }

    // Save the File object directly
    this.refundForm.get(controlName)?.setValue(file);
    this.refundForm.get(controlName)?.updateValueAndValidity();
  }

  fileRequiredValidator(control: any) {
    return control.value ? null : { fileRequired: true };
  }

  getFileName(controlName: string): string {
    
    const file = this.refundForm.get(controlName)?.value as File;
    return file ? file.name : '';
  }

  getClientDoc(docType: string): any {
    return this.packageData?.refund?.documents?.find(
      (doc: any) => doc.document_type === docType
    );
  }

   getPackageData() {
      this.cancelApi.getPackageById(this.packageId).subscribe({
        next: (res: any) => {
          if (res?.status) {
            
            this.packageData = res.data; // ✅ store API response in packageData
            this.currentStep = 2;
            
            const approverData = this.packageData?.refund;
  
            if (approverData?.bpp_review_comment) {
              this.refundForm.patchValue({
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
  
            // // Patch Approver comment
            if (approverData?.approver_comment) {
              this.refundForm.patchValue({
                approverReason: approverData?.approver_comment || null,
              });
            }
  
            // // Patch Approver PDF as NzUploadFile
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
  
                this.refundForm
                  .get('approver_document_path')
                  ?.setValue(fileObj);
              }
            }
  
            if (approverData?.bpp_review_comment) {
              this.refundForm.patchValue({
                bpp_review_comment: approverData?.bpp_review_comment || null,
              });
            }
            if (this.packageData?.refund?.refund_method === 'tuntutan') {
              this.clientDocuments =
                this.packageData.cancellation.documents.filter((doc: any) =>
                  doc.document_type.startsWith('client_doc_')
                );
            }
          } else {
            this.packageData = null;
            this.message.error('Kontrak tidak ditemui.');
          }
         this.makeAdjustmentFormValidators();
        },
        error: (err) => {
          console.error('Error fetching contract:', err);
          this.message.error(
            err?.error?.message || 'Ralat semasa memanggil API kontrak.'
          );
        },
      });
    }


  tableData = [
    { label: 'No. Resit', value: this.receiptData.no },
    { label: 'Tarikh Resit', value: this.receiptData.date },
    { label: 'No. Klien / Agensi', value: this.receiptData.clientNo },
    { label: 'Nama Klien / Agensi', value: this.receiptData.clientName },
    { label: 'Jumlah Resit Asal', value: this.receiptData.totalAmount },
    { label: 'Baki Resit', value: this.receiptData.remainingAmount, highlight: true },
  ];
  invoiceData = [
    {
      no: 1,
      invoisNo: 'RD-12500',
      tarikh: '01 Jul 2025',
      bulanSiaran: 'Jul 2025',
      saluran: 'AI FM',
      tunggakan: 'RM 1,395.00',
      komisen: 'RM 75.00',
      sst: 'RM 40.00',
      jumlahBersih: 'RM 1,395.00'
    },
    {
      no: 2,
      invoisNo: 'RD-12501',
      tarikh: '30 Jun 2025',
      bulanSiaran: 'Jul 2025',
      saluran: 'KLASIK FM',
      tunggakan: 'RM 3,400.00',
      komisen: 'RM 600.00',
      sst: 'RM 0.00',
      jumlahBersih: 'RM 3,400.00'
    }
  ];
  constructor(private fb: FormBuilder, private modal: NzModalService, private router: Router, 
            private packageApi: PackageApiService,
            private cancelApi: CancellationApiService,
      private image: NzImageService,
      private activatedRoute: ActivatedRoute,
      private message: NzMessageService, private refundApi: RefundApiService) {
this.packageId = this.activatedRoute.snapshot.paramMap.get('userId');
          this.refundForm = this.fb.group({
      approverReason: [''],
      approver_document_path: [null],
      bpp_review_comment: [''],
    });
      }

  ngOnInit(): void {
    
    this.initializeUserType();
    this.form = this.fb.group({
      selectedAction: ['tuntutan'],
      ulasan: [''],
      ulasanPelulus: [''],
      ulasanBPP: ['']
    });
    this.adjustmentForm = this.fb.group({
          selectedAction: ['', Validators.required],
          receiptFile: [null],
          bankStatementFile: [null],
          receiverFile: [null],
          swornStatementFile: [null],
          ulasan: [''],
        });
    
    if(this.packageId){
      this.getPackageData();
    }
  }

  onFileSelected(event: any, fileType: string): void {
    const file = event.target.files[0];
    if (file) {
      console.log(`Selected file for ${fileType}:`, file.name);
    }
  }

  beforeUpload(): boolean {
    return false; // prevents auto upload
  }

    makeAdjustmentFormValidators() {
    if (
      (this.role === 2 || this.role === 3) &&
      this.packageData &&
      this.packageData?.refund &&
      this.packageData?.refund?.status === 'Kemaskini'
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

    private extractFile(controlName: string): File | null {
    const files = this.adjustmentForm.get(controlName)?.value as
      | NzUploadFile[]
      | undefined;
    return files && files.length > 0 ? files[0].originFileObj ?? null : null;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = {
      receiptData: this.receiptData,
      action: this.form.get('selectedAction')?.value,
      ulasan: this.form.get('ulasan')?.value,
      ulasanPelulus: this.form.get('ulasanPelulus')?.value,
      ulasanBPP: this.form.get('ulasanBPP')?.value
    };

    console.log('Form submitted:', formData);

    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin hantar maklumat ini  ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmSubmit(formData),
      nzCancelText: 'Tidak',
      nzOnCancel: () => console.log('Submission cancelled')
    });
  }

  confirmSubmit(formData: any): void {
    let resultType;
    // if(this.userTypeId == 1){
    //   resultType = 10;
    // }
    // else if (this.userTypeId == 2){
    //   resultType = 11;
    // }else if (this.userTypeId == 3){
    //   resultType = 12;
    // }
    console.log('Form confirmed:', formData);
    this.router.navigate(['/result/advertisement_material'], {
      queryParams: { resultType: 10 }
    }).then(success => console.log('Navigation success:', success))
      .catch(err => console.error('Navigation error:', err));
  }

    onSubmitReview(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = {
      receiptData: this.receiptData,
      action: this.form.get('selectedAction')?.value,
      ulasan: this.form.get('ulasan')?.value,
      ulasanPelulus: this.form.get('ulasanPelulus')?.value,
      ulasanBPP: this.form.get('ulasanBPP')?.value
    };

    console.log('Form submitted:', formData);

    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin hantar maklumat ini  ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmSubmit(formData),
      nzCancelText: 'Tidak',
      nzOnCancel: () => console.log('Submission cancelled')
    });
  }

  confirmSubmitReview(formData: any): void {
    let resultType;
    if (this.userTypeId == '3'){
      resultType = 13;
    }
    console.log('Form confirmed:', formData);
    this.router.navigate(['/result/advertisement_material'], {
      queryParams: { resultType: 10 }
    }).then(success => console.log('Navigation success:', success))
      .catch(err => console.error('Navigation error:', err));
  }

    submitApproval() {
    const approverControl = this.refundForm.get('approverReason');
    const documentControl = this.refundForm.get('approver_document_path');

    approverControl?.markAsTouched();
    documentControl?.markAsTouched();

    if (approverControl?.valid && documentControl?.valid) {
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent:
          'Adakah anda pasti ingin hantar maklumat ini ?',
        nzOkText: 'Ya',
        nzOkType: 'primary',
        nzOnOk: () => this.confirmApproval(),
        nzCancelText: 'Tidak',
      });
    }
  }

  confirmApproval() {
    const reason = this.refundForm.get('approverReason')?.value;
    const file = this.refundForm.get('approver_document_path')?.value;

    
    const formData = new FormData();
    formData.append(
      'ad_package_id',
      this.packageData?.cancellation?.ad_package?.id
    );

    formData.append('approver_document_path', file);
    formData.append('approver_comment', reason);

    // Call service instead of direct HTTP
    this.refundApi.submitRefundApprover(formData).subscribe({
      next: (res) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        let resultType = '12';
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: null,
          },
        });
        this.refundForm.reset();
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
    const bppControl = this.refundForm.get('bpp_review_comment');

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
    const reason = this.refundForm.get('bpp_review_comment')?.value;

    
    const formData = new FormData();
    formData.append(
      'ad_package_refund_id',
      this.packageData?.refund?.id
    );
    formData.append('bpp_review_comment', reason);

    // Call service instead of direct HTTP
    this.refundApi.approveBPPCancellation(formData).subscribe({
      next: (res) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        let resultType = '20';
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: null,
          },
        });
        this.refundForm.reset();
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
    let resultType = 13;

    const payload = {
      ad_package_refund_id: this.packageData?.refund?.id,
      is_approve: true,
    };

    this.refundApi.approveApproverRefundAfterBPP(payload).subscribe({
      next: (res: any) => {
        if (res?.success) {
          this.message.success(res?.message || 'Pembatalan berjaya dihantar.');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType,
              advertisementId: null,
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
      'ad_package_refund_id',
      this.packageData?.refund?.id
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
    this.refundApi.submitAdjustment(formData).subscribe({
      next: (res) => {
        let resultType = '10';
        this.message.success(res?.message || 'Pelarasan berjaya dihantar.');
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: null,
          },
        });
      },
      error: (err) => {
        this.message.error(
          err?.error?.message || 'Ralat semasa menghantar pelarasan.'
        );
      },
    });
  }

  approverComplete(type: any) {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent:
        'Adakah anda pasti ingin sahkan maklumat ini  ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.approverCompleteSubmit(type),
      nzCancelText: 'Tidak',
    });
  }

  approverCompleteSubmit(type: any) {
    let resultType = '17';
    const payload = {
      ad_package_refund_id: this.packageData?.refund?.id,
    };

    this.refundApi.approverCompleteCancellation(payload).subscribe({
      next: (res) => {
        this.message.success(res?.message || 'Maklumat berjaya dihantar.');
        if (type === 'kredit') {
          resultType = '18';
        } else if (type === 'bawa') {
          resultType = '19';
        }
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: {
            resultType,
            advertisementId: null,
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
}
