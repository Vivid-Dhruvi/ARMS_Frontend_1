import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { PackageApiService } from '../../../../../services/packageApi/package-api.service';
import { ListTableComponent,TableHeader } from '../../../../../components/list-table/list-table.component';

@Component({
  selector: 'app-invoice-booking-info',
  standalone: true,
  imports: [
    CommonModule,
    NzTableModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    ListTableComponent
  ],
  templateUrl: './invoice-booking-info.component.html',
  styleUrl: './invoice-booking-info.component.scss'
})
export class InvoiceBookingInfoComponent implements OnInit {
  
  listData: any[] = [];
  loadingState = false;
  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.contractInformation(row.id)
    },
  ];

  tableHeaders: TableHeader[] = [
    { title: 'No', key: 'no', sortable: true, filterable: false, chips: false, link: false },
    { title: 'Jenis Media', key: 'mediatype', sortable: true, filterable: false, chips: true, link: true, linkKey: 'id' },
    { title: 'Saluran', key: 'Channel', sortable: true, filterable: false, chips: true },
    { title: 'Tarikh', key: 'date', sortable: true, filterable: false, chips: false },
    { title: 'Bulan Siaran', key: 'receiptDate', sortable: true, filterable: false, chips: true },
  ];

  pageIndex = 1;
  pageSize = 10;
  total = 0;

  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };

  tableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    total: 0,
    bordered: true,
    size: 'middle' as const,
    searchable: true
  };

  defaultSort = {
    key: 'no',
    value: 'asc' as const
  };

  constructor(
    private router: Router,
    private packageService: PackageApiService
  ) {}

  ngOnInit(): void {
    this.loadBookingInfo();
  }

  loadBookingInfo(): void {
    this.loadingState = true;
    
    this.packageService.getPackages().subscribe({
      next: (response: any) => {
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          this.listData = response.data.map((item: any, index: number) => {
            return {
              no: index + 1,
              id: item.id,
              date: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A',
              mediatype: item.media?.name || item.material_application?.media_type || 'N/A',
              Channel: item.material_application?.station || 'N/A',
              receiptDate: item.material_application?.release_date || item.material_application?.application_date || item.receipt_date || 'N/A',
              amount: `RM ${item.total_amount || 0}`,
            };
          });
          this.total = response.pagination?.total || response.total || this.listData.length;
        } else {
          this.listData = [];
          this.total = 0;
        }
      },
      error: (error) => {
        this.loadingState = false;
        this.listData = [];
        this.total = 0;
      }
    });
  }

  onQueryParamsChange(params: NzTableQueryParams): void {
    this.pageIndex = params.pageIndex;
    this.pageSize = params.pageSize;
    this.loadBookingInfo();
  }

  onTableQueryParamsChange(params: NzTableQueryParams): void {
    this.onQueryParamsChange(params);
  }

  onTableSearchChange(searchValue: string): void {
    // Handle search functionality
  }

  goBack(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
  }

  contractInformation(id: any): void {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice/detail', id]);
  }

  onTableLinkRowClick(event: any): void {
    const { link, value } = event;
    if (value && value.id) {
      this.contractInformation(value.id);
    }
  }
}
