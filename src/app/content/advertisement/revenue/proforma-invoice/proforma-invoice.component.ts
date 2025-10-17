import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormsModule } from '@angular/forms';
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
import { ListTableComponent, TableHeader,TableProperties } from '../../../../components/list-table/list-table.component';
import { ProformaInvoiceService } from '../../../../services/proforma-invoice/proforma-invoice.service';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';

  export interface ProformaTableHeader {
  key: string;
  title: string;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: { text: string; value: string }[];
  width?: string;
  textAlign?: 'center' | 'left' | 'right' | null;
  chips?: boolean;
  type?:string
  group?: string; 
}
@Component({
  selector: 'app-proforma-invoice',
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
    NzDescriptionsModule,
  ],
  templateUrl: './proforma-invoice.component.html',
  styleUrl: './proforma-invoice.component.scss'
})

export class ProformaInvoiceComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private Proforma: ProformaInvoiceService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private message: NzMessageService
  ) { }

    @Input() roleId: any = localStorage.getItem('user_role');
  
  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  role: any = 'client';
  performaInvoisId: any = '';
  proformaData: any = {};
  usersList: any = [];
  listData: any = [];
  proformaListData: any[] = [];
  showDetails = false;

  tableHeaders: TableHeader[] = [];

TabelRoleBased() {
  console.log('🔍 TabelRoleBased called with roleId:', this.roleId);
  console.log('🔍 roleId type:', typeof this.roleId);
  console.log('🔍 roleId === "admin":', this.roleId === 'admin');
  console.log('🔍 roleId === "agency":', this.roleId === 'agency');
  
  if (this.roleId === 'admin') {
    console.log('🔍 Setting admin table headers');
    this.tableHeaders = [
      { title: 'No', key: 'no', sortable: true, filterable: false, chips: false, link: true, linkKey: 'id' },
      { title: 'Jeis Media', key: 'mediatype', sortable: true, filterable: false, chips: true },
      { title: 'Saluran', key: 'Channel', sortable: true, filterable: false, chips: true },
      { title: 'Kod Klien', key: 'clientcode', sortable: true, filterable: false, chips: false },
      { title: 'Nama Klien', key: 'ClientName', sortable: true, filterable: false, chips: false },
      { title: 'Bulan Siaran', key: 'date', sortable: true, filterable: false, chips: true },
      { title: 'Status', key: 'status', sortable: true, filterable: false, chips: false },
    ];
  } else if (this.roleId === 'agency') {
    console.log('🔍 Setting agency table headers');
    this.tableHeaders = [
      { title: 'No', key: 'no', sortable: true, filterable: false, chips: false, link: true, linkKey: 'id' },
      { title: 'No. Proforma Invois', key: 'proformaNo', sortable: true, filterable: false, chips: false },
      { title: 'Tarikh', key: 'date', sortable: true, filterable: false, chips: false },
      { title: 'Jeis Media', key: 'mediatype', sortable: true, filterable: false, chips: true },
      { title: 'Saluran', key: 'Channel', sortable: true, filterable: false, chips: true },
      {title:'Bulan Siaran', key:'receiptDate', sortable:true, filterable:false, chips:true},
      { title: 'Jumlah', key: 'amount', sortable: true, filterable: false, chips: false },
      { title: 'Cetak', key: 'print', sortable: false, filterable: false, chips: false, html: true }
    ];
  } else {
    console.log('🔍 No matching role found, using default headers');
  }
  
  console.log('🔍 Final tableHeaders:', this.tableHeaders);
}


  proformatableHeaders: TableHeader[] = [];

  setContractTableHeaders() {
    const userRole = localStorage.getItem('user_role');
    const userType = localStorage.getItem('user_type');
    const roleId = this.roleId;
    const isAdmin = userRole === 'admin' || userRole === 'rtm' || userRole === 'approver' || 
                   userType === 'admin' || userType === 'rtm' || userType === 'approver' ||
                   roleId === 'admin' || roleId === 'rtm' || roleId === 'approver';
    
    console.log('🔍 setContractTableHeaders - User role:', userRole, 'Is admin:', isAdmin);
    
    if (isAdmin) {
      // Admin: Show all columns including Jumlah Kontrak
      this.proformatableHeaders = [
    { title: 'No', key: 'no', sortable: true, filterable: false },
        { title: 'Nama Kilen', key: 'ClientName', sortable: true, filterable: false, chips: true, link: true, linkKey: 'contractId' },
    { title: 'Tarikh Kontrak', key: 'ContractDate', sortable: true, filterable: false },
    { title: 'Tempoh Kontrak', key: 'ContractPeriod', sortable: true, filterable: false },
    { title: 'Jumlah Kontrak', key: 'ContractAmount', sortable: true, filterable: false },
    { title: 'Bulan Siaran Terkini', key: 'LatestBroadcastMonth', sortable: true, filterable: false },
    { title: 'Jumlah Bulan', key: 'TotalMonths', sortable: true, filterable: false },
    { title: 'Tindakan', key: 'Action', sortable: true, filterable: false, checkbox: true },
      ];
    } else {
      // Client: Hide Jumlah Kontrak and Jumlah Bulan columns
      this.proformatableHeaders = [
        { title: 'No', key: 'no', sortable: true, filterable: false },
        { title: 'Nama Kilen', key: 'ClientName', sortable: true, filterable: false, chips: true, link: true, linkKey: 'contractId' },
        { title: 'Tarikh Kontrak', key: 'ContractDate', sortable: true, filterable: false },
        { title: 'Tempoh Kontrak', key: 'ContractPeriod', sortable: true, filterable: false },
        { title: 'Bulan Siaran Terkini', key: 'LatestBroadcastMonth', sortable: true, filterable: false },
        { title: 'Tindakan', key: 'Action', sortable: true, filterable: false, checkbox: true },
      ];
    }
    
    console.log('🔍 Contract table headers set:', this.proformatableHeaders);
  }

  rowActions = [
    {
      label: 'Cetak',
      icon: 'printer',
      callback: (row: any) => this.printProformaInvoice(row),
    },
  ];

    childRoute = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.ContractInformation(row.id),
    },
  ];

  filters = {
    bulan: '',
    noKlien: '',
    namaKlien: '',
    saluran: ''
  };

  bulanOptions = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei'];
  noKlienOptions = ['1', '2', '3','4','5','6'];
  namaKlienOptions = ['Media Kreatif Sdn.Bhd', 'Healthy Fit Sdn.Bhd', 'D\'bakery'];
  saluranOptions = ['AI FM', 'TV 3', 'Klasik FM', 'TV 1','TV OKey'];

  resetFilters() {
    this.filters = { bulan: '', noKlien: '', namaKlien: '', saluran: '' };
  }
  showFilterModal = false;

