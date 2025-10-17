import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTableModule, NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { ProformaInvoiceService } from '../../../../../services/proforma-invoice/proforma-invoice.service';
import { ListTableComponent,TableHeader } from '../../../../../components/list-table/list-table.component';

@Component({
  selector: 'app-proforma-invoice-booking-info',
  standalone: true,
  imports: [
    CommonModule,
    NzTableModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    ListTableComponent
  ],
  templateUrl: './proforma-invoice-booking-info.component.html',
  styleUrl: './proforma-invoice-booking-info.component.scss'
})
export class ProformaInvoiceBookingInfoComponent implements OnInit {
  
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
    private proformaService: ProformaInvoiceService
  ) {}

  ngOnInit(): void {
    this.loadBookingInfo();
  }

  loadBookingInfo(): void {
    this.loadingState = true;
    
    console.log('🔍 loadBookingInfo called');
    console.log('🔍 User token:', localStorage.getItem('token'));
    console.log('🔍 User role:', localStorage.getItem('user_role'));
    console.log('🔍 User ID:', localStorage.getItem('user_id'));
    
    // Call API for client's approved packages (ready for proforma requests)
    this.proformaService.getMyApprovedPackages().subscribe({
      next: (response: any) => {
        console.log('🔍 My Packages API Response:', response);
        console.log('🔍 Response success:', response?.success);
        console.log('🔍 Response data:', response?.data);
        console.log('🔍 Response data length:', response?.data?.length);
        console.log('🔍 Full response object:', JSON.stringify(response, null, 2));
        
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          console.log('🔍 Mapping data...');
          this.listData = response.data.map((item: any, index: number) => {
            console.log(`🔍 Mapping item ${index}:`, item);
            console.log(`🔍 Item materialApplication:`, item.material_application);
            console.log(`🔍 Item media:`, item.media);
            console.log(`🔍 Item channel:`, item.channel);
            console.log(`🔍 Item start_date:`, item.start_date);
            
            return {
              no: index + 1,
              id: item.id,
              date: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A',
              mediatype: item.media?.name || item.material_application?.media_type || 'N/A',
              Channel: item.material_application?.station || 'Channel TBD', // Channel from material application only
              receiptDate: item.material_application?.release_date || item.material_application?.application_date || item.receipt_date || 'Date TBD', // Release date from material application
              amount: `RM ${item.total_amount || 0}`,
            };
          });
          this.total = response.pagination?.total || response.total || this.listData.length;
          console.log('🔍 Final listData:', this.listData);
          console.log('🔍 Final total:', this.total);
        } else {
          this.listData = [];
          this.total = 0;
          console.warn('❌ No packages data returned from API');
          console.warn('❌ Response structure:', {
            hasResponse: !!response,
            hasSuccess: response?.success,
            hasData: !!response?.data,
            dataLength: response?.data?.length
          });
        }
      },
      error: (error) => {
        console.error('❌ My Packages API Error:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        console.error('❌ Full error:', JSON.stringify(error, null, 2));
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
    console.log('Search value:', searchValue);
  }

  goBack(): void {
    this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
  }

  contractInformation(id: any): void {
    console.log('🔍 contractInformation called with ID:', id);
    // Navigate to proforma detail page (intermediate page with contract table) - same as admin "Lihat"
    this.router.navigate(['/dashboard/advertisement_revenue/proforma/detail', id]);
  }

  onTableLinkRowClick(event: any): void {
    console.log('🔍 onTableLinkRowClick called with event:', event);
    const { link, value } = event;
    if (value && value.id) {
      console.log('🔍 Navigating to contract with ID:', value.id);
      this.contractInformation(value.id);
    }
  }
}
