import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';

// api imports
import { UsersApiService } from '../../../services/usersApi/users-api.service';
import { NzIconModule } from 'ng-zorro-antd/icon';
import {
  ListTableComponent,
  TableHeader,
  TableProperties
} from '../../../components/list-table/list-table.component';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { FilePreviewComponent } from '../../../components/file-preview/file-preview.component';
import { filter } from 'rxjs';
import { VerificationFormComponent } from '../verification-form/verification-form.component';


@Component({
  selector: 'app-users',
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
      VerificationFormComponent
    ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent {

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private users: UsersApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute
  ) {}

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;


  role: any = 'client';
  userId: any = '';
  usersList: any = [];

  tableHeaders: TableHeader[] = [
    { title: 'Nama', key: 'name', sortable: true, filterable: false },
    { title: 'Emel', key: 'email', sortable: true, filterable: false },
    {
      title: 'Kategori',
      key: 'user_type_name',
      sortable: true,
      filterable: true,
      filterOptions: [
        { text: 'AGENSI BERTAULIAH', value: '1' },
        { text: 'KLIEN LANGSUNG - KERAJAAN', value: '2' },
        { text: 'KLIEN LANGSUNG - SWASTA', value: '3' },
        { text: 'KLIEN LANGSUNG - INDIVIDU', value: '4' },
      ],
    },
    {
      title: 'Status',
      key: 'status',
      sortable: true,
      textAlign: 'center',
      filterable: true,
      chips: true,
      filterOptions: [
        { text: 'Active', value: 'active' },
        { text: 'Inactive', value: 'inactive' },
      ],
    },
  ];

  listData: any = [];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.setUserId(row.id),
    },
  ];

  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: true,
    customButtons: [
      { label: 'Tambah Pengguna', type: 'primary', action: () => this.addUser() },
    ],
    chipsColor: {
      status: {
        Active: 'green',
        Inactive: 'red',
      },
    },
    total: 0,
  };

  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };
  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;


  async ngOnInit() {
    this.role = this.route.snapshot.queryParamMap.get('role');
    await this.getUsersList();

    // Subscribe to paramMap to detect changes in userId
    this.route.paramMap.subscribe(params => {
      const userId = params.get('userId');
      if (userId) {
        this.setUserId(userId, false); // don't navigate again if already on this route
      } else {
        this.resetUserId(false);
      }
    });
  }

  setUserId(id: any, navigate: boolean = true) {
    this.userId = id;
    if (navigate) {
      // Always go to /dashboard/client_portal/:userId
      this.router.navigate(['/dashboard/user_management/users', id]);
    }
  }

  resetUserId(navigate: boolean = true) {
    this.userId = '';
    if (navigate) {
      // Always go back to /dashboard/client_portal
      this.router.navigate(['/dashboard/user_management/users']);
    }
  }

  async getUsersList() {
    this.loadingState = true;
    this.users.getUsers(this.filterData).subscribe({
      next: (data) => {
        this.listData = data.content.map((user: any) => ({
          id: user.id,
          name: user.company_name ?? user.department_name ?? user.name,
          email: user.email,
          user_type_name: user.user_type_name,
          status: user.status,
        }));
        this.tableProperties.total = data.totalElements || this.listData.length;
        this.loadingState = false;
      },
      error: (err) => {
        console.error('Error:', err);
        this.loadingState = false;
      },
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

    this.getUsersList(); // Call your API with the updated filterData
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    this.getUsersList(); // Call your API with the updated filterData
  }

  addUser() {
    console.log("addUser");
  }
}
