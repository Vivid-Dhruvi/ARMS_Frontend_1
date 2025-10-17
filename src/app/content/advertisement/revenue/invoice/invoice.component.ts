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
import { filter } from 'rxjs';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzMessageService } from 'ng-zorro-antd/message';
import { StepsProperties } from '../../../../components/steps/steps.component';
import { InvoiceapiService } from '../../../../services/invoice-api-service/invoiveapi.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-invoice',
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
    NzImageModule,
    NzRadioModule,
    ListTableComponent,
    NzDescriptionsModule
  ],
  templateUrl: './invoice.component.html',
  styleUrl: './invoice.component.scss'
})
export class InvoiceComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private invoiceApiService: InvoiceapiService,
    private message: NzMessageService,
    private http: HttpClient
  ) { }

  roleId: any = localStorage.getItem('user_role');
  userTypeId: any = localStorage.getItem('user_type');
  tableHeaders: TableHeader[] = [];
  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  showFilterModal: boolean = false;
  listData1: any[] = [];
  listData2: any[] = [];
  invoiceId: any = null; // For navigation like proforma

  // Table headers for different roles - EXACT SAME AS PROFORMA ADMIN
  adminTableHeaders: TableHeader[] = [
    { title: 'No', key: 'no', sortable: true, filterable: false, chips: false, link: true, linkKey: 'id' },
    { title: 'Jenis Media', key: 'mediatype', sortable: true, filterable: false, chips: true },
    { title: 'Saluran', key: 'Channel', sortable: true, filterable: false, chips: true },
    { title: 'Kod Klien', key: 'clientcode', sortable: true, filterable: false, chips: false },
    { title: 'Nama Klien', key: 'ClientName', sortable: true, filterable: false, chips: false },
    { title: 'Bulan Siaran', key: 'date', sortable: true, filterable: false, chips: true },
    { title: 'Status', key: 'status', sortable: true, filterable: false, chips: false },
  ];

  clientTableHeaders: TableHeader[] = [
    { title: 'No', key: 'bill', sortable: false, filterable: false },
    { title: 'No. Invois', key: 'receiptNo', sortable: true, filterable: true },
    { title: 'Tarikh', key: 'contractNo', sortable: true, filterable: true },
    { title: 'Channel', key: 'channel', sortable: true, filterable: true },
    { title: 'Bulan Siaran', key: 'bulanSiaran', sortable: false, filterable: true },
    { title: 'Jumlah Invois', key: 'jumlahInvois', sortable: true, filterable: false },
    { title: 'Tunggakan', key: 'tunggakan', sortable: true, filterable: false },
    { title: 'Status', key: 'status', sortable: true, filterable: false, chips: true },
  ];

  // Row actions for different roles
  adminRowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.invoiceIdMethod(row.id),
    },
  ];

  clientRowActions = [
    {
      label: 'Semakan',
      icon: 'eye',
      callback: (row: any) => this.SetUserId(row),
    },
    {
      label: 'Cetak',
      icon: 'printer',
      callback: (row: any) => this.printProformaInvoice(row),
    },
  ];

  // Filter properties
  filters = {
    status: '',
    clientId: '',
    clientName: '',
    startDate: '',
    endDate: ''
  };

  filterOptions: any = {
    clients: [],
    statuses: [
      { value: 'pending', label: 'Pending' },
      { value: 'approved', label: 'Approved' },
      { value: 'paid', label: 'Paid' },
      { value: 'overdue', label: 'Overdue' },
      { value: 'cancelled', label: 'Cancelled' }
    ]
  };

  // Filter properties
  // filters = {
  //   status: '',
  //   clientId: '',
  //   clientName: '',
  //   startDate: '',
  //   endDate: ''
  // };

  // filterOptions: any = {
  //   clients: [],
  //   statuses: [
  //     { value: 'pending', label: 'Pending' },
  //     { value: 'approved', label: 'Approved' },
  //     { value: 'paid', label: 'Paid' },
  //     { value: 'overdue', label: 'Overdue' },
  //     { value: 'cancelled', label: 'Cancelled' }
  //   ]
  // };




  listGroup: { value: number | null, label: string }[] = [
    { value: null, label: 'Semua' },
    { value: 1, label: 'Telah Bayar' },
    { value: 2, label: 'Belum Bayar' },
  ];

  months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  years = [2024, 2025, 2026];


  selectedGroup: number | null = null;
  listData: any[] = [];
  step: number = 1;
  platformId: any = '';
  contractId: any = '';
  link?: boolean;

  stepsConfig: StepsProperties = {
    type: 'numbers',
    currentStep: 1,
    direction: 'horizontal',
    size: 'default',
    labelPlacement: 'vertical',
    data: [
      { label: 'Maklumat Permohonan' },
      { label: 'Dokumen Sokongan' },
      { label: 'Pengesahan' },
    ],
    status: [],
    onFinish: () => {
      alert('All steps completed!');
    }
  };

  updateStepStatus(current: number) {
    this.stepsConfig.status = [
      { step: 1, label: current > 1 ? 'finish' : current === 1 ? 'process' : 'wait' },
      { step: 2, label: current > 2 ? 'finish' : current === 2 ? 'process' : 'wait' },
      { step: 3, label: current === 3 ? 'process' : 'wait' },
    ];
  }

  rowActions = [
    {
      label: 'Semakan',
      icon: 'eye',
      callback: (row: any) => this.SetUserId(row),
    },
    {
      label: 'Mohon Pindaan',
      icon: 'edit',
      callback: (row: any) => this.requestAmendment(row),
    },
    // {
    //   label: 'Cetak',
    //   icon: 'printer',
    //   callback: (row: any) => this.printProformaInvoice(row),
    // },
  ];

  TabelRoleBased() {
    if (this.roleId === 'agency') {
      this.tableHeaders = [
        { title: 'No', key: 'bill', sortable: false, filterable: false },
        { title: 'No. Invois', key: 'receiptNo', sortable: true, filterable: true },
        { title: 'Tarikh', key: 'contractNo', sortable: true, filterable: true },
        { title: 'Channel', key: 'channel', sortable: true, filterable: true },
        { title: 'Bulan Siaran', key: 'bulanSiaran', sortable: false, filterable: true },
        { title: 'Jumlah Invois', key: 'jumlahInvois', sortable: true, filterable: false },
        { title: 'Tunggakan', key: 'tunggakan', sortable: true, filterable: false },
        { title: 'Status', key: 'status', sortable: true, filterable: false, chips: true },
      ];
    } else if (this.roleId === 'admin') {
      this.tableHeaders = [
        { title: 'No', key: 'no', sortable: false, filterable: false },
        { title: 'Jenis Media', key: 'mediatype', sortable: true, filterable: true },
        { title: 'Saluran', key: 'Channel', sortable: true, filterable: true },
        { title: 'Kod Klien', key: 'clientcode', sortable: true, filterable: true },
        { title: 'Nama Klien', key: 'ClientName', sortable: false, filterable: true },
        { title: 'Bulan Siaran', key: 'date', sortable: true, filterable: false },
        { title: 'Status', key: 'status', sortable: true, filterable: false, chips: true },
      ];

    }
  }



  tableHeaders1: TableHeader[] = [
    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'Nama Klien', key: 'NamaKlien', sortable: true, filterable: false, link: true, linkKey: 'contractId' },
    { title: 'Tarikh Kontrak', key: 'TarikhKontrak', sortable: true, filterable: false },
    { title: 'Tempoh Kontrak', key: 'TempohKontrak', sortable: true, filterable: false },
    { title: 'Jumlah Kontrak', key: 'JumlahKontrak', sortable: true, filterable: false },
    { title: 'Tempoh Proforma', key: 'TempohProforma', sortable: true, filterable: false },
    { title: 'Jumlah Bulan', key: 'JumlahBulan', sortable: true, filterable: false },
    { title: 'Tindakan', key: 'Tindakan', sortable: true, filterable: false, checkbox: true },
  ];

  tableHeader2: TableHeader[] = [
    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'No.Kontrak', key: 'NoKontrak', sortable: true, filterable: false },
    { title: 'Zon', key: 'Zon', sortable: true, filterable: false },
    { title: 'Saat', key: 'Saat', sortable: true, filterable: false },
    { title: 'Amaun', key: 'Amaun', sortable: true, filterable: false },
  ];

  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: true,
    customButtons: [
      {
        label: 'Penapis',
        type: 'default',
        action: () => this.showFilterModal = true,
      },
    ],
    chipsColor: {
      status: {
        'pending': '#FF8C00',
        'approved': '#1890FF',
        'paid': '#1C6552',
        'overdue': '#DC3545',
        'cancelled': '#6C757D',
        'Belum Bayar': '#DC3545',
        'Telah Bayar': '#1C6552',
      },
    },
    chipsBackground: {
      status: {
        'pending': '#FFF7E6',
        'approved': '#E6F7FF',
        'paid': '#E1F8EE',
        'overdue': '#F8D7DA',
        'cancelled': '#F8F9FA',
        'Belum Bayar': '#F8D7DA',
        'Telah Bayar': '#E1F8EE',
      },
    },
    total: 0
  };

  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {} as any,
  };


  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;



  goToCreateInvoice() {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice/create']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short'
    });
  }

  formatMonth(month: string): string {
    return month;
  }
  printProformaInvoice(row: any) {
    console.log("HI")
  }

  resetFilters() {
    this.filters = {
      status: '',
      clientId: '',
      clientName: '',
      startDate: '',
      endDate: ''
    };
    this.applyFilters();
  }

  applyFilters() {
    // Update filterData with current filter values
    this.filterData.filters = {
      ...this.filterData.filters,
      status: this.filters.status || null,
      client_id: this.filters.clientId || null,
      client_name: this.filters.clientName || null,
      start_date: this.filters.startDate || null,
      end_date: this.filters.endDate || null
    };

    // Reset to first page when applying filters
    this.filterData.pageNumber = 1;
    this.getAdvertisingList();
  }

  onStatusChange() {
    this.applyFilters();
  }

  onClientIdChange() {
    if (this.filters.clientId) {
      this.filters.clientName = '';
    }
    this.applyFilters();
  }

  onClientNameChange() {
    if (this.filters.clientName) {
      this.filters.clientId = '';
    }
    this.applyFilters();
  }

  onDateRangeChange() {
    this.applyFilters();
  }

  onGroupChange(value: number | null) {
    this.filterData.filters = {
      ...this.filterData.filters,
      status: value !== null ? [value] : []
    };

    this.getAdvertisingList();
  }

  async loadFilterOptions() {
    try {
      this.invoiceApiService.getInvoiceFilterOptions().subscribe({
        next: (response: any) => {
          if (response.success) {
            this.filterOptions = response.data || this.filterOptions;
          }
        },
        error: (err) => {
          console.error('Error loading filter options:', err);
          // Keep default filter options
        }
      });
    } catch (error) {
      console.error('Error in loadFilterOptions:', error);
    }
  }

  setTableHeadersBasedOnRole() {
    console.log('🔍 setTableHeadersBasedOnRole called');
    console.log('🔍 this.roleId:', this.roleId);
    console.log('🔍 this.userTypeId:', this.userTypeId);

    // Set table headers and row actions based on user role
    if (this.roleId === 'admin' || this.userTypeId === '1') {
      console.log('🔍 Setting admin headers');
      this.tableHeaders = this.adminTableHeaders;
      this.rowActions = this.adminRowActions;
    } else {
      console.log('🔍 Setting client headers');
      this.tableHeaders = this.clientTableHeaders;
      this.rowActions = this.clientRowActions;
    }

    console.log('🔍 Final tableHeaders:', this.tableHeaders);
    console.log('🔍 Final rowActions:', this.rowActions);
  }

  testAuthentication() {
    console.log('🧪 Testing Authentication...');
    console.log('Current localStorage:', localStorage);
    console.log('Token from localStorage:', localStorage.getItem('token'));

    // Test proforma endpoint directly
    this.http.get(`${environment.apiUrl}/proforma-invoices`).subscribe({
      next: (response) => {
        console.log('✅ Proforma endpoint successful:', response);
      },
      error: (error) => {
        console.log('❌ Proforma endpoint failed:', error);
        console.log('Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url,
          headers: error.headers
        });
      }
    });
  }

  testInvoiceEndpoint() {
    console.log('🧪 Testing Invoice Endpoint...');
    this.invoiceApiService.getInvoice().subscribe({
      next: (response) => {
        console.log('✅ Invoice endpoint successful:', response);
      },
      error: (error) => {
        console.log('❌ Invoice endpoint failed:', error);
        console.log('Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url
        });
      }
    });
  }

  printInvoice(rowOrId: any) {
    // Handle both row object and direct ID
    const invoiceId = typeof rowOrId === 'object' ? rowOrId.id : rowOrId;
    console.log('Printing invoice for ID:', invoiceId);
    // Add print logic here - you can implement actual print functionality
    // For now, just show an alert
    alert(`Printing invoice with ID: ${invoiceId}`);
  }

  async ngOnInit() {
    // Debug authentication status
    console.log('🔍 Authentication Debug:');
    console.log('Token:', localStorage.getItem('token'));
    console.log('User ID:', localStorage.getItem('user_id'));
    console.log('User Role:', localStorage.getItem('user_role'));

    // Test authentication first
    this.testAuthentication();

    // Debug table headers
    console.log('🔍 Table headers debug:');
    console.log('🔍 this.tableHeaders:', this.tableHeaders);
    console.log('🔍 this.roleId:', this.roleId);

    // Make component accessible globally for onclick handlers
    (window as any).invoiceComponent = this;

    // Initialize pagination synchronization
    this.filterData.pageNumber = this.tableProperties.pageIndex ?? 1;
    this.filterData.pageSize = this.tableProperties.pageSize ?? 10;

    this.setTableHeadersBasedOnRole();
    await this.loadFilterOptions();
    await this.getAdvertisingList();
    await this.getInvoiceDetailsList();
    await this.getClientDetailsList();
    this.TabelRoleBased();
    this.printdoc();
    this.updateStepStatus(this.step);
    this.route.paramMap.subscribe((params) => {
      const advertisingId = params.get('advertisingId');
      if (advertisingId) {
        this.SetUserId(advertisingId);
      } else {
        this.resetUserId(false);
      }
    });


  }
  printdoc() {
    if (this.roleId === 'agency') {
      this.rowActions.push({
        label: 'Cetak',
        icon: 'printer',
        callback: (row: any) => this.printProformaInvoice(row),
      });
    }
  }
  SetUserId(row: any, navigate = false) {
    this.invoiceId = row.id;
    this.contractId = '';
    this.formData = row;

    if (navigate) {
      this.router.navigate(['/dashboard/invoice', row.id]);
    }
  }

  /**
   * Navigate to amendment request form for the selected invoice
   */
  requestAmendment(row: any) {
    console.log('🔍 Requesting amendment for invoice:', row);

    // Extract invoice ID from the row data
    const invoiceId = row.bill || row.receiptNo || row.contractId || row.id;

    if (!invoiceId) {
      console.error('❌ No invoice ID found in row data');
      return;
    }

    // Navigate to the amendment request form
    this.router.navigate(['/dashboard/advertisement_revenue/borang-nota-kredit', invoiceId], {
      state: {
        invoiceData: row,
        source: 'invoice_list'
      }
    });
  }

  resetUserId(navigate = true) {
    this.invoiceId = '';
    this.formData = {};
    if (navigate) {
      this.router.navigate(['/dashboard/invoice']);
    }
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1;
    this.getAdvertisingList();
  }
  async getAdvertisingList() {
    try {
      console.log('🔍 getAdvertisingList Debug:');
      console.log('Token:', localStorage.getItem('token'));
      console.log('User ID:', localStorage.getItem('user_id'));
      console.log('User Role:', localStorage.getItem('user_role'));

      // Check if user is admin - show approved packages, otherwise show invoices
      const isAdmin = this.roleId === 'admin' || this.userTypeId === '1';

      if (isAdmin) {
        // Admin: Load approved packages for invoice creation
        console.log('🔍 Loading approved packages for admin');
        this.loadApprovedPackages();
      } else {
        // Client: Load invoices
        console.log('🔍 Loading invoices for client');
        this.loadInvoices();
      }
    } catch (error) {
      console.error('Error in getAdvertisingList:', error);
      this.listData = [];
      this.tableProperties.total = 0;
    }
  }

  loadApprovedPackages() {
    console.log('🔍 loadApprovedPackages called - Loading proforma data for admin');

    // Load proforma list (SAME AS PROFORMA ADMIN TABLE)
    // Using the exact same API as proforma admin
    this.invoiceApiService.getProformaList().subscribe({
      next: (response: any) => {
        console.log('🔍 Proforma List Response:', response);
        console.log('🔍 Response success:', response?.success);
        console.log('🔍 Response data:', response?.data);
        console.log('🔍 Response data length:', response?.data?.length);
        console.log('🔍 FIRST ITEM STRUCTURE:', response?.data?.[0]);
        console.log('🔍 ALL FIELD NAMES IN FIRST ITEM:', response?.data?.[0] ? Object.keys(response.data[0]) : 'No data');

        if (response && response.success && response.data && response.data.length > 0) {
          console.log('🔍 Mapping proforma data...');
          this.listData = response.data.map((item: any, index: number) => {
            console.log(`🔍 Mapping item ${index}:`, item);
            console.log(`🔍 Raw item fields:`, {
              media_type: item.media_type,
              channel: item.channel,
              agency_code: item.agency_code,
              agency_name: item.agency_name,
              receipt_date: item.receipt_date,
              status_malay: item.status_malay
            });

            const baseData: any = {
              no: index + 1,
              id: item.id,
              proformaNo: item.invoice_no || 'N/A',
              date: item.receipt_date || 'N/A',
              mediatype: item.media_type || 'N/A',
              Channel: item.channel === 'N/A' ? 'N/A' : (item.channel || 'N/A'),
              clientcode: item.agency_code || 'N/A', // Handle both number and string
              ClientName: item.agency_name || 'N/A',
              receiptDate: item.receipt_date || 'N/A',
              amount: `RM ${item.total_amount || 0}`,
              status: item.status_malay || item.status || 'Pending',
              statusId: item.status,
              statusDesc: item.status_malay,
            };

            console.log(`🔍 Mapped baseData:`, baseData);
            console.log(`🔍 Mapped item ${index}:`, baseData);
            return baseData;
          });
          this.tableProperties.total = response.pagination?.total || response.total || this.listData.length;
          console.log('✅ Final listData:', this.listData);
          console.log('✅ Total items:', this.tableProperties.total);
          console.log('✅ listData length:', this.listData.length);
          console.log('✅ First item in listData:', this.listData[0]);
          console.log('✅ tableProperties.total:', this.tableProperties.total);
          console.log('✅ tableHeaders:', this.tableHeaders);
          console.log('✅ tableProperties:', this.tableProperties);

          // Force change detection to ensure table updates
          setTimeout(() => {
            console.log('🔍 After timeout - listData:', this.listData);
            console.log('🔍 After timeout - tableHeaders:', this.tableHeaders);
          }, 100);
        } else {
          console.warn('❌ No data returned from proforma API');
          console.warn('❌ Response structure:', {
            hasResponse: !!response,
            hasSuccess: response?.success,
            hasData: !!response?.data,
            dataLength: response?.data?.length
          });
          this.listData = [];
          this.tableProperties.total = 0;
        }
      },
      error: (error) => {
        console.error('❌ Error loading proforma list:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        console.error('❌ Full error:', JSON.stringify(error, null, 2));
        this.listData = [];
        this.tableProperties.total = 0;
      }
    });
  }

  loadInvoices() {
    // Build query parameters for invoices
    const params = new URLSearchParams();

    // Add pagination
    if (this.filterData.pageNumber) {
      params.append('page', this.filterData.pageNumber.toString());
    }
    if (this.filterData.pageSize) {
      params.append('limit', this.filterData.pageSize.toString());
    }

    // Add search
    if (this.filterData.keywords) {
      params.append('search', this.filterData.keywords);
    }

    // Add status filter
    if (this.filterData.filters?.status) {
      params.append('status', this.filterData.filters.status[0]);
    }

    this.invoiceApiService.getInvoice(params).subscribe({
      next: (response: any) => {
        if (response.success) {
          const invoices = response.data || [];
          this.listData = invoices.map((data: any, index: number) => ({
            id: data.id,
            bill: index + 1,
            receiptNo: data.invoice_no || '-',
            contractNo: data.contract_no || '-',
            channel: data.channel || '-',
            bulanSiaran: data.broadcast_month || '-',
            jumlahInvois: data.total_amount ? this.formatCurrency(data.total_amount) : 'RM 0.00',
            status: data.status || 'pending',
            tunggakan: data.outstanding_amount ? this.formatCurrency(data.outstanding_amount) : 'RM 0.00',
            agencycode: data.client?.code || '-',
            agencyName: data.client?.name || '-',
            mediatype: data.media_type?.name || '-',
            month: data.invoice_date ? this.formatDate(data.invoice_date) : '-',
            tindakan: data.due_date ? this.formatDate(data.due_date) : '-'
          }));

          this.tableProperties.total = response.pagination?.total || invoices.length;
        } else {
          this.listData = [];
          this.tableProperties.total = 0;
        }
      },
      error: (err) => {
        console.error('Error fetching invoices:', err);
        this.listData = [];
        this.tableProperties.total = 0;
      }
    });
  }






  setPackageId(id: any, navigate: boolean = true) {
    this.invoiceId = id;
    console.log('setpackageId', this.invoiceId)
    if (navigate) {
      if (['1', '8', '9', '10'].includes(this.userTypeId)) {
        this.router.navigate(['/dashboard/advertisement_package/edit', id]);
      } else if (['2', '3', '4', '5', '6', '7'].includes(this.userTypeId)) {
        this.router.navigate(['/dashboard/advertisement_package/edit', id]);
      } else if (['11'].includes(this.userTypeId)) {
        this.router.navigate(['/dashboard/advertisement_package/receipt', id]);
      }
    }
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    console.log('onTableQueryParamsChange', params);
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;
    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }
    const filters: { [key: string]: any[] } = { ...this.filterData.filters };

    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters[item.key] = item.value;
      } else {
        delete filters[item.key];
      }
    });

    this.filterData.filters = filters;

    this.getAdvertisingList();
  }

  goNextStep() {
    console.log('🔍 goNextStep called');
    console.log('🔍 Current invoiceId:', this.invoiceId);

    if (this.invoiceId) {
      // Check user role to determine next page
      const userRole = localStorage.getItem('user_role');
      const userType = localStorage.getItem('user_type');
      const roleId = this.roleId;

      // Check if user is admin, approver, or provider
      const isAdminApproverProvider = userRole === 'admin' || userRole === 'rtm' || userRole === 'approver' || userRole === 'provider' ||
        userType === 'admin' || userType === 'rtm' || userType === 'approver' || userType === 'provider' ||
        roleId === 'admin' || roleId === 'rtm' || roleId === 'approver' || roleId === 'provider' ||
        userRole === '1' || userRole === '8' || userRole === '9' || userRole === '10' ||
        userType === '1' || userType === '8' || userType === '9' || userType === '10' ||
        roleId === '1' || roleId === '8' || roleId === '9' || roleId === '10';

      console.log('🔍 goNextStep - User role:', userRole, 'User type:', userType, 'Role ID:', roleId, 'Is admin/approver/provider:', isAdminApproverProvider);

      if (isAdminApproverProvider) {
        // Admin/Approver/Provider: Navigate to existing invoice generation component
        console.log('🔍 Navigating to INVOICE GENERATION page (admin/approver/provider)');
        this.router.navigate(['/dashboard/advertisement_revenue/invoice/next-page', this.invoiceId]);
      } else {
        // Client: Go to contract details page
        console.log('🔍 Navigating to INVOICE CONTRACT DETAILS page (client/agency)');
        this.router.navigate(['/dashboard/advertisement_revenue/invoice/contract', this.invoiceId]);
      }
    } else {
      console.error('No invoice ID available for navigation');
    }
  }


  goPreviousStep() {
    if (this.step > 1) {
      this.step--;
      this.stepsConfig.currentStep = this.step - 1;
      this.updateStepStatus(this.step);
    }
  }


  onStepChange(newStep: number): void {
    this.step = newStep;
    this.stepsConfig.currentStep = newStep - 1;
    this.updateStepStatus(this.step);
  }

  async getInvoiceDetailsList() {
    try {
      this.invoiceApiService.getApprovedProformas().subscribe({
        next: (response: any) => {
          console.log('🔍 Contract data response:', response);
          if (response.success) {
            const proformas = response.data || [];
            console.log('🔍 Contract proformas data:', proformas);
            this.listData1 = proformas.map((data: any, index: number) => ({
              No: index + 1,
              NamaKlien: data.agency_name || '-', // Use agency_name instead of client.name
              contractId: data.id, // Add contractId for navigation (SAME AS PROFORMA)
              TarikhKontrak: data.receipt_date || '-', // Use receipt_date instead of contract_date
              TempohKontrak: '1 Month', // Default since start_date/end_date don't exist
              JumlahKontrak: data.total_amount ? this.formatCurrency(data.total_amount) : 'RM 0.00',
              TempohProforma: '1 Month', // Default since proforma_period doesn't exist
              JumlahBulan: '1', // Default since duration_months doesn't exist
              Tindakan: 'View'
            }));
            console.log('🔍 Mapped contract listData1:', this.listData1);
          } else {
            this.listData1 = [];
          }
        },
        error: (err) => {
          console.error('Error fetching approved proformas:', err);
          this.listData1 = [];
        }
      });
    } catch (error) {
      console.error('Error in getInvoiceDetailsList:', error);
      this.listData1 = [];
    }
  }


  async getClientDetailsList() {
    if (this.contractId) {
      try {
        this.invoiceApiService.getInvoiceById(this.contractId).subscribe({
          next: (response: any) => {
            if (response.success && response.data) {
              const invoice = response.data;
              const items = invoice.items || [];
              this.listData2 = items.map((data: any, index: number) => ({
                No: index + 1,
                NoKontrak: data.contract_no || '-',
                Zon: data.zone || '-',
                Saat: data.duration || '-',
                Amaun: data.amount ? this.formatCurrency(data.amount) : 'RM 0.00'
              }));
            } else {
              this.listData2 = [];
            }
          },
          error: (err) => {
            console.error('Error fetching invoice details:', err);
            this.listData2 = [];
          }
        });
      } catch (error) {
        console.error('Error in getClientDetailsList:', error);
        this.listData2 = [];
      }
    } else {
      this.listData2 = [];
    }
  }

  onClientClick(row: any) {
    console.log('Client clicked:', row);
    this.contractId = row.No;
    this.invoiceId = '';
    this.formData = row;
  }
  ContractInformation(id: any) {
    console.log('🔍 ContractInformation called with id:', id);
    if (id !== undefined && id !== null && id !== '') {
      this.router.navigate(['/dashboard/advertisement_revenue/invoice/contract', id]);
    } else {
      console.error('ContractInformation: id is undefined or invalid', id);
    }
  }

  onTableLinkRowClick(event: any) {
    console.log('🔍 onTableLinkRowClick - Link clicked:', event);
    console.log('🔍 onTableLinkRowClick - Full event object:', JSON.stringify(event, null, 2));
    const { link, value } = event;
    console.log('🔍 onTableLinkRowClick - value:', value);
    console.log('🔍 onTableLinkRowClick - value.id:', value?.id);
    console.log('🔍 onTableLinkRowClick - value.no:', value?.no);
    console.log('🔍 onTableLinkRowClick - value.contractId:', value?.contractId);
    console.log('🔍 onTableLinkRowClick - Current invoiceId:', this.invoiceId);
    console.log('🔍 onTableLinkRowClick - User role:', localStorage.getItem('user_role'));
    console.log('🔍 onTableLinkRowClick - Role ID:', this.roleId);

    // Check if we're in the intermediate screen (contract table)
    if (this.invoiceId) {
      // We're in the contract table, navigate to contract details
      if (value && value.contractId) {
        console.log('🔍 onTableLinkRowClick - Navigating to contract details with contractId:', value.contractId);
        this.ContractInformation(value.contractId);
      } else if (value && value.id) {
        console.log('🔍 onTableLinkRowClick - Navigating to contract details with ID:', value.id);
        this.ContractInformation(value.id);
      } else {
        console.log('❌ onTableLinkRowClick - No valid contract ID found in value:', value);
      }
    } else {
      // We're in the main list - navigate to invoice detail page
      if (value && value.id) {
        console.log('🔍 onTableLinkRowClick - Calling invoiceIdMethod with ID:', value.id);
        this.invoiceIdMethod(value.id, true);
      } else {
        console.log('❌ onTableLinkRowClick - No valid ID found in value:', value);
      }
    }
  }


  onSubmit(type: number) {
    if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Sahkan Kelulusan?',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin meluluskan permohonan ini?',
        nzOnOk: () => {
          console.log('Diluluskan');
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '6' }
          });
        }
      });
    }
  }

  requestInvoice(): void {
    console.log('🔍 Request Invoice clicked');
    // Navigate to invoice request page (same as proforma request)
    this.router.navigate(['/dashboard/advertisement_revenue/invoice/request']);
  }

  // Navigation method like proforma performainvoiceId
  invoiceIdMethod(id: any, navigate: boolean = true) {
    console.log('🔍 invoiceIdMethod called with id:', id);
    console.log('🔍 navigate parameter:', navigate);
    console.log('🔍 Current invoiceId before setting:', this.invoiceId);

    // Set the ID first to show intermediate screen
    this.invoiceId = id;
    console.log('🔍 invoiceId set to:', this.invoiceId);

    // Find the selected item from listData and populate formData (SAME AS PROFORMA)
    console.log('🔍 listData length:', this.listData.length);
    const selectedItem = this.listData.find((item: any) => item.id == id || item.no == id);
    console.log('🔍 Selected item from list:', selectedItem);

    if (selectedItem) {
      // Use list data first (this has the correct agency_name) - SAME AS PROFORMA
      this.formData = {
        clientcode: selectedItem.clientcode || 'N/A',
        ClientName: selectedItem.ClientName || '-',
        mediatype: selectedItem.mediatype || '-',
        Channel: selectedItem.Channel || '-'
      };
      console.log('✅ Using list data for formData:', this.formData);
      console.log('✅ Agency name from list:', this.formData.ClientName);
    } else {
      console.log('🔍 Item not found in list, using defaults');
      this.formData = {
        clientcode: 'N/A',
        ClientName: '-',
        mediatype: '-',
        Channel: '-'
      };
    }

    // Force change detection
    setTimeout(() => {
      console.log('🔍 After timeout - invoiceId:', this.invoiceId);
      console.log('🔍 After timeout - formData:', this.formData);
    }, 0);

    // Navigate to detail page like proforma
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/invoice/detail', id]);
    }
  }


}

