import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzUploadModule, NzUploadFile } from 'ng-zorro-antd/upload';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface PaymentDocument {
  id: number;
  documentNo: string;
  date: string;
  documentType: string;
  channel: string;
  broadcastMonth: string;
  invoiceAmount: number;
  outstandingAmount: number;
  status: string;
}

@Component({
  selector: 'app-payment-info',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzButtonModule,
    NzInputModule,
    NzUploadModule,
    NzRadioModule,
    NzIconModule,
    NzModalModule,
    NzCardModule,
    NzDividerModule,
    NzStepsModule,
    NzDescriptionsModule,
    NzSpinModule
  ],
  templateUrl: './payment-info.component.html',
  styleUrls: ['./payment-info.component.scss']
})
export class PaymentInfoComponent implements OnInit {
  
  roleId: any = localStorage.getItem('user_role');
  loadingState = false;
  
  // Step management
  currentStep = 0;
  steps = [
    { title: 'Maklumat Bayaran', description: 'Payment Information' },
    { title: 'Pembayaran', description: 'Payment' },
    { title: 'Pengesahan dan Hantar', description: 'Confirmation and Send' }
  ];

  // Form data
  paymentForm!: FormGroup;
  selectedDocuments: PaymentDocument[] = [];
  paymentMethod: string = 'online'; // 'online' or 'manual'
  
  // File uploads
  paymentReceiptFile: NzUploadFile | null = null;
  supportingDocFile: NzUploadFile | null = null;
  
  // Bank details (static for now)
  bankDetails = {
    recipientName: 'Akautan Negara Malaysia-KK-T',
    ptjGroupCode: '48201020',
    accountNumber: '16018010026841',
    bankName: 'BANK ISLAM MALAYSIA BERHAD (BMBMYKL)',
    bankAddress: 'Cawangan Putrajaya, Unit 10-14, Aras G, blok B, Suasana PJH, NO 10, Jalan Tun Razak, Prsnt 2, 62100 W.P Putrajaya',
    bankId: 'GOV0831338'
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private message: NzMessageService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadSelectedDocuments();
  }

  initializeForm(): void {
    this.paymentForm = this.fb.group({
      paymentMethod: ['online', [Validators.required]],
      bankSlipReference: ['', [Validators.required]],
      amount: [{ value: 0, disabled: true }],
      notes: ['']
    });

    // Watch payment method changes
    this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(value => {
      this.paymentMethod = value;
    });
  }

  loadSelectedDocuments(): void {
    const selectedIds = this.route.snapshot.queryParams['selectedDocuments'];
    const paymentType = this.route.snapshot.queryParams['type'];
    
    if (paymentType === 'advance') {
      // Handle advance payment
      this.selectedDocuments = [];
      this.paymentForm.patchValue({ amount: 0 });
    } else if (selectedIds) {
      // Load selected documents
      const ids = selectedIds.split(',').map((id: string) => parseInt(id));
      this.loadDocumentsByIds(ids);
    } else {
      // No documents selected, redirect back
      this.router.navigate(['/dashboard/advertisement_revenue/payment-overview']);
    }
  }

  loadDocumentsByIds(ids: number[]): void {
    this.loadingState = true;
    
    // Mock data - replace with actual API call
    const mockDocuments: PaymentDocument[] = [
      {
        id: 1,
        documentNo: 'D-12345',
        date: '31 Jul 2025',
        documentType: 'Invois',
        channel: 'AI FM',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 1200,
        outstandingAmount: 1200,
        status: 'Belum Bayar'
      },
      {
        id: 2,
        documentNo: 'D-23456',
        date: '31 Jul 2025',
        documentType: 'Nota Debit',
        channel: 'TV3',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 2500,
        outstandingAmount: 2500,
        status: 'Belum Bayar'
      },
      {
        id: 3,
        documentNo: 'D-34567',
        date: '31 Jul 2025',
        documentType: 'Penalti',
        channel: 'Klasik FM',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 500,
        outstandingAmount: 500,
        status: 'Belum Bayar'
      },
      {
        id: 4,
        documentNo: 'D-45678',
        date: '31 Jul 2025',
        documentType: 'Invois',
        channel: 'Facebook Ads',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 16500,
        outstandingAmount: 16500,
        status: 'Belum Bayar'
      },
      {
        id: 5,
        documentNo: 'D-56789',
        date: '31 Jul 2025',
        documentType: 'Invois',
        channel: 'Lebuhraya PL',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 8000,
        outstandingAmount: 8000,
        status: 'Belum Bayar'
      }
    ];

    this.selectedDocuments = mockDocuments.filter(doc => ids.includes(doc.id));
    
    // Calculate total amount
    const totalAmount = this.selectedDocuments.reduce((sum, doc) => sum + doc.outstandingAmount, 0);
    this.paymentForm.patchValue({ amount: totalAmount });
    
    this.loadingState = false;
  }