tableProperties: TableProperties = {
  showPagination: true,
  pageIndex: 1,
  pageSize: 10,
  bordered: true,
  searchable: true,
  customButtons: [
      { label: 'Penapis', type: 'primary', action: () =>{ console.log("fillter clicked")
          this.showFilterModal = true; this.addMedia()

       },
 } ],
  chipsColor: {
    statusDesc: {  
      'Semak': '#477DBB',
      'Disemak': '#1890FF',
      'Diluluskan': '#52C41A',
      'Pending': '#477DBB',
    },
  },
  chipsBackground: {
    statusDesc: {   
      'Semak': '#D6E1EF',
      'Disemak': '#E6F7FF',
      'Diluluskan': '#F6FFED',
      'Pending': '#D6E1EF',
    },
  },

  total: 0
};

  proformatabelProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5, 
    bordered: true,
    total: 0,
  };

  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 5,
    pageNumber: 1,
    filters: {},
  };

  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;


  async ngOnInit() {
    this.tableViewOptions();
    this.TabelRoleBased();
    this.setContractTableHeaders();
    this.role = this.route.snapshot.queryParamMap.get('role');
    
    // Make printProforma function available globally for HTML onclick
    (window as any).printProforma = (proformaId: any) => {
      this.printProforma(proformaId);
    };
    
    this.route.paramMap.subscribe(params => {
      const performaInvoisId = params.get('InvoiceId');
      console.log('🔍 Route param InvoiceId:', performaInvoisId);
      if (performaInvoisId) {
        // Load data first, then show detail
        console.log('🔍 Loading data for detail page...');
        this.getproformainvoiceList().then(() => {
          console.log('🔍 Data loaded, now showing detail for ID:', performaInvoisId);
        this.performainvoiceId(performaInvoisId, false);
        }).catch(error => {
          console.error('❌ Error loading data:', error);
        });
      } else {
        console.log('🔍 No InvoiceId, loading main list...');
        this.getproformainvoiceList().then(() => {
          this.performainvoiceId(false);
        }).catch(error => {
          console.error('❌ Error loading main list:', error);
        });
      }
    });
  }

