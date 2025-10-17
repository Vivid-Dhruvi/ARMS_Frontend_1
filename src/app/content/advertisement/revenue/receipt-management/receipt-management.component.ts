import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';

interface PaymentTransaction {
  id: number;
  receiptNumber: string;
  receiptDate: string;
  clientCode: string;
  clientName: string;
  documentAmount: number;
  paymentAmount: number;
  referenceNumber: string;
  referenceDate: string;
  status: string;
}

@Component({
  selector: 'app-receipt-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzButtonModule,
    NzInputModule,
    NzIconModule,
    NzModalModule,
    NzCardModule,
    NzTagModule,
    NzSpinModule,
    NzTooltipModule
  ],
  templateUrl: './receipt-management.component.html',
  styleUrls: ['./receipt-management.component.scss']
})
export class ReceiptManagementComponent implements OnInit {
  
  roleId: any = localStorage.getItem('user_role');
  loadingState = false;
  
  // Search and filter
  searchKeyword = '';
  
  // Table data
  listData: PaymentTransaction[] = [];
  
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
    this.loadPaymentTransactions();
  }

  loadPaymentTransactions(): void {
    this.loadingState = true;
    
    // Mock data - replace with actual API call
    const mockData: PaymentTransaction[] = [
      {
        id: 1,
        receiptNumber: '-',
        receiptDate: '-',
        clientCode: 'A2345',
        clientName: 'Media Kreatif Sdn.Bhd',
        documentAmount: 0,
        paymentAmount: 4795,
        referenceNumber: '48201020A2345',
        referenceDate: '16 Jul',
        status: 'Terima Bayaran'
      },
      {
        id: 2,
        receiptNumber: '-',
        receiptDate: '-',
        clientCode: 'K1234',
        clientName: 'Healthy Fit Sdn.Bhd',
        documentAmount: 4795,
        paymentAmount: 4795,
        referenceNumber: '48201020A2332',
        referenceDate: '16 Jul',
        status: 'Terima Bayaran'
      },
      {
        id: 3,
        receiptNumber: '-',
        receiptDate: '-',
        clientCode: 'L1234',
        clientName: 'D\'bakery',
        documentAmount: 0,
        paymentAmount: 2000,
        referenceNumber: '48201020A2334',
        referenceDate: '15 Jul',
        status: 'Terima Bayaran'
      },
      {
        id: 4,
        receiptNumber: '-',
        receiptDate: '-',
        clientCode: 'A2345',
        clientName: 'Mega Kreatif Sdn.Bhd',
        documentAmount: 12500,
        paymentAmount: 2500,
        referenceNumber: '48201020A2323',
        referenceDate: '14 Jul',
        status: 'Terima Bayaran'
      },
      {
        id: 5,
        receiptNumber: '-',
        receiptDate: '-',
        clientCode: 'K3456',
        clientName: 'Kementrian Komunikasi',
        documentAmount: 1200,
        paymentAmount: 200,
        referenceNumber: '48201020A2312',
        referenceDate: '13 Jul',
        status: 'Terima Bayaran'
      }
    ];

    // Filter by search keyword
    let filteredData = mockData;
    if (this.searchKeyword.trim()) {
      const keyword = this.searchKeyword.toLowerCase();
      filteredData = mockData.filter(item => 
        item.clientName.toLowerCase().includes(keyword) ||
        item.clientCode.toLowerCase().includes(keyword) ||
        item.referenceNumber.toLowerCase().includes(keyword)
      );
    }

    this.listData = filteredData;
    this.tableProperties.total = filteredData.length;
    this.loadingState = false;
  }

  onSearch(): void {
    this.loadPaymentTransactions();
  }

  onSearchClear(): void {
    this.searchKeyword = '';
    this.loadPaymentTransactions();
  }

  onCreateManualReceipt(): void {
    this.router.navigate(['/dashboard/receipt/create-manual']);
  }

  onCreateReceipt(transaction: PaymentTransaction): void {
    this.modal.confirm({
      nzTitle: 'Cipta Resit',
      nzContent: `Adakah anda pasti ingin cipta resit untuk pembayaran ${transaction.referenceNumber}?`,
      nzOnOk: () => {
        this.router.navigate(['/dashboard/receipt/create'], {
          queryParams: { 
            paymentId: transaction.id,
            referenceNumber: transaction.referenceNumber,
            clientCode: transaction.clientCode,
            clientName: transaction.clientName,
            paymentAmount: transaction.paymentAmount
          }
        });
      }
    });
  }

  onViewReceipt(transaction: PaymentTransaction): void {
    if (transaction.receiptNumber && transaction.receiptNumber !== '-') {
      this.router.navigate(['/dashboard/receipt/view', transaction.receiptNumber]);
    } else {
      this.message.warning('Resit belum dicipta untuk pembayaran ini');
    }
  }

  onTableQueryParamsChange(params: NzTableQueryParams): void {
    this.tableProperties.pageIndex = params.pageIndex;
    this.tableProperties.pageSize = params.pageSize;
    // Implement pagination logic here
  }

  formatCurrency(amount: number): string {
    if (amount === 0) return '-';
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Terima Bayaran':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Failed':
        return 'error';
      default:
        return 'default';
    }
  }

  canCreateReceipt(transaction: PaymentTransaction): boolean {
    return transaction.status === 'Terima Bayaran' && 
           (transaction.receiptNumber === '-' || !transaction.receiptNumber);
  }
}