  onPaymentMethodChange(method: string): void {
    this.paymentMethod = method;
    this.paymentForm.patchValue({ paymentMethod: method });
  }

  // File upload handlers
  beforeUpload = (file: NzUploadFile): boolean => {
    const isPdfOrPng = file.type === 'application/pdf' || file.type === 'image/png';
    if (!isPdfOrPng) {
      this.message.error('You can only upload PDF or PNG files!');
      return false;
    }
    const isLt10M = file.size! / 1024 / 1024 < 10;
    if (!isLt10M) {
      this.message.error('File must be smaller than 10MB!');
      return false;
    }
    return false; // Prevent auto upload
  };

  handlePaymentReceiptChange = (info: { file: NzUploadFile }): void => {
    if (info.file.status === 'done') {
      this.paymentReceiptFile = info.file;
      this.message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      this.message.error(`${info.file.name} file upload failed.`);
    }
  };

  handleSupportingDocChange = (info: { file: NzUploadFile }): void => {
    if (info.file.status === 'done') {
      this.supportingDocFile = info.file;
      this.message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      this.message.error(`${info.file.name} file upload failed.`);
    }
  };

  onNext(): void {
    if (this.currentStep === 0) {
      // Validate payment information
      if (this.paymentForm.valid) {
        this.currentStep = 1;
      } else {
        this.message.error('Sila lengkapkan semua maklumat yang diperlukan');
      }
    } else if (this.currentStep === 1) {
      // Validate payment details
      if (this.paymentMethod === 'online' && !this.paymentReceiptFile) {
        this.message.error('Sila muat naik resit pembayaran');
        return;
      }
      if (!this.paymentForm.get('bankSlipReference')?.value) {
        this.message.error('Sila masukkan nombor rujukan slip bank');
        return;
      }
      this.currentStep = 2;
    }
  }

  onPrevious(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  onSubmit(): void {
    if (this.currentStep === 2) {
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent: 'Adakah anda pasti ingin hantar maklumat pembayaran ini?',
        nzOnOk: () => {
          this.submitPayment();
        }
      });
    }
  }

  submitPayment(): void {
    this.loadingState = true;
    
    const paymentData = {
      paymentMethod: this.paymentMethod,
      bankSlipReference: this.paymentForm.get('bankSlipReference')?.value,
      amount: this.paymentForm.get('amount')?.value,
      notes: this.paymentForm.get('notes')?.value,
      selectedDocuments: this.selectedDocuments.map(doc => doc.id),
      paymentReceiptFile: this.paymentReceiptFile,
      supportingDocFile: this.supportingDocFile,
      bankDetails: this.bankDetails
    };

    console.log('Payment data:', paymentData);

    // Mock API call - replace with actual service
    setTimeout(() => {
      this.loadingState = false;
      this.message.success('Maklumat pembayaran telah dihantar dengan jayanya');
      this.router.navigate(['/dashboard/advertisement_revenue/payment-overview'], {
        queryParams: { submitted: 'true' }
      });
    }, 2000);
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/payment-overview']);
  }

  formatCurrency(amount: number): string {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  }

  getTotalAmount(): number {
    return this.selectedDocuments.reduce((sum, doc) => sum + doc.outstandingAmount, 0);
  }
}