tableViewOptions() {
  if (this.roleId === 'agency') {
    // Agency → Show Print (Cetak)
    this.rowActions = [
      {
        label: 'Cetak',
        icon: 'printer',
        callback: (row: any) => this.printProformaInvoice(row),
      },
    ];
  } else {
    // Other roles → Show View (Lihat)
    this.rowActions = [
      {
        label: 'Lihat',
        icon: 'eye',
        callback: (row: any) => this.performainvoiceId(row.id),
      },
    ];
  }
}
showNextPage = false;

goToNextPage() {
  if (this.performaInvoisId) {
    // Check user role to determine next page
    const userRole = localStorage.getItem('user_role');
    const userType = localStorage.getItem('user_type');
    const roleId = this.roleId; // Use the component's roleId property
    
    // Check multiple possible admin role values
    const isAdmin = userRole === 'admin' || userRole === 'rtm' || userRole === 'approver' || 
                   userType === 'admin' || userType === 'rtm' || userType === 'approver' ||
                   roleId === 'admin' || roleId === 'rtm' || roleId === 'approver' ||
                   userRole === '1' || userType === '1' || roleId === '1'; // Legacy numeric roles
                   
    console.log('🔍 goToNextPage - User role:', userRole, 'User type:', userType, 'Role ID:', roleId, 'Is admin:', isAdmin);
    console.log('🔍 goToNextPage - All localStorage roles:', {
      user_role: localStorage.getItem('user_role'),
      user_type: localStorage.getItem('user_type'),
      user_id: localStorage.getItem('user_id'),
      roleId: this.roleId
    });
    
    if (isAdmin) {
      // Admin: Go to calculation page
      console.log('🔍 Navigating to CALCULATION page (admin)');
      this.router.navigate(['/dashboard/advertisement_revenue/proforma/next-page', this.performaInvoisId]);
    } else {
      // Client: Go to contract details page (agency role)
      console.log('🔍 Navigating to CONTRACT DETAILS page (client/agency)');
      this.router.navigate(['/dashboard/advertisement_revenue/proforma/contract', this.performaInvoisId]);
    }
  } else {
    console.error('No proforma ID available for navigation');
  }
}
  performainvoiceId(id: any, navigate: boolean = true) {
    console.log('🔍 performainvoiceId called with id:', id);
    console.log('🔍 navigate parameter:', navigate);
    console.log('🔍 Current performaInvoisId before setting:', this.performaInvoisId);
    
    // Set the ID first to show intermediate screen
    this.performaInvoisId = id;
    console.log('🔍 performaInvoisId set to:', this.performaInvoisId);
    console.log('🔍 performaInvoisId type:', typeof this.performaInvoisId);
    console.log('🔍 performaInvoisId truthy:', !!this.performaInvoisId);
    console.log('🔍 This should trigger the intermediate screen to show');
    
    // Force change detection
    setTimeout(() => {
      console.log('🔍 After timeout - performaInvoisId:', this.performaInvoisId);
      console.log('🔍 After timeout - performaInvoisId truthy:', !!this.performaInvoisId);
    }, 0);
    
    // Check user role to determine navigation behavior
    const userRole = localStorage.getItem('user_role');
    const userType = localStorage.getItem('user_type');
    const roleId = this.roleId;
    const isAdmin = userRole === 'admin' || userRole === 'rtm' || userRole === 'approver' ||
                   userType === 'admin' || userType === 'rtm' || userType === 'approver' ||
                   roleId === 'admin' || roleId === 'rtm' || roleId === 'approver';
    console.log('🔍 User role:', userRole, 'User type:', userType, 'Role ID:', roleId, 'Is admin:', isAdmin);
    console.log('🔍 This should show intermediate screen for BOTH admin and client');
    
    // Check if this is client end - load package data directly
    const currentUrl = this.router.url;
    const isClientDetailPage = currentUrl.includes('/proforma/detail/');
    const isClient = userRole === 'agency' || userRole === 'client';
    
    if (isClientDetailPage && isClient) {
      // For client end, load package data directly
      console.log('🔍 Client end - loading package data directly for ID:', id);
      this.loadPackageDataForClient(id);
    } else {
      // For admin end, use list data
      console.log('🔍 Admin end - searching for ID:', id, 'in listData:', this.listData);
      console.log('🔍 listData length:', this.listData.length);
      const selectedItem = this.listData.find((item: any) => item.id == id || item.no == id);
      console.log('🔍 Selected item from list:', selectedItem);
      
      if (selectedItem) {
        // Use list data first (this has the correct agency_name)
            this.formData = {
          clientcode: selectedItem.agency_code || selectedItem.clientcode || 'N/A',
          ClientName: selectedItem.agency_name || selectedItem.ClientName || '-',
          mediatype: selectedItem.media_type || selectedItem.mediatype || '-',
          Channel: selectedItem.channel || selectedItem.Channel || '-'
        };
        console.log('✅ Using list data for formData:', this.formData);
        console.log('✅ Agency name from list:', this.formData.ClientName);
        
        // Load contract data
        this.loadContractData(id);
          } else {
        console.log('🔍 Item not found in list, using defaults');
              this.formData = {
          clientcode: 'N/A',
          ClientName: '-',
          mediatype: '-',
          Channel: '-'
        };
      }
    }
    
    if (navigate) {
      // Both admin and client: Show intermediate screen (same component, shows when performaInvoisId is set)
      console.log('🔍 FINAL CHECK - performaInvoisId:', this.performaInvoisId);
      console.log('🔍 FINAL CHECK - formData:', this.formData);
      console.log('🔍 FINAL CHECK - User role:', userRole, 'User type:', userType, 'Role ID:', roleId, 'Is admin:', isAdmin);
      console.log('🔍 INTERMEDIATE SCREEN SHOULD NOW BE VISIBLE FOR BOTH ADMIN AND CLIENT');
      
      // Force change detection to ensure the intermediate screen shows
      setTimeout(() => {
        console.log('🔍 After timeout - performaInvoisId:', this.performaInvoisId);
        console.log('🔍 After timeout - formData:', this.formData);
        console.log('🔍 After timeout - Should see intermediate screen with agency info');
      }, 100);
    }
  }

  loadPackageDataForClient(packageId: any) {
    console.log('🔍 Loading package data for client, package ID:', packageId);
    
    // Use the same API as booking info page - getMyApprovedPackages
    this.Proforma.getMyApprovedPackages().subscribe({
      next: (response: any) => {
        console.log('🔍 Client packages response for detail:', response);
        
        if (response && response.success && response.data) {
          const packageData = response.data.find((item: any) => item.id == packageId);
          console.log('🔍 Found package data:', packageData);
          
          if (packageData) {
            // Set form data from package (same mapping as booking info page)
            this.formData = {
              clientcode: packageData.client?.code || 'N/A',
              ClientName: packageData.client?.name || 'N/A',
              mediatype: packageData.media?.name || packageData.material_application?.media_type || 'N/A',
              Channel: packageData.material_application?.station || 'Channel TBD'
            };
            console.log('✅ Client formData set:', this.formData);
            
            // Create contract data from package data (since contracts don't exist before proforma creation)
            // Use package fields to create realistic contract data
            const contractDate = packageData.material_application?.application_date || packageData.created_at || 'N/A';
            const broadcastMonth = packageData.material_application?.release_date || packageData.material_application?.application_date || packageData.receipt_date || 'Date TBD';
            
            this.proformaListData = [{
              no: 1,
              id: packageData.id,
              contractId: packageData.id,
              ClientName: packageData.client?.name || 'N/A',
              ContractDate: contractDate,
              ContractPeriod: '1 Month', // Default - can be enhanced with package duration if available
              ContractAmount: `RM ${packageData.total_amount || 0}`,
              LatestBroadcastMonth: broadcastMonth,
              TotalMonths: '1', // Default - can be calculated from package items if available
              checked: false
            }];
            console.log('✅ Client contract data created from booking info API:', this.proformaListData);
          } else {
            console.log('❌ Package not found in booking info data');
            this.formData = {
              clientcode: 'N/A',
              ClientName: 'N/A',
              mediatype: 'N/A',
              Channel: 'N/A'
            };
            this.proformaListData = [];
          }
        }
      },
      error: (error) => {
        console.error('❌ Error loading client package data from booking info API:', error);
        this.formData = {
          clientcode: 'N/A',
          ClientName: 'N/A',
          mediatype: 'N/A',
          Channel: 'N/A'
        };
        this.proformaListData = [];
      }
    });
  }

  loadContractData(id: any) {
    console.log('🔍 Loading contract data for proforma ID:', id);
    console.log('🔍 Current proformaListData before loading:', this.proformaListData);
    console.log('🔍 Calling getContractItems API...');
    
    this.Proforma.getContractItems(id).subscribe({
      next: (response: any) => {
        console.log('Contract Items Response:', response);
        
        if (response && response.success && response.data) {
          console.log('🔍 Contract Items Data for mapping:', response.data);
          console.log('🔍 Number of contracts found:', response.data.length);
          
          // Log data source information
          response.data.forEach((contract: any, index: number) => {
            console.log(`📋 Contract ${index + 1}:`, {
              id: contract.id,
              contract_no: contract.contract_no,
              data_source: contract.data_source,
              created_at: contract.created_at,
              created_by: contract.created_by,
              ad_package_id: contract.ad_package_id,
              proforma_invoice_id: contract.proforma_invoice_id,
              amount: contract.amount
            });
          });
          
          this.proformaListData = response.data.map((item: any, index: number) => ({
            no: index + 1,
            ClientName: item.contract_no || 'N/A', // This will be the clickable agency name
            contractId: item.proforma_invoice_id || item.id, // Use proforma_invoice_id for navigation
            ContractDate: item.start_date || 'N/A',
            ContractPeriod: item.end_date ? `${item.start_date} - ${item.end_date}` : 'N/A',
            ContractAmount: item.amount ? `RM ${item.amount}` : 'RM 0',
            LatestBroadcastMonth: item.time_slot || 'N/A',
            TotalMonths: item.zone || 'N/A',
            Action: 'View',
            checked: false, // Ensure checkboxes are unchecked by default
            // Add debugging info
            dataSource: item.data_source || 'Unknown',
            createdAt: item.created_at || 'N/A',
            createdBy: item.created_by || 'N/A'
          }));
          
          console.log('✅ Mapped proforma contract list data:', this.proformaListData);
          console.log('✅ Final proformaListData length:', this.proformaListData.length);
          
          // Update table properties
          this.proformatabelProperties.total = this.proformaListData.length;
          console.log('✅ Updated table properties total:', this.proformatabelProperties.total);
    } else {
          console.log('❌ No contract data received - response:', response);
          this.proformaListData = [];
          this.proformatabelProperties.total = 0;
        }
      },
      error: (error) => {
        console.error('❌ Contract Items Error:', error);
        console.error('❌ Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url
        });
        this.proformaListData = [];
        this.proformatabelProperties.total = 0;
      }
    });
  }

  resetperformainvoiceId(navigate: boolean = true) {
    console.log('🔍 Resetting performaInvoisId');
    this.performaInvoisId = '';
    this.showNextPage = false;
    this.formData = {
      clientcode: '-',
      ClientName: '-',
      mediatype: '-',
      Channel: '-'
    };
    this.proformaListData = [];
    this.proformatabelProperties.total = 0;
    console.log('🔍 Reset complete - performaInvoisId:', this.performaInvoisId);
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
    }
  }

  getproformainvoiceList(): Promise<void> {
    this.loadingState = true;
    
    return new Promise((resolve, reject) => {
    
    // Check if this is client end accessing detail page
    const currentUrl = this.router.url;
    const isClientDetailPage = currentUrl.includes('/proforma/detail/');
    const userRole = localStorage.getItem('user_role');
    const isClient = userRole === 'agency' || userRole === 'client';
    
    console.log('🔍 getproformainvoiceList - Current URL:', currentUrl);
    console.log('🔍 getproformainvoiceList - Is client detail page:', isClientDetailPage);
    console.log('🔍 getproformainvoiceList - User role:', userRole, 'Is client:', isClient);
    
    if (isClientDetailPage && isClient) {
      // For client detail page, we don't need to load proforma list
      // The package data will be loaded directly in performainvoiceId method
      console.log('🔍 Client detail page - skipping proforma list loading');
      this.loadingState = false;
      this.listData = [];
      this.total = 0;
      resolve();
    } else {
      // For admin or main list, use original API
      console.log('🔍 Loading admin proforma list');
    this.Proforma.getProformaList().subscribe({
      next: (response: any) => {
        console.log('API Response:', response);
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          console.log('🔍 Proforma List Data for mapping:', response.data);
          this.listData = response.data.map((item: any, index: number) => {
            const baseData: any = {
              no: index + 1,
              id: item.id,
              proformaNo: item.invoice_no,
              date: item.receipt_date,
              mediatype: item.media_type,
              Channel: item.channel,
              clientcode: item.agency_code || 'N/A',
              ClientName: item.agency_name,
              receiptDate: item.receipt_date,
              amount: `RM ${item.total_amount || 0}`,
              status: item.status_malay || item.status || 'Pending', // Use status_malay for display
              statusId: item.status, // Keep original status for backend
              statusDesc: item.status_malay, // Keep for compatibility
            };

            // Add print button for client users
            if (this.roleId === 'agency') {
              baseData.print = `<button class="print-btn" onclick="window.printProforma(${item.id})" title="Cetak Proforma">
                <i class="anticon anticon-printer"></i>
              </button>`;
            }

            return baseData;
          });
          
          console.log('🔍 Mapped listData for debugging:', this.listData);
          console.log('🔍 First item in listData:', this.listData[0]);
          console.log('🔍 User role during data mapping:', localStorage.getItem('user_role'));
          this.tableProperties.total = response.pagination?.total || response.total || this.listData.length;
          console.log('✅ Mapped proforma list data:', this.listData);
          resolve();
        } else {
          // No data returned from API
          this.loadingState = false;
          this.listData = [];
          this.tableProperties.total = 0;
          console.warn('No data returned from API');
          resolve();
        }
      },
      error: (error) => {
        console.error('API Error:', error);
        console.error('Error Status:', error.status);
        console.error('Error Message:', error.message);
        this.loadingState = false;
        // Show empty state instead of dummy data
        this.listData = [];
        this.tableProperties.total = 0;
        reject(error);
      }
    });
    }
    
    // Load contract table data separately - this will be populated when viewing a specific proforma
    this.proformaListData = [];
    });
  }



  getAmountByIndex(index: number): string {
    const amounts = ['RM 15,000', 'RM 16,500', 'RM 12,000', 'RM 12,500', 'RM 1,200'];
    return amounts[index] || 'RM 0';
  }
  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;
    const sort = params.sort.find((item: any) => item.value !== null);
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

    // Reload data with new parameters
    this.getproformainvoiceList();
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    this.getproformainvoiceList(); // Reload data with search
  }

  addMedia() {
    console.log("addUser");
  }

  onClientNameClick(row: any) {
    if (this.childRoute && this.childRoute[0] && typeof this.childRoute[0].callback === 'function') {
      this.childRoute[0].callback(row);
    }
  }

  ContractInformation(id: any) {
  if (id !== undefined && id !== null && id !== '') {
    this.router.navigate(['/dashboard/advertisement_revenue/proforma/contract', id]);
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
  console.log('🔍 onTableLinkRowClick - Current performaInvoisId:', this.performaInvoisId);
  console.log('🔍 onTableLinkRowClick - User role:', localStorage.getItem('user_role'));
  console.log('🔍 onTableLinkRowClick - Role ID:', this.roleId);
  
  // Check if we're in the intermediate screen (contract table)
  if (this.performaInvoisId) {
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
    // We're in the main list - BOTH admin and client go to proforma detail page with contract table
    if (value && value.id) {
      console.log('🔍 onTableLinkRowClick - Calling performainvoiceId with ID:', value.id);
      this.performainvoiceId(value.id, true);
    } else {
      console.log('❌ onTableLinkRowClick - No valid ID found in value:', value);
    }
  }
}

requestProformaInvoice() {
  this.router.navigate(['/dashboard/advertisement_revenue/proforma/booking-info']);
}

// Print proforma invoice for client
printProforma(proformaId: any) {
  console.log('🔍 Downloading proforma ID:', proformaId);
  
  this.Proforma.downloadProforma(proformaId).subscribe({
    next: (response: any) => {
      if (response instanceof Blob) {
        // Create a blob URL and trigger download
        const url = window.URL.createObjectURL(response);
        const link = document.createElement('a');
        link.href = url;
        link.download = `proforma-invoice-${proformaId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up the URL
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);
        
        this.message.success('Proforma invois berjaya dimuat turun!');
      } else {
        this.message.error('Format fail tidak sah untuk dimuat turun');
      }
    },
    error: (error) => {
      console.error('Error downloading proforma:', error);
      let errorMessage = 'Gagal memuat turun proforma invois';
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.status === 400) {
        errorMessage = 'Proforma invois belum dijana. Sila hubungi pentadbir.';
      } else if (error.status === 404) {
        errorMessage = 'Proforma invois tidak dijumpai.';
      }
      this.message.error(errorMessage);
    }
  });
}

// Test method to manually show intermediate screen
testIntermediateScreen() {
  console.log('🧪 Testing intermediate screen...');
  this.performaInvoisId = 'test123';
  this.formData = {
    clientcode: 'TEST001',
    ClientName: 'Test Agency',
    mediatype: 'Radio',
    Channel: 'RTM1'
  };
  console.log('🧪 performaInvoisId set to:', this.performaInvoisId);
  console.log('🧪 formData set to:', this.formData);
}

printProformaInvoice(row: any) {
  // Generate PDF for proforma invoice
  const fileName = `Proforma-Invoice-${row.no}.pdf`;
  const docDefinition = {
    content: [
      { text: 'PROFORMA INVOICE', style: 'header' },
      { text: `No. Proforma Invois: ${row.no}`, style: 'subheader' },
      { text: `Tarikh: ${new Date().toLocaleDateString()}`, style: 'subheader' },
      { text: ' ' },
      {
        table: {
          headerRows: 1,
          widths: ['*', '*', '*', '*', '*'],
          body: [
            ['Jenis Media', 'Saluran', 'Klien', 'Bulan Siaran', 'Jumlah'],
            [row.mediatype || '-', row.Channel || '-', row.ClientName || '-', row.receiptDate || '-', 'RM 15,000'],
          ],
        },
      },
      { text: ' ' },
      { text: `Status: ${row.statusDesc || 'Pending'}`, bold: true },
    ],
    styles: {
      header: { fontSize: 18, bold: true, alignment: 'center' },
      subheader: { fontSize: 12, bold: true },
    },
  };
  
  // Use download service to generate PDF
  console.log('Printing proforma invoice:', row);
  // this.downloadReport.downloadPdf(docDefinition, fileName);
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

}


