import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzUploadModule, NzUploadFile } from 'ng-zorro-antd/upload';

interface ReceiptData {
  receiptNumber: string;
  receiptDate: string;
  clientCode: string;
  clientName: string;
  referenceNumber: string;
  paymentType: string;
  receiptType: string;
  amount: number;
  notes: string;
  proofOfPayment: string;
}

@Component({
  selector: 'app-receipt-creation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzDatePickerModule,
    NzIconModule,
    NzModalModule,
    NzCardModule,
    NzDividerModule,
    NzDescriptionsModule,
    NzSpinModule,
    NzUploadModule
  ],
  templateUrl: './receipt-creation.component.html',
  styleUrls: ['./receipt-creation.component.scss']
})
export class ReceiptCreationComponent implements OnInit {
  
  roleId: any = localStorage.getItem('user_role');
  loadingState = false;
  
  // Form data
  receiptForm!: FormGroup;
  receiptData: ReceiptData | null = null;
  
  // Receipt type options
  receiptTypeOptions = [
    { label: 'Resit Rasmi', value: 'official' },
    { label: 'Resit Sementara', value: 'temporary' },
    { label: 'Resit Pembayaran Pendahuluan', value: 'advance' },
    { label: 'Resit Pembayaran Separuh', value: 'partial' }
  ];

  // File upload
  proofOfPaymentFile: NzUploadFile | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadReceiptData();
  }

  initializeForm(): void {
    this.receiptForm = this.fb.group({
      receiptNumber: [{ value: '-', disabled: true }],
      receiptDate: [new Date(), [Validators.required]],
      clientCode: [{ value: '', disabled: true }],
      clientName: [{ value: '', disabled: true }],
      referenceNumber: [{ value: '', disabled: true }],
      paymentType: [{ value: 'Manual', disabled: true }],
      receiptType: ['', [Validators.required]],
      amount: [{ value: 0, disabled: true }],
      notes: [''],
      proofOfPayment: ['']
    });
  }

  loadReceiptData(): void {
    const queryParams = this.route.snapshot.queryParams;
    
    if (queryParams['paymentId']) {
      // Load data from payment transaction
      this.receiptData = {
        receiptNumber: '-', // Will be auto-generated
        receiptDate: new Date().toISOString().split('T')[0],
        clientCode: queryParams['clientCode'] || '',
        clientName: queryParams['clientName'] || '',
        referenceNumber: queryParams['referenceNumber'] || '',
        paymentType: 'Manual',
        receiptType: '',
        amount: parseFloat(queryParams['paymentAmount']) || 0,
        notes: '',
        proofOfPayment: ''
      };

      this.receiptForm.patchValue({
        clientCode: this.receiptData.clientCode,
        clientName: this.receiptData.clientName,
        referenceNumber: this.receiptData.referenceNumber,
        paymentType: this.receiptData.paymentType,
        amount: this.receiptData.amount,
        receiptDate: new Date(this.receiptData.receiptDate)
      });
    } else {
      // Manual receipt creation
      this.receiptData = {
        receiptNumber: '-',
        receiptDate: new Date().toISOString().split('T')[0],
        clientCode: '',
        clientName: '',
        referenceNumber: '',
        paymentType: 'Manual',
        receiptType: '',
        amount: 0,
        notes: '',
        proofOfPayment: ''
      };
    }
  }

  onReceiptTypeChange(value: string): void {
    this.receiptForm.patchValue({ receiptType: value });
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

  handleProofOfPaymentChange = (info: { file: NzUploadFile }): void => {
    if (info.file.status === 'done') {
      this.proofOfPaymentFile = info.file;
      this.message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      this.message.error(`${info.file.name} file upload failed.`);
    }
  };

  onViewProofOfPayment(): void {
    if (this.proofOfPaymentFile) {
      // Open file in new tab or modal
      window.open(this.proofOfPaymentFile.url || '#', '_blank');
    }
  }

  onSave(): void {
    if (this.receiptForm.valid) {
      this.modal.confirm({
        nzTitle: 'Simpan Resit',
        nzContent: 'Adakah anda pasti ingin simpan maklumat resit ini?',
        nzOnOk: () => {
          this.saveReceipt();
        }
      });
    } else {
      this.message.error('Sila lengkapkan semua maklumat yang diperlukan');
    }
  }

  saveReceipt(): void {
    this.loadingState = true;
    
    const receiptData = {
      ...this.receiptForm.value,
      receiptNumber: this.generateReceiptNumber(),
      proofOfPaymentFile: this.proofOfPaymentFile,
      createdBy: localStorage.getItem('user_id'),
      createdAt: new Date().toISOString()
    };

    console.log('Receipt data:', receiptData);

    // Mock API call - replace with actual service
    setTimeout(() => {
      this.loadingState = false;
      this.message.success('Resit telah disimpan dengan jayanya');
      this.router.navigate(['/dashboard/receipt/management'], {
        queryParams: { saved: 'true' }
      });
    }, 2000);
  }

  generateReceiptNumber(): string {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    return `R${timestamp}${random}`;
  }

  onCancel(): void {
    this.router.navigate(['/dashboard/receipt/management']);
  }

  formatCurrency(amount: number): string {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  }

  getTotalPaidAmount(): number {
    return this.receiptForm.get('amount')?.value || 0;
  }
}
