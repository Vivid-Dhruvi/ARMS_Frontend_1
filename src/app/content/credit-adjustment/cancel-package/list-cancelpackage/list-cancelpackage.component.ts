import { Component } from '@angular/core';
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../components/list-table/list-table.component';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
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
import { AdvertisingApiService } from '../../../../services/advertisingApi/advertising-api.service';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { CancellationApiService } from '../../../../services/cancellationApi/cancellation-api.service';

@Component({
  selector: 'app-list-cancelpackage',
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
  templateUrl: './list-cancelpackage.component.html',
  styleUrl: './list-cancelpackage.component.scss',
})
export class ListCancelpackageComponent {
  filterForm!: FormGroup;
  clientsList = [
    { value: 'client1', label: 'Media Kreatif Sdn. Bhd' },
    { value: 'client2', label: 'Healthy Fit Sdn. Bhd' },
    { value: 'client3', label: 'D\'bakery' },
    { value: 'client4', label: 'Mega Kreatif Sdn. Bhd' },
    { value: 'client5', label: 'Kementerian Komunikasi' },
  ];

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private cancelApi: CancellationApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute
  ) {
    this.filterForm = this.fb.group({
      mediaType: [null],
      clientNo: [null],
      clientName: [null],
    });
  }

  roleId: any; // 1: Admin, 2: Client, 3: Staff
  userTypeId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff
  role = 1;

  private roleStatusMap: { [key: number]: string } = {
    1: 'provider_status',
    2: 'client_status',
    3: 'client_status',
    4: 'bpp_status',
    5: 'approver_status'
  };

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

    // Set listGroup based on role
    switch (this.role) {
      case 1:
        this.listGroup = [
          { value: null, label: 'Semua', translation: 'all' },
          { value: 1, label: 'Belum Selesai', translation: 'pending' },
          { value: 2, label: 'Selesai', translation: 'completed' },
        ];
        break;
      case 2:
      case 3:
        this.listGroup = [
          { value: null, label: 'Semua', translation: 'all' },
          { value: 1, label: 'Semak', translation: 'check' },
          { value: 2, label: 'Kemaskini', translation: 'update' },
          { value: 3, label: 'Tidak_Diluluskan', translation: 'query' },
          { value: 4, label: 'Hantar', translation: 'send' },
        ];
        break;
      case 4:
        this.listGroup = [
          { value: null, label: 'Semua', translation: 'all' },
          { value: 1, label: 'Semakan BPP', translation: 'bpp_review' },
          { value: 2, label: 'Hantar', translation: 'send' },
        ];
        break;
      case 5:
        this.listGroup = [
          { value: null, label: 'Semua', translation: 'all' },
          { value: 1, label: 'Semak', translation: 'check' },
          { value: 2, label: 'Semakan BPP', translation: 'bpp_review' },
          { value: 3, label: 'Semakan Agensi', translation: 'agency_review' },
          { value: 4, label: 'Tidak_Diluluskan', translation: 'query' },
          { value: 5, label: 'Lulus', translation: 'approved' },
        ];
        break;
      default:
        this.listGroup = [
          { value: null, label: 'Semua', translation: 'all' },
        ];
    }

    this.selectedGroup = this.listGroup[0].label;
  }

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  isFilterVisible: boolean = false;

  listGroup: { value: number | null; label: string; translation: string }[] = [
    {
      value: null,
      label: 'Semua',
      translation: 'all',
    },
    {
      value: 1,
      label: 'Semak',
      translation: 'check',
    },
    {
      value: 2,
      label: 'Kemaskini',
      translation: 'update',
    },
    {
      value: 3,
      label: 'Tidak_Diluluskan',
      translation: 'query',
    },
    {
      value: 4,
      label: 'Telah Bayar',
      translation: 'paid'
    },
  ];

  mediaTypes: { value: number; label: string }[] = [];
  selectedGroup: any | null = null;

  packageId: any = '';
  platformId: any = '';
  usersList: any = [];

  tableHeaders: TableHeader[] = [
    {
      title: 'Bil.',
      key: 'no',
      sortable: false,
      filterable: false,
    },
    {
      title: 'No. Resit',
      key: 'receiptNo',
      sortable: false,
      filterable: false,
    },
    {
      title: 'No. Kontrak',
      key: 'contractNo',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Nama Klien / Agensi',
      key: 'clientName',
      sortable: true,
      filterable: true,
    },
    {
      title: 'Jenis Media',
      key: 'mediaTypeDesc',
      sortable: false,
      filterable: true,
    },
    {
      title: 'Tarikh Resit',
      key: 'receiptDate',
      sortable: true,
      filterable: false,
    },
    {
      title: 'Status',
      key: 'statusDesc',
      sortable: false,
      filterable: true,
      chips: true,
    },
  ];

  listData: any = [];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => { this.setPackageId(row.ad_package_id)},
    },
  ];

  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: true,
    chipsColor: {
  statusDesc: {
    Semak: '#285689',
    Kemaskini: '#F7BE13',
    Tidak_Diluluskan: '#ff0000ff',
    Hantar: '#6A1B9A',
    'Belum Selesai': '#ff0000ff',
    Selesai: '#1C6552',
    'Semakan BPP': '#F7BE13',
    'Semakan Agensi': '#F7BE13',
    lulus: '#4CAF50',
    
  },
},
chipsBackground: {
  statusDesc: {
    Semak: '#D6EFFF',
    Kemaskini: '#FFF7DE',
    Tidak_Diluluskan: '#ffb2b2ff',
    Hantar: '#EDE7F6',
    'Belum Selesai': '#ffb2b2ff',
    Selesai: '#E1F8EE',
    'Semakan BPP': '#FFF7DE',
    'Semakan Agensi': '#FFF7DE',
    lulus: '#C8E6C9',
  },
},

    total: 0,
  };

  filterData = {
    keywords: '',
    sortBy: 'statusDesc',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };

  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

  statusTranslation: { [key: string]: string } = {
    All: 'Semua',
    Review: 'Semak',
    Update: 'Kemaskini',
    Query: 'Tidak_Diluluskan',
    Paid: 'Telah Bayar',
  };

  async ngOnInit() {
  this.initializeUserType();
   this.selectedGroup = this.listGroup[0].label;
    await this.getMediaTypes();
    this.getClientsList();
    await this.getAdvertisingList();
    
    this.route.paramMap.subscribe((params) => {
      const packageId = params.get('packageId');
      console.log('ngOnInit', params.get('packageId'));
      if (packageId) {
        this.setPackageId(packageId, false);
      } else {
        this.resetPackageId(false);
      }
    });
  }

  private buildApiParams(): any {
    const values = this.filterForm.value;
    const params: any = {
      status: this.selectedGroup ?? 'all',
      pageSize: this.filterData.pageSize,
      offset: this.filterData.pageNumber,
    };

    // Always include search keyword if it exists
    if (this.filterData.keywords && this.filterData.keywords.trim() !== '') {
      params.search = this.filterData.keywords.trim();
    }

    // Include filter values
    if (values.mediaType) params.media_name = values.mediaType;
    if (values.clientNo) params.client_name = values.clientNo;
    if (values.clientName) params.client_name = values.clientName;

    console.log('Built API Params:', params);
    return params;
  }

  setPackageId(id: any, navigate: boolean = true) {
    this.packageId = id;
    console.log('setpackageId', this.packageId);
    if (navigate) {
      
      if ([1, 8, 9, 10].includes(this.role)) {
        this.router.navigate(['/dashboard/credit_adjustment/cancellation', id]);
      } else if ([2, 3, 4, 5, 6, 7].includes(this.role)) {
        this.router.navigate(['/dashboard/credit_adjustment/cancellation', id]);
      } else if ([11].includes(this.role)) {
        this.router.navigate(['/dashboard/credit_adjustment/cancellation', id]);
      }
    }
  }

  resetPackageId(navigate: boolean = true) {
    this.packageId = '';
    this.platformId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_package/listing']);
    }
  }

  async getMediaTypes() {
    this.cancelApi.getMediaTypes().subscribe({
      next: (res: any) => {
        if (res?.status && Array.isArray(res.data)) {
          this.mediaTypes = res.data.map((item: any) => ({
            value: item.id,
            label: item.name,
          }));
        }
      },
      error: (err) => {
        console.error('Error fetching media types:', err);
      },
    });
  }

