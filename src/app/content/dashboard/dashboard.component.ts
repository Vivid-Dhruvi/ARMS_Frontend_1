import { Component, OnInit } from '@angular/core';
import { DashboardCardComponent } from './dashboard-card/dashboard-card.component';
import { DashboardCard } from './dashboard-card/dashboard-card.component';
import { CommonModule } from '@angular/common';
import { UsersApiService } from '../../services/usersApi/users-api.service';
import { NzIconModule } from 'ng-zorro-antd/icon';
import {
  ListTableComponent,
  TableHeader,
  TableProperties
} from '../../components/list-table/list-table.component';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { Router } from '@angular/router';
import { NotificationService } from '../../services/notificationsApi/notification.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    // DashboardCardComponent,
    FormsModule,
    CommonModule,
    ListTableComponent,
    NzIconModule,
    NzRadioModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {


  constructor(
    private router: Router,
    private users: UsersApiService,
    private notifications: NotificationService,
  ) {}

  user_type: any = localStorage.getItem('user_type')
  name = localStorage.getItem('user_name');
  role = localStorage.getItem('company_name');
  notificationsList:any = [];

  radioValue = 'semua';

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
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    searchable: false,
    showPagination: false,
    chipsColor: {
      status: {
        active: 'green',
        inactive: 'red',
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

  ngOnInit(): void {
      // this.getUsersList();
      this.getNotifications();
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

  setUserId(id: any, navigate: boolean = true) {
    if (navigate) {
      // Always go to /dashboard/client_portal/:userId
      this.router.navigate(['/dashboard/user_management/users', id]);
    }
  }


  getNotifications() {
    this.notificationsList = []


    this.filterData.sortBy = 'created_at'
    this.filterData.sortDir = 'desc'
    this.filterData.filters = {
      "receiver_user_id": localStorage.getItem('userId')
    }

    this.notifications.getNotifications(this.filterData).subscribe({
      next: (response) => {
        this.notificationsList = response.data.map((data: any) => ({
          id: data.id,
          message: data.message,
          url: this.getNotificationURL(data.type, data.sender_user_id),
          status: data.status,
          type: data.type,
          icon: this.getNotificationIcon(data.type),
        }));

        // this.getNotificationCount(response.data);

      },
      error: (error) => {
        console.error('Error fetching notifications:', error);
      }
    });
  }

  getNotificationIcon(type: string){
    switch (type) {
      case 'new_user_registration':
        return 'user-add';
      case 'new_application':
        return 'file-add';
      case 'application_status_update':
        return 'check-circle';
      default:
        return 'bell'; // Default icon for unknown types
    }
  }

  getNotificationURL(type: string, id?: string | number): string {
    let url = '';

    switch (type) {
      case 'new_user_registration':
        url = id ? `/dashboard/user_management/users/${id}` : 'user_management/users';
        break;
      default:
        url = ''; // Or throw an error for invalid types
      // Optionally: throw new Error(`Unsupported notification type: ${type}`);
    }

    return url;
  }


}
