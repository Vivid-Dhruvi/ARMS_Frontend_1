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
import { ProformaInvoiceService } from '../../../../../services/proforma-invoice/proforma-invoice.service';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { Location } from '@angular/common';

export interface ProformaTableHeader {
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
  selector: 'app-proforma-invoice-contract',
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
  templateUrl: './proforma-invoice-contract.component.html',
  styleUrl: './proforma-invoice-contract.component.scss'
})
export class ProformaInvoiceContractComponent {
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
    private Proforma: ProformaInvoiceService,
    private router: Router,
    private modal: NzModalService,
    private message: NzMessageService,
    private location: Location
  ) {
    // Removed dummy data loading - now handled in ngOnInit with real API calls
  }
  proformatabelProperties: TableProperties = {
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

  loadPackageDataForContract(packageId: string) {
    console.log('🔍 Loading package data for contract details, package ID:', packageId);
    
    // For client end, load specific package data with material application
    this.Proforma.getPackageDetails(packageId).subscribe({
      next: (response: any) => {
        console.log('🔍 Package details response for contract:', response);
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          const packageData = response.data;
          console.log('🔍 Package data for contract:', packageData);
          console.log('🔍 Material application data:', packageData.material_application);
          console.log('🔍 Package items data:', packageData.items);
          console.log('🔍 Available material application fields:', {
            station: packageData.material_application?.station,
            release_date: packageData.material_application?.release_date,
            application_date: packageData.material_application?.application_date,
            media_type: packageData.material_application?.media_type,
            status: packageData.material_application?.status,
            title: packageData.material_application?.title,
            application_no: packageData.material_application?.application_no,
            client_name: packageData.material_application?.client_name
          });
          console.log('🔍 Package items count:', packageData.items?.length || 0);
          if (packageData.items && packageData.items.length > 0) {
            console.log('🔍 First package item:', packageData.items[0]);
            console.log('🔍 All package item fields:', Object.keys(packageData.items[0]));
          }
          console.log('🔍 Package amount fields:', {
            total_amount: packageData.total_amount,
            item_amount: packageData.item_amount,
            rounding_amount: packageData.rounding_amount
          });
          
          // Set form data from package with material application
          this.formData = {
            agencycode: packageData.client?.code || 'N/A',
            agencyName: packageData.client?.name || packageData.material_application?.client_name || 'N/A',
            mediatype: packageData.material_application?.media_type || packageData.media?.name || 'N/A',
            channel: packageData.material_application?.station || 'Channel TBD',
            clientName: packageData.material_application?.client_name || packageData.client?.name || 'N/A',
            clientDate: packageData.material_application?.application_date || packageData.created_at || 'N/A',
            contractPeriod: '1 Month', // Default - can be enhanced with package duration
            contractAmount: `RM ${packageData.total_amount || 0}`,
            billedAmount: 'RM 0', // No billing yet for packages
            unbilledAmount: `RM ${packageData.total_amount || 0}` // Full amount is unbilled initially
          };
          console.log('✅ Contract formData set from package:', this.formData);
          
          // Create contract details from package items
          if (packageData.items && packageData.items.length > 0) {
            // Calculate amount per item if total_amount is available
            const totalAmount = packageData.total_amount || packageData.item_amount || 0;
            const amountPerItem = totalAmount / packageData.items.length;
            
            this.contractListData = packageData.items.map((item: any, index: number) => ({
              no: index + 1,
              id: item.id || packageData.id,
              contractId: item.id || packageData.id,
              ContractNumber: item.id || `PKG-${packageData.id}-${index + 1}`,
              Zone: item.item_name || `Item ${index + 1}`, // Use item_name or fallback to Item X
              Time: item.description || 'N/A', // Using description as time slot
              Amount: item.total_price ? `RM ${item.total_price}` : 
                      item.unit_price ? `RM ${item.unit_price}` :
                      amountPerItem > 0 ? `RM ${amountPerItem.toFixed(2)}` :
                      packageData.total_amount ? `RM ${packageData.total_amount}` : 'RM 0',
              checked: false
            }));
            console.log('✅ Contract items created from package items:', this.contractListData);
            console.log('✅ Amount calculation:', {
              totalAmount,
              itemsCount: packageData.items.length,
              amountPerItem
            });
          } else {
            // Fallback: Create single contract entry from package data
            this.contractListData = [{
              no: 1,
              id: packageData.id,
              contractId: packageData.id,
              ContractNumber: packageData.contract_no || `PKG-${packageData.id}`,
              Zone: 'N/A', // No zone info in package
              Time: 'N/A', // No time info in package
              Amount: `RM ${packageData.total_amount || 0}`,
              checked: false
            }];
            console.log('✅ Fallback contract created from package data:', this.contractListData);
          }
          console.log('✅ Contract details created from package with material application:', this.contractListData);
        } else {
          console.log('❌ No package data received for contract details');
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
      },
      error: (error) => {
        console.error('❌ Error loading package details for contract:', error);
        this.loadingState = false;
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
    });
  }

  loadContractData(id: string) {
    this.loadingState = true;
    
    // Both admin and client use the same package data loading logic
    const userRole = localStorage.getItem('user_role');
    console.log('🔍 loadContractData - ID:', id, 'User role:', userRole);
    
    // Load package data (works for both admin and client)
    this.loadPackageDataForContract(id);
  }
  performaInvoisId: any = '';

  performainvoiceId(id: any, navigate: boolean = true) {
    this.performaInvoisId = id;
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
    // if (navigate) {
    //   this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
    // }
  }
  ContractTabel: ProformaTableHeader[] = [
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
  resetperformainvoiceId(navigate: boolean = true) {
    this.performaInvoisId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
    }
  }
  onSubmit(type: number) {
    if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Sahkan Permohonan Proforma?',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin membuat permohonan proforma ini?',
        nzOnOk: () => {
          this.createProformaRequest();
        }
      });
    }
  }

  createProformaRequest() {
    console.log('🔍 Creating proforma request...');
    
    // Get the package ID from the route
    const packageId = this.route.snapshot.paramMap.get('id');
    
    if (!packageId) {
      console.error('❌ No package ID found');
      return;
    }

    // Prepare the proforma request data according to RequestProformaController::store
    const proformaData = {
      package_id: parseInt(packageId), // Ensure integer
      agency_id: parseInt(this.getCurrentUserId()), // Ensure integer
      ssm_no: null, // Can be added later if needed
      comments: `Proforma request created from package ${packageId}`,
      special_instructions: null,
      billing_address: null,
      commission_rate: null,
      sst_rate: null,
      include_commission: false,
      include_sst: false
    };

    console.log('🔍 Proforma request data:', proformaData);

    // Call the API to create proforma request
    this.Proforma.createProformaRequest(proformaData).subscribe({
      next: (response: any) => {
        console.log('✅ Proforma request created successfully:', response);
        
        // Show success toast notification (consistent with other pages)
        this.message.success('Permohonan proforma invois anda telah berjaya!');
        
        // Show success modal with navigation option
        this.modal.success({
          nzTitle: 'Permohonan proforma invois anda telah berjaya !',
          nzContent: 'Anda akan menerima emel pemberitahuan selepas permohonan diproses',
          nzOkText: 'Papan Pemuka',
          nzOnOk: () => {
            this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
          }
        });
      },
      error: (error) => {
        console.error('❌ Error creating proforma request:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.message);
        console.error('❌ Error response:', error.error);
        
        let errorMessage = 'Terdapat ralat semasa membuat permohonan proforma. Sila cuba lagi.';
        
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 422) {
          errorMessage = 'Data yang dihantar tidak sah. Sila semak maklumat yang diisi.';
        } else if (error.status === 403) {
          errorMessage = 'Anda tidak dibenarkan membuat permohonan untuk pakej ini.';
        } else if (error.status === 404) {
          errorMessage = 'Pakej tidak dijumpai atau tidak sah.';
        }
        
        // Show error toast notification (consistent with other pages)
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

  // Test method to manually set agency data
  testAgencyData() {
    console.log('🧪 Testing agency data display...');
    this.formData = {
      ...this.formData,
      agencycode: 'TEST001',
      agencyName: 'Test Agency Name',
      mediatype: 'Radio',
      channel: 'RTM1'
    };
    console.log('🧪 Updated formData:', this.formData);
  }

  // Method to fix agency name display
  fixAgencyName() {
    console.log('🔧 Fixing agency name display...');
    if (!this.formData.agencyName || this.formData.agencyName === '-' || this.formData.agencyName === 'N/A') {
      this.formData.agencyName = 'Test Agency';
      this.formData.agencycode = 'TEST001';
      console.log('🔧 Agency name fixed:', this.formData.agencyName);
    }
  }
  goBack() {
  this.location.back();
}
}
