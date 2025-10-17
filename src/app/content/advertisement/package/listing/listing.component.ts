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
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { filter } from 'rxjs';
import { AdvertisingApiService } from '../../../../services/advertisingApi/advertising-api.service';
import { NzRadioModule } from 'ng-zorro-antd/radio';

@Component({
  selector: 'app-materials',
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
    NzRadioModule
  ],
  templateUrl: './listing.component.html',
  styleUrl: './listing.component.scss',
})
export class ListingComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute
  ) { }

  roleId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff
  userType: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;

  listGroup: { value: string | null, label: string }[] = [
    {
      value: null,
      label: 'Semua'
    },
    {
      value: 'Semak',
      label: 'Semak'
    },
    {
      value: 'Kemaskini',
      label: 'Kemaskini'
    },
    {
      value: 'Kuiri',
      label: 'Kuiri'
    },
    {
      value: 'Telah_Bayar',
      label: 'Telah Bayar'
    }
  ];

  selectedGroup: string | null = null;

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
      chips: true
    },
  ];

  listData: any = [];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.setPackageId(row.id),
    },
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
        type: 'primary',
        // icon: 'filter',
        action: () => { console.log("fillter clicked")
          this.showFilterModal = true;
        },
      },
    ],
    chipsColor: {
      status: {
        'Semak': '#285689',
        'Kemaskini': '#F7BE13',
        'Kuiri': '#FF8C00',
        'Telah Bayar': '#1C6552',
      },
    },
    chipsBackground: {
      status: {
        'Semak': '#D6EFFF',
        'Kemaskini': '#FFF7DE',
        'Kuiri': '#FFE5C5',
        'Telah Bayar': '#E1F8EE',
      },
    },
    total: 0,
  };

  filterData: any = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };
  filters = {
    mediaType: '',
    clientId: '',
    clientName: ''
  };

  filterOptions: any = {
    media_types: [],
    clients: []
  };

  resetFilters() {
    this.filters = { mediaType: '', clientId: '', clientName: '' };
    this.applyFilters();
  }
  showFilterModal = false;
  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

  async ngOnInit() {
    await this.loadFilterOptions();
    await this.getAdvertisingList();

    // Subscribe to paramMap to detect changes in packageId
    this.route.paramMap.subscribe((params) => {
      const packageId = params.get('packageId');
      console.log('ngOnInit', params.get('packageId'))
      if (packageId) {
        this.setPackageId(packageId, false); // You may need to fetch platformId if needed
      } else {
        this.resetPackageId(false);
      }
    });
    console.log('ngOnInit', this.packageId)
  }

      setPackageId(id: any, navigate: boolean = true) {
    this.packageId = id;
    console.log('setpackageId', this.packageId, 'userType:', this.userType)
    if (navigate) {
      // Most users go to edit page (admin, rtm, approver, company, agency, user, government)
      // Receipt page is for a specific finance/receipt role only
      this.router.navigate(['/dashboard/advertisement_package/edit', id]);
    }
  }

  // setPackageId(id: any, navigate: boolean = true) {
  //   this.packageId = id;
  //   console.log('setpackageId', this.packageId)
  //   if (navigate) {
  //     if (['1','8','9','10'].includes(this.userTypeId)){
  //       this.router.navigate(['/dashboard/advertisement_package/edit', id]);
  //     } else if (['2','3','4','5','6','7'].includes(this.userTypeId)){
  //       this.router.navigate(['/dashboard/advertisement_package/edit', id]);
  //     } else if (['11'].includes(this.userTypeId)){
  //       this.router.navigate(['/dashboard/advertisement_package/receipt', id]);
  //     }
  //   }
  // }
  

  resetPackageId(navigate: boolean = true) {
    this.packageId = '';
    this.platformId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_package/listing']);
    }
  }

  viewDocument(row: any) {
    if (row.documentUrl) {
      // Open document in new tab
      window.open(row.documentUrl, '_blank');
    } else {
      console.error('No document URL available for this package');
    }
  }

  filterbox(){
    this.showFilterModal=true;
  }
 async getAdvertisingList() {
  console.log('getAdvertisingList', this.filterData);

  // Build query parameters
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
    params.append('status', this.filterData.filters.status);
  }
  
  // Add media type filter
  if (this.filterData.filters?.media_type) {
    params.append('media_type', this.filterData.filters.media_type);
  }
  
  // Add client ID filter
  if (this.filterData.filters?.client_id) {
    params.append('client_id', this.filterData.filters.client_id);
  }
  
  // Add client name filter
  if (this.filterData.filters?.client_name) {
    params.append('client_name', this.filterData.filters.client_name);
  }

  const queryString = params.toString();
  const apiUrl = queryString ? `/packages?${queryString}` : '/packages';

  this.advertising.getPackageListWithFilters(apiUrl).subscribe({
    next: (adsData: any) => {
      // Extract the package list from API response
      const packages = adsData.data || [];
      console.log('list', packages);
      this.listData = packages.map((data: any, index: number) => ({
        no: index + 1,
        id: data.id,
        receiptNo: data.receipt_no || '-',
        contractNo: data.contract_no || '-',
        clientName: data.client?.name || '-',
        mediaType: data.media?.id || '-',
        mediaTypeDesc: data.media?.name || '-',
        receiptDate: data.receipt_date || '-',
        statusId: data.status || '-',   
        statusDesc: data.status || '-',
      }));

      // Laravel pagination: total comes in pagination object
      this.tableProperties.total = adsData.pagination?.total || packages.length;
    },
    error: (err) => {
      console.error('Error fetching packages', err);
    }
  });
}


  // onSubmit(type: any) {
  //   if (type === 'approve') {
  //     this.modal.confirm({
  //       nzTitle: '<i>Sahkan pakej iklan tersebut?</i>',
  //       nzContent: '<b>Adakah anda bersetuju dengan pakej iklan ini?</b>',
  //       nzOnOk: () => console.log('OK'),
  //     });
  //   } else {
  //     this.modal.confirm({
  //       nzTitle: '<i>Tolak pendaftaran pengguna?</i>',
  //       nzContent:
  //         '<b>Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.</b>',
  //       nzOnOk: () => {
  //         this.showSebabModal = false;
  //       },
  //     });
  //   }
  // }

  onGroupChange(value: string | null) {
    this.filterData.filters = {
      ...this.filterData.filters, // keep existing filters
      status: value !== null ? value : null
    };

    this.getAdvertisingList();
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

    // Handle filters - merge instead of replacing
    const filters: { [key: string]: any[] } = { ...this.filterData.filters };

    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters[item.key] = item.value;
      } else {
        delete filters[item.key]; // clean up empty filters
      }
    });

    this.filterData.filters = filters;

    this.getAdvertisingList();
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    this.getAdvertisingList();
  }

  goToCreatePackage() {
    this.router.navigate(['/dashboard/advertisement_package/create']);
  }

  async loadFilterOptions() {
    try {
      this.advertising.getPackageFilterOptions().subscribe({
        next: (data: any) => {
          this.filterOptions = data.data;
        },
        error: (err) => {
          console.error('Error loading filter options:', err);
        }
      });
    } catch (error) {
      console.error('Error loading filter options:', error);
    }
  }

  applyFilters() {
    // Update filterData with current filter values
    this.filterData.filters = {
      ...this.filterData.filters,
      media_type: this.filters.mediaType || null,
      client_id: this.filters.clientId || null,
      client_name: this.filters.clientName || null
    };

    // Reset to first page when applying filters
    this.filterData.pageNumber = 1;
    this.getAdvertisingList();
  }

  onClientIdChange() {
    // When client ID changes, clear client name to avoid conflicts
    if (this.filters.clientId) {
      this.filters.clientName = '';
    }
    this.applyFilters();
  }

  onClientNameChange() {
    // When client name changes, clear client ID to avoid conflicts
    if (this.filters.clientName) {
      this.filters.clientId = '';
    }
    this.applyFilters();
  }

}
