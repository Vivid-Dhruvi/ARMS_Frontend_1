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
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { InvoiceapiService } from '../../../../services/invoice-api-service/invoiveapi.service';

@Component({
  selector: 'app-invoice-booking',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzCheckboxModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzRadioModule,
    NzSelectModule,
    ListTableComponent,
  ],
  templateUrl: './invoice-booking.component.html',
  styleUrl: './invoice-booking.component.scss'
})
export class InvoiceBookingComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private invoiceApiService: InvoiceapiService
  ) {}

  userTypeId: string = '1';
  filterForm!: FormGroup;
  
  // Filter modal properties
  showFilterModal = false;
  filters: any = {
    media_type: '',
    client_id: '',
    client_name: '',
    status: '',
    date_from: '',
    date_to: ''
  };

  filterOptions: any = {
    media_types: [],
    clients: [],
    statuses: []
  };

  // Table properties
  tableProperties: TableProperties = {
    total: 0,
    pageSize: 15,
    pageIndex: 1,
    bordered: true,
    size: 'middle'
  };

  loading = false;

  pagination: any = {
    current_page: 1,
    per_page: 15,
    total: 0
  };

  tableHeaders: TableHeader[] = [
    { title: 'Bil', key: 'bill', sortable: false, filterable: false },
    { title: 'Jenis Media', key: 'media_type', sortable: true, filterable: true },
    { title: 'No. Klien / Agensi', key: 'client_code', sortable: true, filterable: true },
    { title: 'Nama Klien / Agensi', key: 'client_name', sortable: true, filterable: true },
    { title: 'Bulan Siaran', key: 'broadcast_month', sortable: true, filterable: true },
    { title: 'No. Kontrak', key: 'contract_no', sortable: true, filterable: true },
    { title: 'Jumlah (RM)', key: 'total_amount', sortable: true, filterable: true },
    { title: 'Status', key: 'status', sortable: true, filterable: true },
    { title: 'Tindakan', key: 'action', sortable: false, filterable: false }
  ];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.viewBookingInfo(row),
    },
  ];

  listData: any[] = [];

  ngOnInit() {
    this.filterForm = this.fb.group({
      media_type: [''],
      client_id: [''],
      client_name: [''],
      status: [''],
      date_from: [''],
      date_to: ['']
    });

    this.loadData();
    this.loadFilterOptions();
  }

  loadData() {
    this.loading = true;
    const params = this.buildFilterParams();
    
    this.invoiceApiService.getInvoiceBooking(params).subscribe({
      next: (response) => {
        if (response.success) {
          this.listData = response.data.map((item: any, index: number) => ({
            id: item.id,
            bill: (this.pagination.current_page - 1) * this.pagination.per_page + index + 1,
            media_type: item.media_type?.name_malay || '-',
            client_code: item.client?.code || '-',
            client_name: item.client?.name || '-',
            broadcast_month: item.bulan_siaran || '-',
            contract_no: item.contract_no || '-',
            total_amount: this.formatCurrency(item.total_amount),
            status: item.status_malay || item.status || '-',
            action: 'Lihat'
          }));
          
          this.pagination = response.pagination || {};
          this.tableProperties.total = response.pagination?.total || 0;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading booking info:', error);
        this.loading = false;
      }
    });
  }

  loadFilterOptions() {
    this.invoiceApiService.getInvoiceBookingFilterOptions().subscribe({
      next: (response) => {
        if (response.success) {
          this.filterOptions = response.data || {};
        }
      },
      error: (error) => {
        console.error('Error loading filter options:', error);
      }
    });
  }

  buildFilterParams(): any {
    const params: any = {};
    
    if (this.filters.media_type) {
      params.media_type = this.filters.media_type;
    }
    if (this.filters.client_id) {
      params.client_id = this.filters.client_id;
    }
    if (this.filters.client_name) {
      params.client_name = this.filters.client_name;
    }
    if (this.filters.status) {
      params.status = this.filters.status;
    }
    if (this.filters.date_from) {
      params.date_from = this.filters.date_from;
    }
    if (this.filters.date_to) {
      params.date_to = this.filters.date_to;
    }
    if (this.pagination?.per_page) {
      params.per_page = this.pagination.per_page;
    }
    if (this.pagination?.current_page) {
      params.page = this.pagination.current_page;
    }
    
    return params;
  }

  showFilter() {
    this.showFilterModal = true;
  }

  resetFilters() {
    this.filters = {
      media_type: '',
      client_id: '',
      client_name: '',
      status: '',
      date_from: '',
      date_to: ''
    };
    this.filterForm.reset();
    this.applyFilters();
  }

  applyFilters() {
    this.pagination.current_page = 1;
    this.showFilterModal = false;
    this.loadData();
  }

  onMediaTypeChange() {
    this.filters.client_id = '';
    this.filters.client_name = '';
  }

  onClientIdChange() {
    this.filters.client_name = '';
  }

  onClientNameChange() {
    this.filters.client_id = '';
  }

  viewBookingInfo(row: any) {
    // Navigate to invoice creation from this booking info
    this.router.navigate(['/dashboard/advertisement_revenue/invoice/create'], {
      queryParams: { booking_id: row.id }
    });
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.pagination.current_page = params.pageIndex;
    this.pagination.per_page = params.pageSize;
    this.loadData();
  }

  formatCurrency(amount: number): string {
    if (amount === null || amount === undefined) {
      return 'RM 0.00';
    }
    return 'RM ' + amount.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}
