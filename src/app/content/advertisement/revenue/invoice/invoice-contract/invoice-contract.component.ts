import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { ListTableComponent, TableHeader, TableProperties } from '../../../../../components/list-table/list-table.component';
import { InvoiceapiService } from '../../../../../services/invoice-api-service/invoiveapi.service';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { Location } from '@angular/common';

export interface InvoiceTableHeader {
  key: string;
  title: string;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: { text: string; value: string }[];
  width?: string;
  textAlign?: 'center' | 'left' | 'right' | null;
  chips?: boolean;
  type?: string
  group?: string;
}

@Component({
  selector: 'app-invoice-contract',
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
    NzDescriptionsModule,
  ],
  templateUrl: './invoice-contract.component.html',
  styleUrl: './invoice-contract.component.scss'
})
export class InvoiceContractComponent {
  contractId!: number;
  formData: any = {};
  contractListData: any[] = [];
  loadingState = false;
  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 5,
    pageNumber: 1,
    filters: {},
  };

  constructor(
    private route: ActivatedRoute,
    private invoiceApiService: InvoiceapiService,
    private router: Router,
    private modal: NzModalService,
    private message: NzMessageService,
    private location: Location
  ) {
    // Removed dummy data loading - now handled in ngOnInit with real API calls
  }

  invoiceTableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    total: 0,
  };

  async ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const contractId = params.get('id');
      if (contractId) {
        this.loadContractData(contractId);
      } else {
        console.log('❌ No contract ID provided');
      }
    });
  }

  loadProformaDataForContract(proformaId: string) {
    console.log('🔍 Loading proforma data for contract details, proforma ID:', proformaId);
    
    // Load proforma data to show contract details
    this.invoiceApiService.getApprovedProformas().subscribe({
      next: (response: any) => {
        console.log('🔍 Proforma data response for contract:', response);
        console.log('🔍 Full response structure:', JSON.stringify(response, null, 2));
        console.log('🔍 Response data length:', response?.data?.length);
        console.log('🔍 Looking for proforma ID:', proformaId);
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          console.log('🔍 Available proforma IDs in response:', response.data.map((item: any) => item.id));
          const proformaData = response.data.find((item: any) => item.id == proformaId);
          
          if (proformaData) {
            console.log('🔍 Found proforma data for contract:', proformaData);
            
            // Set form data from proforma
            this.formData = {
              agencycode: proformaData.agency_code || 'N/A',
              agencyName: proformaData.agency_name || 'N/A',
              mediatype: proformaData.media_type || 'N/A',
              channel: proformaData.channel || 'N/A',
              clientName: proformaData.agency_name || 'N/A',
              clientDate: proformaData.receipt_date || proformaData.created_at || 'N/A',
              contractPeriod: '1 Month', // Default
              contractAmount: `RM ${proformaData.total_amount || 0}`,
              billedAmount: 'RM 0', // No billing yet
              unbilledAmount: `RM ${proformaData.total_amount || 0}` // Full amount is unbilled initially
            };
            console.log('✅ Contract formData set from proforma:', this.formData);
            
            // Create contract details - for now create single entry since we don't have detailed items
            this.contractListData = [{
              no: 1,
              id: proformaData.id,
              contractId: proformaData.id,
              ContractNumber: proformaData.invoice_no || `PROF-${proformaData.id}`,
              Zone: proformaData.channel || 'N/A',
              Time: 'N/A', // No time info in proforma
              Amount: `RM ${proformaData.total_amount || 0}`,
              checked: false
            }];
            console.log('✅ Contract details created from proforma:', this.contractListData);
          } else {
            console.log('❌ Proforma data not found for ID:', proformaId);
            this.setDefaultData();
          }
        } else {
          console.log('❌ No proforma data received for contract details');
          this.setDefaultData();
        }
      },
      error: (error) => {
        console.error('❌ Error loading proforma data for contract:', error);
        this.loadingState = false;
        this.setDefaultData();
      }
    });
  }

  setDefaultData() {
    this.formData = {
      agencycode: 'N/A',
      agencyName: 'N/A',
      mediatype: 'N/A',
      channel: 'N/A',
      clientName: 'N/A',
      clientDate: 'N/A',
      contractPeriod: 'N/A',
      contractAmount: 'N/A',
      billedAmount: 'N/A',
      unbilledAmount: 'N/A'
    };
    this.contractListData = [];
  }

  loadContractData(id: string) {
    this.loadingState = true;
    
    // Load proforma data for contract details
    const userRole = localStorage.getItem('user_role');
    console.log('🔍 loadContractData - ID:', id, 'User role:', userRole);
    
    // Load proforma data (works for both admin and client)
    this.loadProformaDataForContract(id);
  }

  invoiceId: any = '';

  invoiceIdMethod(id: any, navigate: boolean = true) {
    this.invoiceId = id;
    if (id) {
      // Use real API call instead of dummy data
      this.loadContractData(id);
    } else {
      this.formData = {
        agencycode: '-',
        agencyName: '-',
        mediatype: '-',
        channel: '-'
      };
    }
  }

  ContractTabel: InvoiceTableHeader[] = [
    { title: 'No', key: 'no', sortable: true, filterable: false },
    { title: 'No.Kontrak', key: 'ContractNumber', sortable: true, filterable: false, type: 'link' },
    { title: 'Zon', key: 'Zone', sortable: true, filterable: false },
    { title: 'Saat', key: 'Time', sortable: true, filterable: false },
    { title: 'Amaun', key: 'Amount', sortable: true, filterable: false },
  ];

  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;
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
  }

  resetInvoiceId(navigate: boolean = true) {
    this.invoiceId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
    }
  }

  onSubmit(type: number) {
    if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Sahkan Penjanaan Invoice?',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin menjana invoice ini?',
        nzOnOk: () => {
          this.createInvoiceRequest();
        }
      });
    }
  }

  createInvoiceRequest() {
    console.log('🔍 Creating invoice request...');
    
    // Get the proforma ID from the route
    const proformaId = this.route.snapshot.paramMap.get('id');
    
    if (!proformaId) {
      console.error('❌ No proforma ID found');
      return;
    }

    // Prepare the invoice data
    const invoiceData = {
      proforma_id: parseInt(proformaId), // Link to proforma
      agency_id: parseInt(this.getCurrentUserId()), // Current user
      invoice_date: new Date().toISOString().split('T')[0], // Today's date
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      total_amount: this.formData.contractAmount?.replace('RM ', '') || 0,
      status: 'pending',
      comments: `Invoice generated from proforma ${proformaId}`,
      special_instructions: null,
      billing_address: null,
      commission_rate: null,
      sst_rate: null,
      include_commission: false,
      include_sst: false
    };

    console.log('🔍 Invoice data:', invoiceData);

    // Call the API to create invoice
    this.invoiceApiService.createInvoice(invoiceData).subscribe({
      next: (response: any) => {
        console.log('✅ Invoice created successfully:', response);
        
        // Show success toast notification
        this.message.success('Invoice telah berjaya dijana!');
        
        // Show success modal with navigation option
        this.modal.success({
          nzTitle: 'Invoice telah berjaya dijana!',
          nzContent: 'Invoice telah disimpan dalam sistem. Anda akan menerima notifikasi selepas invoice diproses.',
          nzOkText: 'Papan Pemuka',
          nzOnOk: () => {
            this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
          }
        });
      },
      error: (error) => {
        console.error('❌ Error creating invoice:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        console.error('❌ Error response:', error.error);
        
        let errorMessage = 'Terdapat ralat semasa menjana invoice. Sila cuba lagi.';
        
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 422) {
          errorMessage = 'Data yang dihantar tidak sah. Sila semak maklumat yang diisi.';
        } else if (error.status === 403) {
          errorMessage = 'Anda tidak dibenarkan menjana invoice untuk proforma ini.';
        } else if (error.status === 404) {
          errorMessage = 'Proforma tidak dijumpai atau tidak sah.';
        }
        
        // Show error toast notification
        this.message.error(errorMessage);
        
        // Show error modal for detailed information
        this.modal.error({
          nzTitle: 'Ralat!',
          nzContent: errorMessage,
        });
      }
    });
  }

  getCurrentUserId(): string {
    // Get current user ID from localStorage or auth service
    const userData = localStorage.getItem('user_data');
    if (userData) {
      const user = JSON.parse(userData);
      console.log('🔍 User data from localStorage:', user);
      return user.id.toString(); // Ensure it's a string
    }
    
    // Fallback: try to get from other localStorage keys
    const userId = localStorage.getItem('user_id') || localStorage.getItem('id');
    if (userId) {
      console.log('🔍 User ID from fallback:', userId);
      return userId.toString();
    }
    
    console.error('❌ No user ID found in localStorage');
    console.error('❌ Available localStorage keys:', Object.keys(localStorage));
    return '1'; // Fallback for testing
  }

  goBack() {
    this.location.back();
  }

  goNextStep() {
    console.log('🔍 goNextStep called from contract page');
    console.log('🔍 Current contract ID:', this.route.snapshot.paramMap.get('id'));
    
    const contractId = this.route.snapshot.paramMap.get('id');
    if (contractId) {
      // Navigate to invoice calculation page
      console.log('🔍 Navigating to INVOICE CALCULATION page');
      this.router.navigate(['/dashboard/advertisement_revenue/invoice/next-page', contractId]);
    } else {
      console.error('No contract ID available for navigation');
    }
  }
}
