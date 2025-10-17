import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ReceiptsApiService } from '../../../../../services/receipts-api/receipts-api.service';

@Component({
  selector: 'app-edit-receipt',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzDatePickerModule
  ],
  templateUrl: './edit-receipt.component.html',
  styleUrls: ['./edit-receipt.component.css']
})
export class EditReceiptComponent implements OnInit {
  receiptForm!: FormGroup;
  loading = false;
  isEdit = false;
  receiptId: string | null = null;
  receiptData: any = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private receiptsApi: ReceiptsApiService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.receiptId = this.route.snapshot.paramMap.get('id');
    this.receiptData = history.state?.data;
    this.initForm();
    
    if (this.receiptId && this.receiptId !== 'new') {
      this.loadReceiptData();
    }
  }

  initForm() {
    this.receiptForm = this.fb.group({
      invoice_no: ['', [Validators.required]],
      receipt_date: [new Date(), [Validators.required]],
      document_type: ['', [Validators.required]],
      channel: ['', [Validators.required]],
      broadcast_month: ['', [Validators.required]],
      invoice_total: [0, [Validators.required]],
      arrears: [0],
      client_code: ['', [Validators.required]],
      client_name: ['', [Validators.required]],
      payment_type: ['', [Validators.required]],
      payment_amount: [0, [Validators.required]],
      status: ['issued']
    });

    if (this.receiptData) {
      this.receiptForm.patchValue(this.receiptData);
    }
  }

  loadReceiptData() {
    if (this.receiptId) {
      this.receiptsApi.getReceipt(this.receiptId).subscribe({
        next: (data) => {
          this.receiptForm.patchValue(data);
        },
        error: (error) => {
          this.message.error('Ralat semasa memuatkan data');
        }
      });
    }
  }

  enableEdit() {
    this.isEdit = true;
  }

  onSubmit() {
    if (this.receiptForm.valid && this.receiptId) {
      this.loading = true;
      const formData = this.receiptForm.value;
      
      this.receiptsApi.updateReceipt(this.receiptId, formData).subscribe({
        next: (response) => {
          this.message.success('Data berjaya dikemaskini');
          this.isEdit = false;
          this.loading = false;
        },
        error: (error) => {
          this.message.error('Ralat semasa mengemaskini data');
          this.loading = false;
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/dashboard/advertisement_revenue/reminder']);
  }
}