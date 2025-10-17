import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ReceiptsApiService } from '../../../../../services/receipts-api/receipts-api.service';

@Component({
  selector: 'app-advance-payment',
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
  templateUrl: './advance-payment.component.html',
  styleUrls: ['./advance-payment.component.css']
})
export class AdvancePaymentComponent implements OnInit {
  advancePaymentForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private receiptsApi: ReceiptsApiService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.advancePaymentForm = this.fb.group({
      invoice_no: ['', [Validators.required]],
      receipt_date: [new Date(), [Validators.required]],
      document_type: ['Advance Payment', [Validators.required]],
      channel: ['', [Validators.required]],
      broadcast_month: ['', [Validators.required]],
      invoice_total: [0, [Validators.required, Validators.min(0)]],
      arrears: [0],
      client_code: ['', [Validators.required]],
      client_name: ['', [Validators.required]],
      payment_type: ['', [Validators.required]],
      payment_amount: [0, [Validators.required, Validators.min(0)]],
      status: ['issued'],
      is_online_payment: [true],
      is_manual_payment: [false]
    });
  }

  onSubmit() {
    if (this.advancePaymentForm.valid) {
      this.loading = true;
      const formData = this.advancePaymentForm.value;
      
      this.receiptsApi.createReceipt(formData).subscribe({
        next: (response) => {
          this.message.success('Bayaran pendiahuluan berjaya disimpan');
          this.router.navigate(['/dashboard/advertisement_revenue/reminder']);
        },
        error: (error) => {
          this.message.error('Ralat semasa menyimpan data');
          this.loading = false;
        }
      });
    } else {
      Object.values(this.advancePaymentForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/dashboard/advertisement_revenue/reminder']);
  }
}