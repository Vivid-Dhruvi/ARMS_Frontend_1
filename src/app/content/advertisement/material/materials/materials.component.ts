import { Component } from '@angular/core';
import {
  ListTableComponent,
  TableHeader,
} from '../../../../components/list-table/list-table.component';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
import { VerificationFormComponent } from '../verification-form/verification-form.component';

@Component({
  selector: 'app-materials',
  standalone: true,
  imports: [
    CommonModule,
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
    VerificationFormComponent,
  ],
  templateUrl: './materials.component.html',
  styleUrl: './materials.component.scss',
})
export class MaterialsComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute
  ) {}

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;

  advertisingId: any = '';
  platformId: any = '';
  usersList: any = [];

  tableHeaders: TableHeader[] = [
    {
      title: 'Nama Klien',
      key: 'clientName',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Pendaftar',
      key: 'applicantName',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Tarikh Permohonan',
      key: 'applicationDate',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Platfom',
      key: 'adsPlatform',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Bahasa',
      key: 'languageDesc',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Status',
      key: 'status',
      sortable: false,
      filterable: false,
      chips: true,
    },
  ];

  listData: any = [];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.setadvertisingId(row.id, row.platformId),
    },
  ];

  tableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    chipsColor: {
      status: {
        Draf: 'blue',
        'Pengesahan Skrip / Rangka Cerita': 'gold',
        'Pengesahan Bahan Siap': 'gold',
        Lulus: 'green',
        'Lulus (Perlukan Bahan Siap)': 'cyan',
        'Lulus (Tidak Lengkap)': 'cyan',
        Ditolak: 'red',
        'Tidak Lulus': 'red',
      },
    },
    total: 0,
  };

  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };

  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

  async ngOnInit() {
    await this.getAdvertisingList();

    // Subscribe to paramMap to detect changes in advertisingId
    this.route.paramMap.subscribe((params) => {
      const advertisingId = params.get('advertisingId');
      if (advertisingId) {
        this.setadvertisingId(advertisingId, null, false); // You may need to fetch platformId if needed
      } else {
        this.resetadvertisingId(false);
      }
    });
  }

  setadvertisingId(id: any, platform: any, navigate: boolean = true) {
    this.advertisingId = id;
    this.platformId = platform;
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_material/material', id]);
    }
  }

  resetadvertisingId(navigate: boolean = true) {
    this.advertisingId = '';
    this.platformId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_material/material']);
    }
  }

  async getAdvertisingList() {
    // this.loadingState = true;
    // this.users.getUsers(this.filterData).subscribe({
    //   next: (data) => {
    //     this.listData = data.content.map((user: any) => ({
    //       id: user.id,
    //       name: user.company_name ?? user.department_name ?? user.name,
    //       email: user.email,
    //       user_type_name: user.user_type_name,
    //       status: user.status,
    //     }));
    //     this.tableProperties.total = data.totalElements || this.listData.length;
    //     this.loadingState = false;
    //   },
    //   error: (err) => {
    //     console.error('Error:', err);
    //     this.loadingState = false;
    //   },
    // });

    this.advertising.getPackageList().subscribe({
      next: (adsData: any) => {
        this.listData = adsData.content.map((data: any) => ({
          id: data.id,
          clientName: data.clientName,
          applicantName: data.applicantName,
          applicationDate: data.applicationDate,
          adsPlatform: data.adsPlatformDesc,
          languageDesc: data.languageDesc,
          status: data.statusDesc,
        }));
        this.tableProperties.total = adsData.totalRecords;
      },
      error: (err) => {
        console.error('Error fetching packages', err);
      }
    });
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    // Handle pagination
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    // Handle sorting
    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }

    // Handle filters
    const filters: { [key: string]: any[] } = {};
    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters[item.key] = item.value;
      }
    });
    this.filterData.filters = filters;

    this.getAdvertisingList(); // Call your API with the updated filterData
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    this.getAdvertisingList(); // Call your API with the updated filterData
  }
}