getClientsList() {
  this.cancelApi.getClients().subscribe({
    next: (res: any) => {
      if (res?.status && Array.isArray(res.data)) {
        this.clientsList = res.data.map((client: any) => ({
          id: client.id,
          value: client.name,       // or client.code if API returns that
          label: client.name,     // adjust to actual field name
        }));
      }
    },
    error: (err) => {
      console.error('Error fetching clients:', err);
    },
  });
}
  onGroupChange(value: any | null) {
    this.selectedGroup = value;
    this.filterData.pageNumber = 1;
    this.filterForm.reset()
    const params = this.buildApiParams();
    this.getAdvertisingList(params);
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    console.log('onTableQueryParamsChange', params);

    // Handle pagination
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    // Handle sorting
    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }

    const apiParams = this.buildApiParams();
    apiParams.pageNumber = this.filterData.pageNumber;
    apiParams.pageSize = this.filterData.pageSize;
    
    if (sort) {
      apiParams.sortBy = this.filterData.sortBy;
      apiParams.sortDir = this.filterData.sortDir;
    }

    this.getAdvertisingList(apiParams);
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1;
    
    const params = this.buildApiParams();
    this.getAdvertisingList(params);
  }

  goToCreatePackage() {
    this.router.navigate(['/dashboard/credit_adjustment/new_cancellation']);
  }

  resetFilters() {
    this.filterForm.reset();
    //this.selectedGroup = null;
    this.selectedGroup = this.listGroup[0].label;
    this.filterData.pageNumber = 1;
    
    // Keep current search but reset filters
    const params = this.buildApiParams();
    this.getAdvertisingList(params);
    
    this.closeFilterDropdown();
  }

  resetAll() {
    this.filterForm.reset();
    this.selectedGroup = null;
    this.filterData.keywords = '';
    this.filterData.pageNumber = 1;
    
    const params = this.buildApiParams();
    this.getAdvertisingList(params);
    
    this.closeFilterDropdown();
  }

  applyFilters() {
    this.filterData.pageNumber = 1;
    const params = this.buildApiParams();
    console.log('Applying Filters with Search:', params);
    this.getAdvertisingList(params);
  }
  
  getStatusByRole(item: any): string {
    const statusKey = this.roleStatusMap[this.role];
    return item[statusKey] || item.status || '-';
  }

  async getAdvertisingList(params?: any) {
    this.loadingState = true;

    // Use provided params or build new ones
    const apiParams = params || this.buildApiParams();

    this.cancelApi.getListAdvertisingPackages(apiParams).subscribe({
      next: (res: any) => {
        const adsData = res;
        
        if (adsData?.data) {
          this.listData = adsData.data.map((data: any, index: number) => ({
            no: index + 1 + (apiParams.pageNumber - 1) * apiParams.pageSize,
            id: data?.id,
            receiptNo: data?.ad_package?.receipt_no || '-',
            contractNo: data?.ad_package?.contract_no || '-',
            clientName: data?.client?.name || '-',
            mediaType: data?.ad_package?.media?.name || '-',
            mediaTypeDesc: data?.ad_package?.media?.name|| '-',
            receiptDate: data?.ad_package?.receipt_date || '-',
            statusId: this.statusTranslation[data?.cancel_status] || data?.cancel_status || '-',
            statusDesc: this.getStatusByRole(data),
            ad_package_id: data?.ad_package?.id || ''
          }));
          this.tableProperties.total = adsData.totalRecords || 0;
        } else {
          this.listData = [];
          this.tableProperties.total = 0;
        }
        this.loadingState = false;
      },
      error: (err) => {
        console.error('Error fetching data:', err);
        this.loadingState = false;
        this.listData = [];
        this.tableProperties.total = 0;
      },
    });
  }

  toggleFilterDropdown() {
    this.isFilterVisible = !this.isFilterVisible;
  }

  closeFilterDropdown() {
    this.isFilterVisible = false;
  }

  onStatusClick(row: any) {
    if (row?.statusDesc?.toUpperCase() === 'SEMAK' &&
    (this.role === 1 || this.role === 5)) {
      this.router.navigate(['/dashboard/credit_adjustment/new_cancellation'], {
      state: { packageData: row } // ✅ pass whole object
    });
    }
  }

  // Helper method to refresh data with current parameters
  refreshData() {
    const params = this.buildApiParams();
    this.getAdvertisingList(params);
  }
}