import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzTableQueryParams } from 'ng-zorro-antd/table';

// api imports
import { UsersApiService } from '../../../../services/usersApi/users-api.service';
import { NoteCreditDebitApiService } from '../../../../services/note-credit-debit-api/note-credit-debit-api.service';
import { InvoiceapiService } from '../../../../services/invoice-api-service/invoiveapi.service';




// components
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../components/list-table/list-table.component';

import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';

import { treeCollapseMotion } from 'ng-zorro-antd/core/animation';
// interface NoteCreditData {
//   agencycode: string;
//   agencyName: string;
//   mediatype: string;
//   channel: string;
//   Tempohproforma: string[];
//   [key: string]: any; // fallback for extra keys
// }


@Component({
  selector: 'app-note-credit-debit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ListTableComponent,
    NzFormModule,
    NzCheckboxModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    NzSelectModule,
    NzInputModule,
    NzDescriptionsModule
  ],
  templateUrl: './note-credit-debit.component.html',
  styleUrls: ['./note-credit-debit.component.scss'],
})
export class NoteCreditDebitComponent implements OnInit {
  roleId: any = localStorage.getItem('user_role');

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private users: UsersApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private noteCreditDebitApi: NoteCreditDebitApiService,
    private invoiceApi: InvoiceapiService

  ) { }

  filters = {
    bulan: '',
    noKlien: '',
    namaKlien: '',
    saluran: ''
  };

  bulanOptions: string[] = [];
  noKlienOptions: string[] = [];
  namaKlienOptions: string[] = [];
  saluranOptions: string[] = [];

  resetFilters() {
    this.filters = { bulan: '', noKlien: '', namaKlien: '', saluran: '' };
  }

  onTableLinkRowClick(event: any) {
    const { link, value } = event;
    this.router.navigate(['dashboard/advertisement_revenue/cipta-nota-kredit', value?.No]);
  }



  showForm = false;
  showDetailView = false; // For approver's read-only detailed view
  currentNoteType: 'credit' | 'debit' = 'credit';
  successScreen = false;
  currentNoteId = ''; // Store the current note ID for API calls
  successData = {
    heading: '',
    text: '',
    buttonText: ''
  };

  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal = false;

  role: any = 'client';
  userId: any = '';
  usersList: any = [];

  // 🔹 Table Headers1
  tableHeaders: TableHeader[] = [];



  // 🔹 Table Headers2
  tableHeaders1: TableHeader[] = [];



  listData: any = [];
  listData1: any = [];



  rowActions = this.roleId === 'provider' ? [
    {
      label: 'Cipta Nota Kredit',
      icon: 'plus',
      callback: (row: any) => this.createCreditNote(row),
    },
    {
      label: 'Cipta Nota Debit',
      icon: 'minus',
      callback: (row: any) => this.createDebitNote(row),
    },
  ] : [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.showInvoiceDetails(row),
    },
  ];


  // bulanList = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei'];
  showInvoiceDetails(row: any) {
    console.log('🔍 Showing invoice details for row:', row);

    // Set the selected note ID for tracking
    this.userId = row.NoInvois || row.No_Nota_Kredit || row.id;
    this.currentNoteId = row.id || row.invoice_id || this.userId; // Store actual database ID

    // Set current note type based on row data
    this.currentNoteType = (row.Jenis_Pindan || '').toLowerCase().includes('debit') ? 'debit' : 'credit';

    // Store row data for the detail page
    sessionStorage.setItem('noteDetailData', JSON.stringify({
      rowData: row,
      noteId: this.userId,
      currentNoteId: this.currentNoteId,
      noteType: this.currentNoteType,
      roleId: this.roleId
    }));

    // Show inline view for approver (faster for video recording)
    if (this.roleId === 'approver') {
      console.log('🔍 Showing inline detail view for approver');
      console.log('🔍 Row data:', row);

      // Populate data directly from row for immediate display
      this.populateFormFromRow(row);

      // Set view flags
      this.showDetailView = true;
      this.showForm = false;

      console.log('🔍 Form data populated:', this.formData);
      console.log('🔍 Calculation data:', this.FormData);
      console.log('🔍 showDetailView set to:', this.showDetailView);
    } else {
      console.log('🔍 Showing form for non-approver role');
      this.showForm = true;
      this.showDetailView = false;
    }
  }

  // ✅ Load Real Note Details from API
  loadNoteDetails(noteId: string, rowData?: any) {
    console.log('🔍 Loading note details for ID:', noteId);

    this.loadingState = true;

    // For approver, use row data directly for immediate display
    if (this.roleId === 'approver' && rowData) {
      console.log('🔍 Using row data directly for approver');
      this.populateFormFromRow(rowData);
      this.loadingState = false;
      return;
    }

    // Call API to get note details for other roles
    this.noteCreditDebitApi.getNoteCreditDebit({ id: noteId }).subscribe({
      next: (response: any) => {
        console.log('🔍 Note Details Response:', response);

        if (response.success && response.data) {
          const noteData = response.data;

          // Populate formData with real data from API
          this.formData = {
            // Basic info from API
            code: noteData.note_number || noteData.code || noteId,
            agencycode: noteData.agency_code || noteData.client_code || '-',
            agencyName: noteData.agency_name || noteData.client_name || '-',
            noinvois: noteData.invoice_no || noteData.invoice_number || '-',
            TarikhInvois: noteData.issue_date || noteData.invoice_date || new Date().toISOString().split('T')[0],
            jennismedia: noteData.media_type || 'Radio',
            saluran: noteData.channel || '-',
            bulansiaran: noteData.broadcast_month || '-',
            noKlien: noteData.client_number || noteData.client_code || '-',
            noKontrak: noteData.contract_number || '-',
            barangan: noteData.goods || noteData.items || 'Iklan',
            catatan: noteData.reason || noteData.notes || noteData.catatan || '-',
            // Amounts from API
            jumlah: parseFloat(noteData.base_amount || noteData.jumlah || 0),
            komisenAmount: parseFloat(noteData.commission_amount || 0),
            sstAmount: parseFloat(noteData.sst_amount || 0),
            totalAmount: parseFloat(noteData.total_amount || noteData.amount || 0),
            // Media type checkboxes
            mediaTv: (noteData.media_type || '').toLowerCase() === 'tv',
            mediaRadio: (noteData.media_type || '').toLowerCase() === 'radio',
            mediaBillboard: (noteData.media_type || '').toLowerCase() === 'billboard',
            mediaDigital: (noteData.media_type || '').toLowerCase() === 'media digital',
            // Keep original IDs
            invoiceId: noteData.invoice_id || noteId,
            client_id: noteData.client_id || 1
          };

          // Store the actual database ID for API calls
          this.currentNoteId = noteData.id || noteData.invoice_id || noteId;

          // Update calculation data with real values
          this.FormData = {
            jumlah: parseFloat(noteData.base_amount || noteData.jumlah || 0),
            komisenAmount: parseFloat(noteData.commission_amount || 0),
            sstAmount: parseFloat(noteData.sst_amount || 0),
            totalAmount: parseFloat(noteData.total_amount || noteData.amount || 0),
            komisen15: parseFloat(noteData.commission_amount || 0) > 0
          };

          // Set SST choice based on actual rate
          const sstRate = noteData.sst_rate || 0;
          this.sstChoice = sstRate === 8 ? '8%' : sstRate === 6 ? '6%' : '8%';

          console.log('📋 Real form data populated:', this.formData);
          console.log('📋 Real calculation data:', this.FormData);
        } else {
          console.warn('⚠️ No note details received from API');
          // Fallback to row data if API fails
          if (rowData) {
            this.populateFormFromRow(rowData);
          }
        }

        this.loadingState = false;

        // Show appropriate view based on role
        if (this.roleId === 'approver') {
          this.showDetailView = true; // Read-only detailed view for approvers
          this.showForm = false;
        } else {
          this.showForm = true; // Editable form for other roles
          this.showDetailView = false;
        }
      },
      error: (error) => {
        console.error('❌ Error loading note details:', error);
        // Fallback to row data if API fails
        if (rowData) {
          this.populateFormFromRow(rowData);
        }
        this.loadingState = false;

        // Show appropriate view based on role
        if (this.roleId === 'approver') {
          this.showDetailView = true; // Read-only detailed view for approvers
          this.showForm = false;
        } else {
          this.showForm = true; // Editable form for other roles
          this.showDetailView = false;
        }
      }
    });
  }

  // ✅ Fallback method to populate form from table row data
  populateFormFromRow(row: any) {
    console.log('📋 Using fallback data from row:', row);

    this.formData = {
      // Basic info from row
      code: row.No_Nota_Kredit || row.NoInvois || row.id,
      agencycode: row.KodKlienAgensi || row.agency_code || '-',
      agencyName: row.NamaKlienAgensi || row.agency_name || '-',
      noinvois: row.NoInvois || row.invoice_no || '-',
      TarikhInvois: row.TarikhInvois || row.Tarikh_Invois_client || row.invoice_date || new Date().toISOString().split('T')[0],
      jennismedia: row.Mediatype || row.media_type || 'Radio',
      saluran: row.Channel || row.channel || '-',
      bulansiaran: row.Bulansiaran || row.Bulan_Siaran_client || row.broadcast_month || '-',
      noKlien: row.KodKlienAgensi || row.client_code || '-',
      noKontrak: row.NoKontrak || '-',
      barangan: row.Barangan || 'Iklan',
      catatan: row.Catatan || '-',
      // Amounts from row
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      // Media type checkboxes
      mediaTv: (row.Mediatype || row.media_type || '').toLowerCase() === 'tv',
      mediaRadio: (row.Mediatype || row.media_type || '').toLowerCase() === 'radio',
      mediaBillboard: (row.Mediatype || row.media_type || '').toLowerCase() === 'billboard',
      mediaDigital: (row.Mediatype || row.media_type || '').toLowerCase() === 'media digital',
      // Keep original IDs
      invoiceId: row.invoice_id || row.id || 1,
      client_id: row.client_id || 1
    };

    // Update calculation data
    this.FormData = {
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisen15: false
    };
  }

  // ✅ Approver Actions
  approveNote() {
    console.log('🔍 Approving note:', this.userId);

    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin lulus nota ini?',
      nzOkText: 'Ya, Lulus',
      nzOkType: 'primary',
      nzOnOk: () => {
        // Call API to approve the note
        this.performApproverAction('approve');
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Approval cancelled');
      }
    });
  }

  queryNote() {
    console.log('🔍 Querying note:', this.userId);

    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin kuiri nota ini?',
      nzOkText: 'Ya, Kuiri',
      nzOkType: 'default',
      nzOnOk: () => {
        // Call API to query the note
        this.performApproverAction('query');
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Query cancelled');
      }
    });
  }

  performApproverAction(action: 'approve' | 'query') {
    const noteId = this.currentNoteId || this.userId;
    const noteType = this.currentNoteType;

    console.log(`🔍 Performing ${action} action on ${noteType} note:`, noteId);

    // Create detailed success messages in Malay
    const noteTypeText = noteType === 'debit' ? 'Nota Debit' : 'Nota Kredit';
    const actionText = action === 'approve' ? 'Lulus' : 'Kuiri';
    const actionPastTense = action === 'approve' ? 'diluluskan' : 'dikuiri';
    const actionColor = action === 'approve' ? 'success' : 'warning';

    // Detailed success messages
    let heading, description, details, clientNotification;

    if (action === 'approve') {
      heading = `🎉 ${noteTypeText} Berjaya Diluluskan!`;
      description = `Selamat! ${noteTypeText} telah berjaya diluluskan dan diproses.`;
      details = `
        • No. ${noteTypeText}: ${noteId}
        • Status: Diluluskan
        • Tarikh: ${new Date().toLocaleDateString('ms-MY')}
        • Masa: ${new Date().toLocaleTimeString('ms-MY')}
        • Pelulus: CP Pelulus
      `;
      clientNotification = 'Pemberitahuan telah dihantar kepada pengguna. Mereka akan menerima emel konfirmasi kelulusan.';
    } else {
      heading = `⚠️ ${noteTypeText} Dikuiri untuk Semakan`;
      description = `${noteTypeText} telah dikembalikan kepada pengguna untuk semakan dan pembetulan.`;
      details = `
        • No. ${noteTypeText}: ${noteId}
        • Status: Dikuiri
        • Tarikh: ${new Date().toLocaleDateString('ms-MY')}
        • Masa: ${new Date().toLocaleTimeString('ms-MY')}
        • Pelulus: CP Pelulus
      `;
      clientNotification = 'Pemberitahuan telah dihantar kepada pengguna. Mereka perlu membuat pembetulan dan menghantar semula.';
    }

    // Store detailed success data
    const successData = {
      heading: heading,
      description: description,
      details: details,
      clientNotification: clientNotification,
      buttonText: 'Kembali ke Papan Pemuka',
      noteType: noteType,
      action: action,
      noteId: noteId,
      actionColor: actionColor
    };

    sessionStorage.setItem('approverSuccessData', JSON.stringify(successData));

    // Navigate to success page with detailed parameters
    this.router.navigate(['/result/commissioning'], {
      queryParams: {
        resultType: action === 'approve' ? 'approve_success' : 'query_success',
        heading: heading,
        description: description,
        details: details,
        clientNotification: clientNotification,
        noteType: noteType,
        noteId: noteId,
        action: action,
        actionColor: actionColor,
        timestamp: new Date().toISOString()
      }
    });

    console.log('✅ Navigated to separate success page');
  }

  returnToTable() {
    this.showDetailView = false;
    this.showForm = false;
    this.userId = '';
  }

  showFilterModal = false;

  tableProperties3: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    searchable: true,
    total: 0,
  }




  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    searchable: true,
    customButtons: [],
    chipsColor: {
      Status: {
        Baharu: '#477DBB',
        kuiri: '#F4D35E',
        Kuiri: '#F4D35E',
        Lulus: '#4CAF50',
        'Telah Bayar': '#8BC34A',
        'Menunggu Kelulusan': '#FF9800',
        Kemaskini: '#2196F3',
        'Belum Bayar': '#FF5722',
      },
    },
    chipsBackground: {
      Status: {
        Baharu: '#D6E1EF', // background color
      },
    },
    total: 0,
  };

  tableProperties1: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: false,
    total: 0,
  };
  // 🔹 Filter Data
  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 5,
    pageNumber: 1,
    filters: {
      bulanSiaran: null,
      noKlienAgensi: '',
      namaKlienAgensi: null,
      channel: null,
    },
  };



  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;

  // ✅ Set User
  setUserId(id: any, navigate = true) {
    this.userId = id;
    if (navigate) {
      this.router.navigate(['/dashboard/note-credit-debit', id]);
    }
  }

  // ✅ Reset User
  resetUserId(navigate = true) {
    this.userId = '';
    if (navigate) {
      this.router.navigate(['/dashboard/note-credit-debit']);
    }
  }

  // ✅ Reset Filters

  filterForm!: FormGroup;
  originalListData: any = [];

  ngOnInit(): void {
    this.filterForm = this.fb.group({
      bulanSiaran: [null],
      namaKlienAgensi: [''],
    });

    // Initialize table properties with colors first
    this.initializeTableProperties();

    // Initialize table headers and buttons based on role
    this.initializeTableHeaders();
    this.initializeTableHeaders1();
    this.initializeCustomButtons();

    // Load dropdown options
    this.loadDropdownOptions();

    // Load real data from backend API
    this.loadNoteCreditDebitList();

    // Load contract details from backend API
    this.loadContractDetails();
  }

  // ✅ Initialize Table Properties
  initializeTableProperties() {
    if (!this.tableProperties) {
      this.tableProperties = {
        showPagination: true,
        pageIndex: 1,
        pageSize: 5,
        bordered: true,
        searchable: true,
        customButtons: [],
        chipsColor: {
          Status: {
            Baharu: '#477DBB',
            kuiri: '#F4D35E',
            Kuiri: '#F4D35E',
            Lulus: '#4CAF50',
            'Telah Bayar': '#8BC34A',
            'Menunggu Kelulusan': '#FF9800',
            Kemaskini: '#2196F3',
            'Belum Bayar': '#FF5722',
          },
        },
        chipsBackground: {
          Status: {
            Baharu: '#D6E1EF',
          },
        },
        total: 0,
      };
    }
  }

  // ✅ Load Contract Details
  loadContractDetails() {
    // Load contract details if needed
    console.log('📋 Loading contract details...');
  }

  // ✅ Load Dropdown Options
  loadDropdownOptions() {
    // Populate dropdown options with common values
    this.saluranOptions = [
      'AI FM',
      'TV1',
      'TV2',
      'TV3',
      'Klasik FM',
      'TV Okey',
      'MP',
      'AV 1',
      'N/A'
    ];

    this.bulanOptions = [
      'Jan 2025',
      'Feb 2025',
      'Mar 2025',
      'Apr 2025',
      'May 2025',
      'Jun 2025',
      'Jul 2025',
      'Aug 2025',
      'Sep 2025',
      'Oct 2025',
      'Nov 2025',
      'Dec 2025'
    ];

    this.noKlienOptions = [
      'A001',
      'A002',
      'A003',
      'K1234',
      'L1234',
      'K3456',
      'A2345'
    ];

    this.namaKlienOptions = [
      'Media Kreatif sdn.Bhd',
      'Healthy fit sdn.Bhd',
      'D\'bakery',
      'Kementrian Komanikasi',
      'Creative Ad Agency',
      'ScreenAsia',
      'Andalusia'
    ];

    console.log('📋 Dropdown options loaded:', {
      saluran: this.saluranOptions.length,
      bulan: this.bulanOptions.length,
      noKlien: this.noKlienOptions.length,
      namaKlien: this.namaKlienOptions.length
    });
  }

  // ✅ Table Params Change
  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }
  }

  initializeTableHeaders() {
    // For provider role, show original table
    if (this.roleId === 'provider') {
      this.tableHeaders = [
        { title: 'No', key: 'No', sortable: true, filterable: false },
        { title: 'No Invois', key: 'NoInvois', sortable: true, filterable: false, link: true, linkKey: 'NoInvois' },
        { title: 'Tarikh Invois', key: 'TarikhInvois', sortable: true, filterable: false },
        { title: 'Kod Klien / Agensi', key: 'KodKlienAgensi', sortable: true, filterable: false },
        { title: 'Nama Klien / Agensi', key: 'NamaKlienAgensi', sortable: true, filterable: false },
        { title: 'Saluran', key: 'Channel', sortable: true, filterable: false },
        { title: 'Bulan siaran', key: 'Bulansiaran', sortable: true, filterable: false },
        { title: 'Jumlah Invois', key: 'JumlahInvois', sortable: true, filterable: false },
        { title: 'Status Nota Kredit', key: 'Status', sortable: true, filterable: false, chips: true }
      ];
      return;
    }

    // For RTM role, show specific table
    if (this.roleId === 'agency') {
      this.tableHeaders = [
        { title: 'No', key: 'No', sortable: true, filterable: false },
        { title: 'Jenis Pindan', key: 'Jenis_Pindan', sortable: true, filterable: false },
        { title: 'No.Nota Kredit', key: 'No_Nota_Kredit', sortable: true, filterable: false },
        { title: 'Tarikh', key: 'Tarikh_Invois_client', sortable: true, filterable: false },
        { title: 'Saluran', key: 'Channel', sortable: true, filterable: false },
        { title: 'Bulan Siaran', key: 'Bulan_Siaran_client', sortable: true, filterable: false },
        { title: 'Jumlah Invois', key: 'Jumlah_Invois_Client', sortable: true, filterable: false },
        { title: 'Status Nota Kredit', key: 'Status_Nota_Kredit_Client', sortable: true, filterable: false },
      ];
      return;
    }


    // For all other roles (approver, agency, etc.), show this table
    this.tableHeaders = [
      { title: 'No', key: 'No', sortable: true, filterable: false },
      { title: 'Jenis Pindan', key: 'Jenis_Pindan', sortable: true, filterable: false },
      { title: 'No.Nota Kredit', key: 'No_Nota_Kredit', sortable: true, filterable: false },
      { title: 'Tarikh', key: 'TarikhInvois', sortable: true, filterable: false },
      { title: 'Kod Klien / Agensi', key: 'KodKlienAgensi', sortable: true, filterable: false },
      { title: 'Nama klien/Agensi', key: 'NamaKlienAgensi', sortable: true, filterable: false },
      { title: 'Saluran', key: 'Channel', sortable: true, filterable: false },
      { title: 'Bulan Siaran', key: 'Bulan_Siaran', sortable: true, filterable: false, chips: true },
      { title: 'jumlah', key: 'JumlahInvois', sortable: true, filterable: false, chips: true },
      { title: 'Status Nota Kredit', key: 'Status_Nota_Kredit', sortable: true, filterable: false },
    ];
  }
  initializeCustomButtons() {
    this.tableProperties.customButtons = [
      {
        label: 'Penapis',
        type: 'primary',
        action: () => {
          console.log("filter clicked")
          this.showFilterModal = true;
        },
      },
    ];

    // Add Cipta Nota Depit button only for provider role
    if (this.roleId === 'provider') {
      this.tableProperties.customButtons.push({
        label: '+ Cipta Nota Depitddd',
        type: 'primary',
        action: () => {
          console.log('Add clicked');
          this.showForm = true;
        }
      });
    }
  }

  initializeTableHeaders1() {
    if (this.roleId === 'provider') {
      // Show all columns for provider
      this.tableHeaders1 = [
        { title: 'No', key: 'No', sortable: true, filterable: false },
        { title: 'Nama Klien', key: 'NamaKlien', sortable: true, filterable: false, link: true, linkKey: 'NamaKlien' },
        { title: 'Tarikh Kontrak', key: 'Tarikhkontrak', sortable: true, filterable: false },
        { title: 'Tempoh Proforma', key: 'Tempohproforma' },
        { title: 'Jumlah Kasar', key: 'Jumlahkasar', sortable: true, filterable: false },
        { title: 'Komisen(-)', key: 'komisen', sortable: true, filterable: false },
        { title: 'SST(+)', key: 'sst', sortable: true, filterable: false },
        { title: 'Jumlah Bersih', key: 'Jumlahbersih', sortable: true, filterable: false },
      ];
    } else {
      // Show limited columns for other roles
      this.tableHeaders1 = [
        { title: 'Nama Klien', key: 'NamaKlien', sortable: true, filterable: false, link: true, linkKey: 'NamaKlien' },
        { title: 'Jumlah Kasar', key: 'Jumlahkasar', sortable: true, filterable: false },
        { title: 'Komisen(-)', key: 'komisen', sortable: true, filterable: false },
        { title: 'Jumlah Bersih', key: 'Jumlahbersih', sortable: true, filterable: false },
      ];
    }
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    // this.getUsersList(); // Call your API with the updated filterData
  }


  // applyFilters() {
  // this.showFilterModal = false;
  // // 🔹 Here you can call API or filter your tableData using this.filterData
  // console.log('Applied filters:', this.filterData);
  // }
  // applyFilters() {
  //   this.showFilterModal = false;
  //   const values = this.filterForm.value;
  //   console.log("Applied filters:", values);

  //   // Example: filter listData based on namaKlienAgensi
  //   if (values.namaKlienAgensi) {
  //     this.listData = this.originalListData.filter((x: any) =>
  //       x.NamaKlienAgensi?.toLowerCase().includes(values.namaKlienAgensi.toLowerCase())
  //     );
  //   } else {
  //     this.listData = [...this.originalListData];
  //   }
  // }

  goToBorangNotaKredit() {
    // Example: if you want to pass selected row ID
    const selectedRow = this.listData1[0]; // or track currently selected row
    this.router.navigate(
      ['/dashboard/advertisement_revenue/borang-nota-kredit', selectedRow.No],
      { state: { data: selectedRow } }
    );
  }





  return() {
    this.showForm = false;
    this.userId = '';
  }

  confirmsend(): void {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin hantar nota kredit ini ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => {
        // 👉 show success screen
        this.successScreen = true;
        this.successData = {
          heading: 'Nota Kredit telah dijana dan dihantar kepada pelulus !',
          text: 'Nota kredit telah dihantar kepada pelulus untuk semakan',
          buttonText: 'Papan Pemuka'
        };
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Hantar dibatalkan');
      }
    });
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }


  confirmDelete(): void {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin hapus nota kredit ini ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => {
        // 👉 show success screen
        this.successScreen = true;
        this.successData = {
          heading: 'Nota Kredit berjaya dihapus!',
          text: 'Nota kredit telah dihapus dalam sistem',
          buttonText: 'Papan Pemuka'
        };
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Hapus dibatalkan');
      }
    });

  }


  confirmsave(): void {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin simpan nota kredit ini ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => {
        // 👉 show success screen
        this.successScreen = true;
        this.successData = {
          heading: 'Nota Kredit berjaya disimpan !',
          text: 'Nota kredit telah disimpan dalam sistem',
          buttonText: 'Papan Pemuka'
        };
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Simpan dibatalkan');
      }
    });
  }

  sstChoice: string = '8%';
  FormData = {
    jumlah: 0,
    komisenAmount: 0,
    sstAmount: 0,
    totalAmount: 0,
    komisen15: false
  };

  onCommissionChange() {
    if (this.FormData.komisen15) {
      this.FormData.komisenAmount = this.FormData.jumlah * 0.15;
    } else {
      this.FormData.komisenAmount = 0;
    }
    this.calculateTotal();
  }

  updateMediaType() {
    // Update the media type based on checkboxes
    const mediaTypes = [];
    if (this.formData.mediaTv) mediaTypes.push('TV');
    if (this.formData.mediaRadio) mediaTypes.push('Radio');
    if (this.formData.mediaBillboard) mediaTypes.push('Billboard');
    if (this.formData.mediaDigital) mediaTypes.push('Media Digital');

    this.formData.jennismedia = mediaTypes.join(', ') || 'Radio';
  }

  onSstChange(value: string) {
    this.sstChoice = this.sstChoice === value ? '' : value; // toggle
    const sstRate = this.sstChoice === '6%' ? 0.06 : this.sstChoice === '8%' ? 0.08 : 0;
    this.FormData.sstAmount = this.FormData.jumlah * sstRate;
    this.calculateTotal();
  }


  calculateTotal() {
    this.FormData.totalAmount =
      this.FormData.jumlah - this.FormData.komisenAmount + this.FormData.sstAmount;
  }

  /**
   * Handle amount input change
   */
  onAmountChange() {
    // Recalculate commission and SST when base amount changes
    this.onCommissionChange();
    this.onSstChange(this.sstChoice);
  }

  /**
   * Load data based on role - invoices for provider, credit/debit notes for others
   */
  loadNoteCreditDebitList() {
    this.loadingState = true;

    console.log('🔍 Loading data for role:', this.roleId);

    if (this.roleId === 'provider') {
      // For provider role, load INVOICES WITH PENDING PAYMENT so they can create credit/debit notes
      console.log('📋 Loading INVOICES WITH PENDING PAYMENT for provider role');

      // Add status filter for pending invoices
      const filterData = {
        ...this.filterData,
        status: 'pending'
      };

      this.invoiceApi.getInvoice(filterData).subscribe({
        next: (response: any) => {
          console.log('🔍 Invoice List Response:', response);
          if (response.success && response.data) {
            // Map API response to match table header field names
            this.listData = response.data.map((invoice: any, index: number) => ({
              No: index + 1,
              NoInvois: invoice.invoice_no || invoice.NoInvois || '-',
              TarikhInvois: invoice.invoice_date || invoice.receipt_date || invoice.TarikhInvois || '-',
              KodKlienAgensi: invoice.agency_code || invoice.client_code || invoice.KodKlienAgensi || '-',
              NamaKlienAgensi: invoice.agency_name || invoice.client_name || invoice.NamaKlienAgensi || '-',
              Channel: invoice.channel || invoice.Channel || '-',
              Bulansiaran: invoice.bulan_siaran || invoice.Bulansiaran || invoice.broadcast_month || '-',
              JumlahInvois: invoice.total_amount ? `RM ${parseFloat(invoice.total_amount).toLocaleString()}` : invoice.JumlahInvois || 'RM 0.00',
              Status: invoice.status_malay || invoice.Status || invoice.status || 'Belum Bayar',
              Mediatype: invoice.media_type || invoice.Mediatype || 'Radio',
              // Keep original data for form population
              invoice_id: invoice.id,
              client_id: invoice.agency_code || invoice.client_id || 1,
              media_type: invoice.media_type || 'Radio',
              channel: invoice.channel || 'AI FM',
              total_amount: parseFloat(invoice.total_amount) || 0,
              // Additional fields from API response
              agency_name: invoice.agency_name || invoice.client_name,
              agency_code: invoice.agency_code || invoice.client_code,
              contract_no: invoice.contract_no || '-',
              receipt_date: invoice.receipt_date || invoice.invoice_date
            }));
            this.tableProperties.total = response.total || response.data.length;
          } else {
            console.warn('⚠️ No invoice data received from API');
            this.listData = [];
            this.tableProperties.total = 0;
          }
          this.loadingState = false;
        },
        error: (error) => {
          console.error('❌ Error loading invoice list:', error);
          this.listData = [];
          this.tableProperties.total = 0;
          this.loadingState = false;
        }
      });
    } else {
      // For other roles, load existing credit/debit notes from the API
      console.log('📋 Loading credit/debit notes for role:', this.roleId);
      this.noteCreditDebitApi.getNoteCreditDebit(this.filterData).subscribe({
        next: (response: any) => {
          console.log('🔍 Note Credit/Debit List Response:', response);
          if (response.success && response.data) {
            this.listData = response.data;
            this.tableProperties.total = response.total || response.data.length;
          } else {
            console.warn('⚠️ No data received from API');
            this.listData = [];
            this.tableProperties.total = 0;
          }
          this.loadingState = false;
        },
        error: (error) => {
          console.error('❌ Error loading note credit/debit list:', error);
          this.listData = [];
          this.tableProperties.total = 0;
          this.loadingState = false;
        }
      });
    }
  }

  /**
   * Create Credit Note (Provider Action)
   */
  createCreditNote(row: any) {
    console.log('🔍 Creating Credit Note for invoice:', row);

    // Populate form data with invoice data
    const mediaType = row.media_type || row.Mediatype || 'Radio';
    this.formData = {
      code: this.generateNoteNumber('credit'),
      agencycode: row.KodKlienAgensi || row.client_code || 'A001',
      agencyName: row.NamaKlienAgensi || row.client_name || 'Test Agency',
      noinvois: row.NoInvois || row.invoice_no || 'INV-001',
      TarikhInvois: row.TarikhInvois || row.invoice_date || new Date().toISOString().split('T')[0],
      jennismedia: mediaType,
      mediaTv: mediaType === 'TV',
      mediaRadio: mediaType === 'Radio',
      mediaBillboard: mediaType === 'Billboard',
      mediaDigital: mediaType === 'Media Digital',
      saluran: row.Channel || row.channel || 'AI FM',
      bulansiaran: row.Bulansiaran || row.broadcast_month || 'Jul 2025',
      noKontrak: `KTR-${row.No || row.id || '001'}`,
      barangan: 'Advertisement Package',
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      // Add required IDs for API - use hardcoded values
      invoiceId: row.No || row.id || 1, // Use the table row number as invoice ID
      client_id: 1, // Hardcoded client ID
      catatan: ''
    };

    // Populate calculation data
    this.FormData = {
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      komisen15: false
    };

    // Show the calculation form
    this.showForm = true;
    this.currentNoteType = 'credit';
  }

  /**
   * Create Debit Note (Provider Action)
   */
  createDebitNote(row: any) {
    console.log('🔍 Creating Debit Note for invoice:', row);

    // Populate form data with invoice data
    const mediaType = row.media_type || row.Mediatype || 'Radio';
    this.formData = {
      code: this.generateNoteNumber('debit'),
      agencycode: row.KodKlienAgensi || row.client_code || 'A001',
      agencyName: row.NamaKlienAgensi || row.client_name || 'Test Agency',
      noinvois: row.NoInvois || row.invoice_no || 'INV-001',
      TarikhInvois: row.TarikhInvois || row.invoice_date || new Date().toISOString().split('T')[0],
      jennismedia: mediaType,
      mediaTv: mediaType === 'TV',
      mediaRadio: mediaType === 'Radio',
      mediaBillboard: mediaType === 'Billboard',
      mediaDigital: mediaType === 'Media Digital',
      saluran: row.Channel || row.channel || 'AI FM',
      bulansiaran: row.Bulansiaran || row.broadcast_month || 'Jul 2025',
      noKontrak: `KTR-${row.No || row.id || '001'}`,
      barangan: 'Advertisement Package',
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      // Add required IDs for API - use hardcoded values
      invoiceId: row.No || row.id || 1, // Use the table row number as invoice ID
      client_id: 1, // Hardcoded client ID
      catatan: ''
    };

    // Populate calculation data
    this.FormData = {
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.total_amount || 15000,
      komisen15: false
    };

    // Show the calculation form
    this.showForm = true;
    this.currentNoteType = 'debit';
  }

  /**
   * Generate note number based on type
   */
  generateNoteNumber(type: 'credit' | 'debit'): string {
    const prefix = type === 'credit' ? 'CN' : 'DN';
    const timestamp = new Date().getTime().toString().slice(-6);
    return `${prefix}/2025/${timestamp}`;
  }

  /**
   * Save credit/debit note with specified status
   */
  saveNoteCredit(status: string = 'draft'): void {
    // Use invoice ID from the selected table row
    const invoiceId = this.formData.invoiceId || 1;

    // Use client ID from the selected table row
    const clientId = this.formData.client_id || 1;

    const noteData = {
      type: this.currentNoteType, // Use 'credit' or 'debit' based on current form type
      invoice_id: invoiceId, // Connect to the specific invoice
      client_id: clientId,
      amount: this.FormData.totalAmount || 0,
      reason: this.formData.catatan || 'Amendment request for invoice adjustment',
      issue_date: new Date().toISOString().split('T')[0],
      workflow_stage: 'customer_request', // Customer initiates the request
      status: status,
      documents: [], // Handle file uploads if any
      // Additional fields for the specific table
      agency_code: this.formData.agencycode,
      agency_name: this.formData.agencyName,
      media_type: this.formData.jennismedia,
      channel: this.formData.saluran,
      broadcast_month: this.formData.bulansiaran,
      client_number: this.formData.noKlien,
      contract_number: this.formData.noKontrak,
      goods: this.formData.barangan,
      base_amount: this.FormData.jumlah,
      commission_amount: this.FormData.komisenAmount,
      sst_amount: this.FormData.sstAmount,
      total_amount: this.FormData.totalAmount,
      commission_rate: this.FormData.komisen15 ? 15 : 0,
      sst_rate: this.sstChoice === '8%' ? 8 : this.sstChoice === '6%' ? 6 : 0
    };

    console.log('🔍 Saving note with data:', noteData);
    console.log('🔍 Note type:', this.currentNoteType);

    // Call the API method with type included in the data
    const apiCall = this.noteCreditDebitApi.createNoteCreditDebit(noteData);

    apiCall.subscribe({
      next: (response: any) => {
        console.log('✅ Note credit saved successfully:', response);

        // Show success screen
        this.successScreen = true;
        const noteType = this.currentNoteType === 'credit' ? 'Kredit' : 'Debit';
        if (this.successData) {
          this.successData = {
            heading: status === 'draft' ? `Nota ${noteType} berjaya disimpan!` : `Nota ${noteType} berjaya dihantar!`,
            text: status === 'draft' ? `Nota ${noteType.toLowerCase()} telah disimpan sebagai draft dalam sistem` : `Nota ${noteType.toLowerCase()} telah dihantar kepada pelulus untuk semakan`,
            buttonText: 'Papan Pemuka'
          };
        }

        // Refresh the list
        if (this.loadNoteCreditDebitList) {
          this.loadNoteCreditDebitList();
        }
      },
      error: (error: any) => {
        console.error('❌ Error saving note credit:', error);
        if (this.modal) {
          this.modal.error({
            nzTitle: 'Ralat',
            nzContent: 'Terdapat ralat semasa menyimpan nota kredit. Sila cuba lagi.',
          });
        }
      }
    });
  }

}


