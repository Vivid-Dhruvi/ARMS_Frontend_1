import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzSegmentedModule } from 'ng-zorro-antd/segmented';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpinModule } from 'ng-zorro-antd/spin';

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
  selected: boolean;
}

@Component({
  selector: 'app-payment-overview',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzTableModule,
    NzButtonModule,
    NzCheckboxModule,
    NzInputModule,
    NzIconModule,
    NzModalModule,
    NzSegmentedModule,
    NzCardModule,
    NzDividerModule,
    NzTagModule,
    NzSpinModule
  ],
  templateUrl: './payment-overview.component.html',
  styleUrls: ['./payment-overview.component.scss']
})
export class PaymentOverviewComponent implements OnInit {
  
  roleId: any = localStorage.getItem('user_role');
  loadingState = false;
  
  // Filter options
  documentTypeFilter = 'Semua'; // Semua, Invois, Penalti, Nota Debit
  documentTypeOptions = [
    { label: 'Semua', value: 'Semua' },
    { label: 'Invois', value: 'Invois' },
    { label: 'Penalti', value: 'Penalti' },
    { label: 'Nota Debit', value: 'Nota Debit' }
  ];

  // Table data
  listData: PaymentDocument[] = [];
  selectedDocuments: PaymentDocument[] = [];
  totalAmountDue = 0;

  // Table properties
  tableProperties = {
    total: 0,
    pageIndex: 1,
    pageSize: 10,
    loading: false
  };

  constructor(
    private router: Router,
    private modal: NzModalService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.loadPaymentDocuments();
  }

  loadPaymentDocuments(): void {
    this.loadingState = true;
    
    // Mock data - replace with actual API call
    const mockData: PaymentDocument[] = [
      {
        id: 1,
        documentNo: 'D-12345',
        date: '31 Jul 2025',
        documentType: 'Invois',
        channel: 'AI FM',
        broadcastMonth: 'Ogos 2025',
        invoiceAmount: 1200,
        outstandingAmount: 1200,
        status: 'Belum Bayar',
        selected: false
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
        status: 'Belum Bayar',
        selected: false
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
        status: 'Belum Bayar',
        selected: false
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
        status: 'Belum Bayar',
        selected: false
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
        status: 'Belum Bayar',
        selected: false
      }
    ];

    // Filter data based on document type
    let filteredData = mockData;
    if (this.documentTypeFilter !== 'Semua') {
      filteredData = mockData.filter(doc => doc.documentType === this.documentTypeFilter);
    }

    this.listData = filteredData;
    this.tableProperties.total = filteredData.length;
    this.loadingState = false;
  }

  onDocumentTypeFilterChange(value: string): void {
    this.documentTypeFilter = value;
    this.loadPaymentDocuments();
  }

  onDocumentSelect(document: PaymentDocument, checked: boolean): void {
    document.selected = checked;
    
    if (checked) {
      this.selectedDocuments.push(document);
    } else {
      this.selectedDocuments = this.selectedDocuments.filter(doc => doc.id !== document.id);
    }
    
    this.calculateTotalAmount();
  }

  onSelectAll(checked: boolean): void {
    this.listData.forEach(doc => {
      doc.selected = checked;
    });
    
    if (checked) {
      this.selectedDocuments = [...this.listData];
    } else {
      this.selectedDocuments = [];
    }
    
    this.calculateTotalAmount();
  }

  calculateTotalAmount(): void {
    this.totalAmountDue = this.selectedDocuments.reduce((total, doc) => {
      return total + doc.outstandingAmount;
    }, 0);
  }

  onPay(): void {
    if (this.selectedDocuments.length === 0) {
      this.message.warning('Sila pilih sekurang-kurangnya satu dokumen untuk dibayar');
      return;
    }

    // Navigate to payment information page with selected documents
    const selectedIds = this.selectedDocuments.map(doc => doc.id);
    this.router.navigate(['/dashboard/advertisement_revenue/payment-info'], {
      queryParams: { selectedDocuments: selectedIds.join(',') }
    });
  }

  onAdvancePayment(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/payment-info'], {
      queryParams: { type: 'advance' }
    });
  }

  onDocumentClick(document: PaymentDocument): void {
    // Navigate to document detail page
    this.router.navigate(['/dashboard/advertisement_revenue/invoice/detail', document.id]);
  }

  formatCurrency(amount: number): string {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Belum Bayar':
        return 'error';
      case 'Sudah Bayar':
        return 'success';
      case 'Partial Bayar':
        return 'warning';
      default:
        return 'default';
    }
  }

  onTableQueryParamsChange(params: NzTableQueryParams): void {
    this.tableProperties.pageIndex = params.pageIndex;
    this.tableProperties.pageSize = params.pageSize;
    // Implement pagination logic here
  }
}
