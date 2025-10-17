import { Component } from '@angular/core';
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../components/list-table/list-table.component';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { RefundApiService } from '../../../../services/refundApi/refund-api.service';

@Component({
  selector: 'app-refund-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ListTableComponent,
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
  ],
  templateUrl: './refund-list.component.html',
  styleUrl: './refund-list.component.scss',
})
export class RefundListComponent {
  filterForm!: FormGroup;
      userTypeId = localStorage.getItem('user_role');
  userId = localStorage.getItem('user_id');
  role = 1;
  packageId: any = '';
  selectedGroup: any | null = null;
  isFilterVisible = false;
  loadingState = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private route: ActivatedRoute,
    private refundApi: RefundApiService
  ) {
    this.filterForm = this.fb.group({
      mediaType: [null],
      clientNo: [null],
      clientName: [null],
    });
  }

  /** 🧩 Role Initialization (mocked for static demo) */
  ngOnInit() {
    // You can replace this with localStorage.getItem('user_role')
    this.initializeUserType();

    this.setListGroupByRole();
    this.setTableHeadersByRole();
    this.getRefundList();
  }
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
  /** 🧩 Tabs based on Role */
  listGroup: { value: number | null; label: string }[] = [];
  setListGroupByRole() {
    if (this.role === 1) {
      this.listGroup = [
        { value: null, label: 'Semua' },
        { value: 1, label: 'Belum Selesai' },
        { value: 2, label: 'Selesai' },
      ];
    } else if (this.role === 4 || this.role === 5) {
      this.listGroup = [
        { value: null, label: 'Semua' },
        { value: 1, label: 'Semakan BPP' },
        { value: 2, label: 'Semakan Agensi' },
      ];
    } else {
      this.listGroup = [{ value: null, label: 'Semua' }];
    }
    this.selectedGroup = this.listGroup[0].label;
  }

  /** 🧩 Table Headers (dynamic by role) */
  tableHeaders: TableHeader[] = [];
  setTableHeadersByRole() {
    if ([2, 3].includes(this.role)) {
      // Client
      this.tableHeaders = [
        { title: 'Bil', key: 'no' },
        { title: 'No. Resit', key: 'noReceipt' },
        { title: 'Tarikh Resit', key: 'dateOfReceipt' },
        { title: 'Jenis Bayaran', key: 'paymentType' },
        { title: 'Jumlah Resit', key: 'totalReceipts' },
        { title: 'Baki Resit', key: 'receiptBalance' },
      ];
    } else if (this.role === 1) {
      // Provider
      this.tableHeaders = [
        { title: 'No.', key: 'no' },
        { title: 'No. Resit', key: 'noReceipt' },
        { title: 'Tarikh Resit', key: 'dateOfReceipt' },
        { title: 'Kod Klien / Agensi', key: 'clientCode' },
        { title: 'Nama Klien / Agensi', key: 'clientName' },
        { title: 'Jumlah Dokumen', key: 'totalDocuments' },
        { title: 'Jumlah Bayaran', key: 'totalPayments' },
        { title: 'No. Rujukan', key: 'referenceNo' },
        { title: 'Tarikh Rujukan', key: 'referenceDate' },
        { title: 'Status', key: 'statusDesc' },
      ];
    } else if ([4, 5].includes(this.role)) {
      // BPP / Approver
      this.tableHeaders = [
        { title: 'No', key: 'no' },
        { title: 'No. Klien', key: 'noClient' },
        { title: 'Nama Klien / Agensi', key: 'clientName' },
        { title: 'No. Resit', key: 'noReceipt' },
        { title: 'Tarikh Resit', key: 'dateOfReceipt' },
        { title: 'Jenis Bayaran', key: 'paymentType' },
        { title: 'Jumlah Resit', key: 'totalReceipts' },
        { title: 'Penggunaan', key: 'usage' },
        { title: 'Baki Resit', key: 'receiptBalance' },
        { title: 'Status', key: 'statusDesc' },
      ];
    }

    // Common Action column
    this.rowActions = [
      {
        label: 'Lihat',
        icon: 'eye',
        callback: (row: any) => this.viewRefund(row),
      },
    ];
  }

  /** 🧩 Static Table Data */
  listData: any[] = [];

  /** 🧩 Table Config */
  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: true,
    chipsColor: {
      statusDesc: {
        'Semakan BPP': '#F7BE13',
        'Semakan Agensi': '#6A1B9A',
      },
    },
    chipsBackground: {
      statusDesc: {
        'Semakan BPP': '#FFF7DE',
        'Semakan Agensi': '#EDE7F6',
      },
    },
    total: 0,
  };

  rowActions: any[] = [];

  /** 🧩 Handlers */
  onGroupChange(value: string | null) {
    console.log('Group changed to:', value);
    this.selectedGroup = value;
    this.getRefundList();
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    console.log('Table Params Changed:', params);
  }

  onTableSearchChange(keyword: string) {
    console.log('Searching for:', keyword);
  }

  viewRefund(row: any) {
    
    console.log('Viewing refund:', row);
    this.router.navigate(['/dashboard/credit_adjustment/refund/receipt_infromation', row.no]);
  }

  toggleFilterDropdown() {
    this.isFilterVisible = !this.isFilterVisible;
  }

  closeFilterDropdown() {
    this.isFilterVisible = false;
  }

  resetFilters() {
    this.filterForm.reset();
    this.getRefundList();
  }

  applyFilters() {
    const values = this.filterForm.value;
    console.log('Applied Filters:', values);
    this.getRefundList();
  }

  buildApiParams(): any {
    const values = this.filterForm.value;
    const params: any = {
      pageSize: this.tableProperties.pageSize,
      pageNumber: this.tableProperties.pageIndex,
    };

    if (values.mediaType) params.mediaType = values.mediaType;
    if (values.clientNo) params.clientNo = values.clientNo;
    if (values.clientName) params.clientName = values.clientName;

    if (values.search && values.search.trim() !== '') {
      params.search = values.search.trim();
    }

    console.log('Built Refund API Params:', params);
    return params;
  }

  getRefundList(params?: any) {
    this.loadingState = true;

    const apiParams = params || this.buildApiParams();

    this.refundApi.getRefundList(apiParams).subscribe({
      next: (res: any) => {
        if (res?.data && Array.isArray(res.data)) {
          this.listData = res.data.map((item: any, index: number) => ({
            no: index + 1 + ((apiParams.pageNumber - 1) * apiParams.pageSize),
            noClient: item.client_no || '-',
            clientName: item.client_name || '-',
            noReceipt: item.receipt_no || '-',
            dateOfReceipt: item.date_of_receipt || '-',
            paymentType: item.payment_type || '-',
            totalReceipts: item.total_receipts || '-',
            usage: item.usage || '-',
            receiptBalance: item.receipt_balance || '-',
            clientCode: item.client_code || '-',
            totalDocuments: item.total_documents || '-',
            totalPayments: item.total_payments || '-',
            referenceNo: item.reference_no || '-',
            referenceDate: item.reference_date || '-',
            statusDesc: item.status_desc || '-',
          }));
          this.tableProperties.total = res.totalRecords || 0;
        } else {
          this.listData = [];
          this.tableProperties.total = 0;
        }

        this.loadingState = false;
      },
      error: (err) => {
        console.error('Error fetching refund list:', err);
        this.listData = [];
        this.loadingState = false;
      },
    });
  }
}
