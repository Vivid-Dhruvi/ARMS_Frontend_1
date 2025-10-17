import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { InvoiceapiService } from '../../../../services/invoice-api-service/invoiveapi.service';
import { NzCardComponent } from "ng-zorro-antd/card";
import { NzDescriptionsComponent } from "../../../../../../node_modules/ng-zorro-antd/descriptions/descriptions.component";
import { NzDescriptionsItemComponent } from "../../../../../../node_modules/ng-zorro-antd/descriptions/descriptions-item.component";

@Component({
  selector: 'app-create-invoice',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzButtonModule,
    NzInputModule,
    NzDatePickerModule,
    NzSelectModule,
    NzTableModule,
    NzIconModule,
    NzModalModule,
    NzCardComponent,
    NzDescriptionsComponent,
    NzDescriptionsItemComponent
],
  templateUrl: './create-invoice.component.html',
  styleUrl: './create-invoice.component.scss'
})
export class CreateInvoiceComponent implements OnInit {
  
  invoiceForm!: FormGroup;
  approvedProformas: any[] = [];
  loading = false;
  selectedProforma: any = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private invoiceService: InvoiceapiService,
    private modal: NzModalService,
    private message: NzMessageService
  ) {
    this.invoiceForm = this.fb.group({
      proformaId: ['', Validators.required],
      bulan_siaran: ['', Validators.required],
      invoice_date: ['', Validators.required],
      due_date: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.loadApprovedProformas();
  }

  loadApprovedProformas() {
    this.loading = true;
    this.invoiceService.getApprovedProformas().subscribe({
      next: (response: any) => {
        this.approvedProformas = response.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading approved proformas:', err);
        this.message.error('Error loading approved proformas');
        this.loading = false;
      }
    });
  }

  onProformaSelect(proformaId: string) {
    this.selectedProforma = this.approvedProformas.find(p => p.id == proformaId);
    if (this.selectedProforma) {
      // Auto-fill form with proforma data
      this.invoiceForm.patchValue({
        bulan_siaran: this.selectedProforma.bulan_siaran || '',
        invoice_date: new Date(),
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });
    }
  }

  onSubmit() {
    if (this.invoiceForm.valid) {
      const formData = this.invoiceForm.value;
      
      this.modal.confirm({
        nzTitle: 'Confirm Invoice Creation',
        nzContent: `Are you sure you want to create an invoice from proforma ${this.selectedProforma?.proforma_no}?`,
        nzOkText: 'Create Invoice',
        nzCancelText: 'Cancel',
        nzOnOk: () => {
          this.createInvoice(formData);
        }
      });
    } else {
      this.message.error('Please fill in all required fields');
    }
  }

  createInvoice(formData: any) {
    this.loading = true;
    this.invoiceService.createInvoiceFromProforma(formData.proformaId, formData).subscribe({
      next: (response: any) => {
        this.message.success('Invoice created successfully');
        this.router.navigate(['/dashboard/revenue/invoice']);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error creating invoice:', err);
        this.message.error(err.error?.message || 'Error creating invoice');
        this.loading = false;
      }
    });
  }

  onCancel() {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 2
    }).format(amount);
  }
}
