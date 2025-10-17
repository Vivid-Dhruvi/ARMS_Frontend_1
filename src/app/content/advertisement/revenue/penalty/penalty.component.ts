import { CommonModule } from '@angular/common';
import { Component, Input, input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { ListTableComponent } from '../../../../components/list-table/list-table.component';
import { SeniorPenalityService } from '../../../../services/senior-penality/senior-penality.service';
import { filter } from 'rxjs';
import {  TableHeader } from '../../../../components/list-table/list-table.component';

// Interfaces for main table
export interface PenaltyData {
  id: number;
  No: number;
  No_Penaliti: string;
  Tarikh_Penalti: string;
  No_Invois: string;
  Tarikh_Invois: string;
  Jumlah_Penalti: number;
  Jenis_Penalti: string;
  Status: 'Belum Bayar' | 'Selesai';
  Workflow_Status: string;
  Submitted_By: string;
  Submitted_At: string;
  Approved_By: string;
  Approved_At: string;
}

// Interfaces for child table
export interface ProformaData {
  no: number;
  invoice_no: string;
  invoice_date: string;
  invoice_amount: string;
  amount_paid: string;
  outstanding_amount: string;
  months_overdue: string;
  penalty_rate: string;
  penalty_amount: string;
  total_amount: string;
  surat_peringatan: string;
  // Legacy fields for backward compatibility
  amount?: string;
  is_paid?: string;
  amount_of_arrear?: string;
  Surat_Peringatan?: string;
}

export interface TableProperties {
  showPagination: boolean;
  pageIndex: number;
  pageSize: number;
  bordered: boolean;
  searchable?: boolean;
  customButtons?: {
    label: string;
    type: 'primary' | 'default';
    // action:() => Void;
    action: () => void;
  }[];
  chipsColor?: { [key: string]: { [status: string]: string } };
  chipsBackground?: { [key: string]: { [status: string]: string } };
  total: number;
}

// Filter interface
export interface FilterData {
  keywords: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  pageSize: number;
  pageNumber: number;
  filters: { [key: string]: any[] };
}

@Component({
  selector: 'app-penalty',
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
    NzDescriptionsModule
  ],
  templateUrl: './penalty.component.html',
  styleUrls: ['./penalty.component.scss']
})
export class PenaltyComponent implements OnInit {
  @Input() roleId: any = localStorage.getItem('user_role');
  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  role: any = 'client';
  performaInvoisId: any = '';
  usersList: any = [];
  listData: PenaltyData[] = [];
  proformaListData: ProformaData[] = [];
  totalOutstanding: number = 0;
  tableHeaders: TableHeader[] = [];

  // 🔹 Full headers for other roles
  tableHeadersFull: TableHeader[] = [

    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'No.Penaliti', key: 'No_Penaliti', sortable: true, filterable: false, link: true, linkKey:'No_Penaliti' },
    { title: 'Tarikh Penalti', key: 'Tarikh_Penalti', sortable: true, filterable: true },
    { title: 'No.Invois', key: 'No_Invois', sortable: true, filterable: true, link: true, linkKey:'No_Invois' },
    { title: 'Tarikh.Invois', key: 'Tarikh_Invois', sortable: true, filterable: false },
    { title: 'Jumlah Penalti', key: 'Jumlah_Penalti', sortable: true, filterable: false },
    { title: 'Jenis Penalti', key: 'Jenis_Penalti', sortable: true, filterable: false, link: true, linkKey:'Jenis_Penalti' },
    { title: 'Status', key: 'Status', sortable: true, filterable: false, chips: true },
  ];

  // 🔹 Approver-only columns
  tableHeadersApprover: TableHeader[] = [

    { title: 'No', key: 'No', sortable: true, filterable: false },
    { title: 'No.Penaliti', key: 'No_Penaliti', sortable: true, filterable: false, link: true, linkKey:'No_Penaliti' },
    { title: 'Tarikh Penalti', key: 'Tarikh_Penalti', sortable: true, filterable: true },
    { title: 'No.Invois', key: 'No_Invois', sortable: true, filterable: true, link: true, linkKey:'No_Invois' },
    { title: 'Tarikh.Invois', key: 'Tarikh_Invois', sortable: true, filterable: false },
    { title: 'Kodi Klien/Agensi', key: 'Kod_Klien_Agensi', sortable: true, filterable: false },
    { title: 'Nama Klien/Agensi', key: 'Nama_Klien_Agensi', sortable: true, filterable: false },
    { title: 'Jumlah Penalti', key: 'Jumlah_Penalti', sortable: true, filterable: false },
    { title: 'Jenis Penalti', key: 'Jenis_Penalti', sortable: true, filterable: false, link: true, linkKey:'Jenis_Penalti' },
    { title: 'Status', key: 'Status', sortable: true, filterable: false, chips: true },
  ];

  // 🔹 Active header set used by template

  proformatableHeaders: TableHeader[] = [
    { title: 'No', key: 'no', sortable: true, filterable: false },
    { title: 'No.Invois', key: 'invoice_no', sortable: true, filterable: false },
    { title: 'Tarikh Invois', key: 'invoice_date', sortable: true, filterable: false },
    { title: 'Jumlah Invois', key: 'invoice_amount', sortable: true, filterable: false },
    { title: 'Jumlah Dibayar', key: 'amount_paid', sortable: true, filterable: false },
    { title: 'Jumlah Tunggakan', key: 'outstanding_amount', sortable: true, filterable: false },
    { title: 'Bulan Lewat', key: 'months_overdue', sortable: true, filterable: false },
    { title: 'Kadar Penalti (%)', key: 'penalty_rate', sortable: true, filterable: false },
    { title: 'Jumlah Penalti', key: 'penalty_amount', sortable: true, filterable: false },
    { title: 'Jumlah Keseluruhan', key: 'total_amount', sortable: true, filterable: false },
    { title: 'Surat Peringatan', key: 'surat_peringatan', sortable: true, filterable: false },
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

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.performainvoiceId(row.id),
    },
  ];

  showFilterModal = false;
  selectedPenalty: any = null;

  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    searchable: false,
    customButtons: [],
    chipsColor: {
      Status: {
        'Belum Bayar': '#DC3545',
        'Selesai': '#1C6552',
      },
    },
    chipsBackground: {
      Status: {
        'Belum Bayar': '#F8D7DA',
        'Selesai': '#E1F8EE',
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

  filterData: FilterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc',
    pageSize: 5,
    pageNumber: 1,
    filters: {},
  };

  total = 0;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private Proforma: SeniorPenalityService,
    private modal: NzModalService,
    private image: NzImageService
  ) { }

  async ngOnInit() {
    this.role = this.route.snapshot.queryParamMap.get('role');
    if (this.roleId != 'agency') {
      this.tableHeaders = this.tableHeadersApprover;
      this.tableProperties.searchable = true;

      // Only show "Check Overdue Invoices" button for provider role
      if (this.roleId === 'provider') {
        this.tableProperties.customButtons = [
          {
            label: 'Check Overdue Invoices', type: 'primary', action: () => {
              this.getOverdueInvoices();
            },
          },
          {
            label: 'Penapis', type: 'default', action: () => {
              this.showFilterModal = true;
              this.addMedia();
            },
          },
        ];
      } else if (this.roleId === 'approver') {
        // For approver role, only show filter button (no overdue check or refresh buttons)
        this.tableProperties.customButtons = [
          {
            label: 'Penapis', type: 'default', action: () => {
              this.showFilterModal = true;
              this.addMedia();
            },
          },
        ];
      }
    } else {
      this.tableHeaders = this.tableHeadersFull;
    }

     this.getpenalty();

    this.route.paramMap.subscribe(params => {
      const performaInvoisId = params.get('id');
      if (performaInvoisId) {
        this.performainvoiceId(performaInvoisId, false);
      } else {
        this.resetperformainvoiceId(false);
      }
    });
  }

  // performainvoiceId(id: any, navigate: boolean = true) {
  //   this.performaInvoisId = id;
  //   if (id) {
  //     this.loadingState = true;
  //     this.Proforma.getApplicantData(id).subscribe({
  //       next: (response: any) => {
  //         if (response.success) {
  //           this.formData = response.data;
  //         }
  //         this.loadingState = false;
  //       },
  //       error: (err) => {
  //         console.error('Error fetching penalty details:', err);
  //         this.loadingState = false;
  //       }
  //     });
  //   }
  //   if (navigate) {
  //     this.router.navigate(['/dashboard/advertisement_revenue/penalty', id]);
  //   }
  // }
performainvoiceId(id: number | string, navigate: boolean = true): void {
  if (!id) return;

  this.performaInvoisId = id;
  this.loadingState = true;

  this.Proforma.getApplicantData(id).subscribe({
    next: (response: any) => {
      if (response && response.success && response.data) {
        // Map the penalty data to form data including reminder dates
        this.formData = {
          id: response.data.id, // Add the penalty ID
          penalty_no: response.data.penalty_no,
          penalty_date: response.data.penalty_date,
          reference_letter_no: response.data.reference_letter_no || '-',
          agency: response.data.Agency || response.data.agency,
          invoice_no: response.data.invoice_no,
          invoice_date: response.data.invoice_date,
          amount: response.data.amount,
          outstanding_amount: response.data.outstanding_amount,
          total_amount: response.data.total_amount,
          type_of_penalty: response.data.type_of_penalty,
          surat_peringatan: response.data.surat_peringatan || 'SP1',
          // Add reminder dates from response
          sp1_date: response.data.reminder_dates?.sp1_date || null,
          sp2_date: response.data.reminder_dates?.sp2_date || null,
          sp3_date: response.data.reminder_dates?.sp3_date || null
        };

        // Calculate detailed penalty information for display
        const invoiceAmount = parseFloat(response.data.outstanding_amount || 0);
        const penaltyAmount = parseFloat(response.data.amount || 0);
        const totalAmount = parseFloat(response.data.total_amount || 0);
        const penaltyRate = 1; // 1% as per business logic
        const monthsOverdue = penaltyAmount > 0 ? Math.ceil(penaltyAmount / (invoiceAmount * 0.01)) : 0;

        // Create detailed invoice calculation data for display
        this.proformaListData = [{
          no: 1,
          invoice_no: response.data.invoice_no,
          invoice_date: this.formatDate(response.data.invoice_date),
          invoice_amount: `RM ${invoiceAmount.toLocaleString('ms-MY', {minimumFractionDigits: 2})}`,
          amount_paid: 'RM 0.00', // Always 0 for penalties
          outstanding_amount: `RM ${invoiceAmount.toLocaleString('ms-MY', {minimumFractionDigits: 2})}`,
          months_overdue: `${monthsOverdue} bulan`,
          penalty_rate: `${penaltyRate}%`,
          penalty_amount: `RM ${penaltyAmount.toLocaleString('ms-MY', {minimumFractionDigits: 2})}`,
          total_amount: `RM ${totalAmount.toLocaleString('ms-MY', {minimumFractionDigits: 2})}`,
          surat_peringatan: response.data.surat_peringatan || 'SP1' // This should show SP1, SP2, or SP3
        }];


        this.totalOutstanding = totalAmount;
      } else {
        this.formData = {} as any;
        this.proformaListData = [];
        this.totalOutstanding = 0;
      }
      this.loadingState = false;
    },
    error: (err) => {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: 'Failed to fetch penalty details',
        nzOkText: 'OK'
      });
      this.loadingState = false;
    }
  });

  if (navigate) {
    this.router.navigate(['/dashboard/advertisement_revenue/penalty', id]);
  }
}



  resetperformainvoiceId(navigate: boolean = true) {
    this.performaInvoisId = '';
    if (navigate) {
      this.router.navigate(['dashboard/advertisement_revenue/penalty']);
    }
  }

  getpenalty() {
    this.loadingState = true;
    this.Proforma.getlistdata().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.listData = response.data.map((item: any, index: number) => ({
            id: item.id,
            No: index + 1,
            No_Penaliti: item.penalty_no,
            Tarikh_Penalti: this.formatDate(item.penalty_date),
            No_Invois: item.invoice_no,
            Tarikh_Invois: this.formatDate(item.invoice_date),
            Kod_Klien_Agensi: item.Agency?.id || item.agency || '-',
            Nama_Klien_Agensi: item.Agency?.name || '-',
            Jumlah_Penalti: parseFloat(item.amount || 0),
            Jenis_Penalti: item.type_of_penalty || item.surat_peringatan || 'SP1',
            Status: item.is_paid ? 'Selesai' : 'Belum Bayar',
            Workflow_Status: item.workflow_status || 'draft',
            Submitted_By: item.submitted_by_user?.name || '-',
            Submitted_At: item.submitted_at ? this.formatDate(item.submitted_at) : '-',
            Approved_By: item.approved_by_user?.name || '-',
            Approved_At: item.approved_at ? this.formatDate(item.approved_at) : '-',
          })) as PenaltyData[];
          this.tableProperties.total = response.data.length;
        }
        this.loadingState = false;
      },
      error: (err) => {
        this.listData = [];
        this.loadingState = false;
      }
    });

    // this.proformaListData = this.Proforma.getChildTableListDummy().map((item: any) => ({
    //   ...item,
    //   Surat_Peringatan: item.Surat_Peringatan.toString(),
    // })) as ProformaData[];

    this.totalOutstanding = this.proformaListData.reduce((sum, item) => {
      let amount = parseFloat(
        (item.amount_of_arrear || '0')
          .toString()
          .replace(/[^\d.-]/g, '')
      );
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  }

  // Get overdue invoices and auto-calculate penalties
  getOverdueInvoices() {
    this.loadingState = true;
    this.Proforma.getOverdueInvoices().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          // Display overdue invoices in the table
          this.listData = response.data.map((item: any, index: number) => ({
            id: item.id,
            No: index + 1,
            No_Penaliti: 'AUTO-CALC', // Will be generated
            Tarikh_Penalti: this.formatDate(new Date().toISOString()),
            No_Invois: item.invoice_no,
            Tarikh_Invois: this.formatDate(item.invoice_date),
            Kod_Klien_Agensi: item.client_id || '-',
            Nama_Klien_Agensi: item.client_name || '-',
            Jumlah_Penalti: parseFloat(item.penalty_amount || 0),
            Jenis_Penalti: `SP${item.surat_peringatan || '1'} (${item.months_overdue} months)`,
            Status: 'Belum Bayar',
            days_overdue: item.days_overdue,
            outstanding_amount: item.outstanding_amount,
            total_amount: item.total_amount
          })) as PenaltyData[];

          this.tableProperties.total = response.data.length;

          // Auto-calculate penalties after finding overdue invoices
          this.calculateAutomaticPenalties();
        }
        this.loadingState = false;
      },
      error: (err) => {
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to fetch overdue invoices',
          nzOkText: 'OK'
        });
        this.listData = [];
        this.loadingState = false;
      }
    });
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }

    const filters: { [key: string]: any[] } = {};
    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters[item.key] = item.value;
      }
    });
    this.filterData.filters = filters;
  }

  addMedia() {
  }

  onSubmit(type: number) {
    if (type === 5) {
      // Hantar/Bayar button - Different behavior based on role
      if (this.roleId === 'approver') {
        // Approver role - Approve and send to client
        this.modal.confirm({
          nzTitle: 'Adakah anda pasti?',
          nzContent: 'Adakah anda pasti ingin meluluskan penalti ini dan hantar kepada pelanggan?',
          nzOnOk: () => {
            this.approvePenaltyAndSendToClient();
          }
        });
      } else if (this.roleId === 'provider') {
        // Provider role - Send for approval
        this.modal.confirm({
          nzTitle: 'Adakah anda pasti?',
          nzContent: 'Adakah anda pasti ingin hantar maklumat penalti ini kepada pelulus?',
          nzOnOk: () => {
            this.submitPenaltyForApproval();
          }
        });
      } else {
        // Client role - Pay penalty
        this.modal.confirm({
          nzTitle: 'Adakah anda pasti?',
          nzContent: 'Adakah anda pasti ingin membayar penalti ini?',
          nzOnOk: () => {
            this.payPenalty();
          }
        });
      }
    } else if (type === 0) {
      // Simpan button - Save reminder letter
      this.modal.confirm({
        nzTitle: 'Adakah anda pasti?',
        nzContent: 'Adakah anda pasti ingin simpan maklumat penalti ini?',
        nzOnOk: () => {
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '8', message: 'Reminder letter saved successfully' }
          });
        }
      });
    }
  }

  // Pay penalty (Client action)
  payPenalty() {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;

    if (!penaltyId) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: 'Missing penalty ID',
        nzOkText: 'OK'
      });
      return;
    }

    this.loadingState = true;
    this.Proforma.updatePenaltyStatus(penaltyId, { status: 'paid' }).subscribe({
      next: (response: any) => {
        this.modal.success({
          nzTitle: 'Success',
          nzContent: 'Penalty has been paid successfully',
          nzOkText: 'OK'
        });

        // Navigate to result page
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: { resultType: '9', message: 'Penalty paid successfully' }
        });
        this.loadingState = false;
      },
      error: (err: any) => {
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to pay penalty',
          nzOkText: 'OK'
        });
        this.loadingState = false;
      }
    });
  }

  // Approve penalty and send to client
  approvePenaltyAndSendToClient() {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;
    const userId = localStorage.getItem('user_id') || localStorage.getItem('id');

    if (!penaltyId || !userId) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: `Missing penalty ID (${penaltyId}) or user ID (${userId})`,
        nzOkText: 'OK'
      });
      return;
    }

    this.loadingState = true;
    this.Proforma.approvePenalty(penaltyId, userId, 'Approved and sent to client').subscribe({
      next: (response: any) => {
        // After approval, automatically generate reminder letters
        this.generateReminderLettersAfterApproval(penaltyId, userId);
      },
      error: (err: any) => {
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to approve penalty',
          nzOkText: 'OK'
        });
        this.loadingState = false;
      }
    });
  }

  // Generate SP1 reminder letter after approval
  private generateReminderLettersAfterApproval(penaltyId: any, userId: any) {
    // Generate only SP1 reminder letter
    const reminderData = {
      penalty_id: penaltyId,
      reminder_number: 1, // Only SP1
      template_type: 'rtm_standard',
      status: 'generated',
      generated_by: userId,
      custom_message: 'Reminder letter SP1 auto-generated after approval',
      generated_at: new Date().toISOString()
    };

    this.Proforma.createReminderLetter(reminderData).subscribe({
      next: (response: any) => {
        // Update penalty SP status to SP1
        this.updatePenaltySPStatus(1);

        this.modal.success({
          nzTitle: 'Success',
          nzContent: 'Penalty approved and SP1 reminder letter generated successfully',
          nzOkText: 'OK'
        });

        // Navigate to result page
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: { resultType: '7', message: 'Penalty approved and SP1 reminder letter generated successfully' }
        });
        this.loadingState = false;
      },
      error: (error: any) => {
        // Show detailed error message
        this.modal.error({
          nzTitle: 'Error Details',
          nzContent: `
            <div>
              <p><strong>Status:</strong> ${error.status} ${error.statusText}</p>
              <p><strong>Message:</strong> ${error.error?.message || error.message}</p>
              <p><strong>Penalty ID:</strong> ${penaltyId}</p>
              <p><strong>User ID:</strong> ${userId}</p>
            </div>
          `,
          nzWidth: '500px',
          nzOkText: 'OK'
        });

        this.loadingState = false;
      }
    });
  }

  // Submit penalty for approval
  submitPenaltyForApproval() {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;
    const userId = localStorage.getItem('user_id') || localStorage.getItem('id');

    if (!penaltyId || !userId) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: `Missing penalty ID (${penaltyId}) or user ID (${userId})`,
        nzOkText: 'OK'
      });
      return;
    }

    this.loadingState = true;
    this.Proforma.submitPenaltyForApproval(penaltyId, userId).subscribe({
      next: (response: any) => {
        this.modal.success({
          nzTitle: 'Success',
          nzContent: 'Penalty has been submitted for approval successfully',
          nzOkText: 'OK'
        });

        // Navigate to result page
        this.router.navigate(['/result/advertisement_material'], {
          queryParams: { resultType: '7', message: 'Successfully sent for approval' }
        });
        this.loadingState = false;
      },
      error: (err: any) => {
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to submit penalty for approval',
          nzOkText: 'OK'
        });
        this.loadingState = false;
      }
    });
  }

  // Calculate automatic penalties (called automatically after finding overdue invoices)
  calculateAutomaticPenalties() {
    this.loadingState = true;
    this.Proforma.calculateAutomaticPenalties().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.modal.success({
            nzTitle: 'Penalties Calculated!',
            nzContent: `✅ ${response.message}<br/><br/>📊 Processed: ${response.data.processed} invoices<br/>🆕 Created: ${response.data.created} new penalties<br/>🔄 Updated: ${response.data.updated} existing penalties<br/>❌ Errors: ${response.data.errors}<br/><br/>Penalty list will be refreshed automatically.`,
            nzOkText: 'OK'
          });
          // Refresh the penalty list to show updated data
          this.getpenalty();
        }
        this.loadingState = false;
      },
      error: (err: any) => {
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to calculate automatic penalties',
          nzOkText: 'OK'
        });
        this.loadingState = false;
      }
    });
  }

  // TEST METHODS - Commented out for production, will be replaced by cron job
  /*
  updateInvoiceDatesForTesting(daysBack: number) { ... }
  resetInvoiceDatesForTesting() { ... }
  // Generate reminder letter for approver
  generateReminderLetter() {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;

    if (!penaltyId) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: 'Missing penalty ID',
        nzOkText: 'OK'
      });
      return;
    }

    // Show confirmation modal
    this.modal.confirm({
      nzTitle: 'Generate Reminder Letter',
      nzContent: 'Are you sure you want to generate a reminder letter for this penalty?',
      nzOnOk: () => {
        this.loadingState = true;

        // Get current user info
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const userId = currentUser.id;

        // Determine reminder number based on current status
        const currentSP = this.formData?.surat_peringatan || 'SP1';
        const reminderNumber = parseInt(currentSP.replace('SP', ''));
        const nextReminderNumber = reminderNumber + 1;

        // Prepare reminder letter data
        const reminderData = {
          penalty_id: penaltyId,
          reminder_number: nextReminderNumber,
          template_type: 'rtm_standard',
          status: 'draft',
          generated_by: userId,
          custom_message: `Reminder letter SP${nextReminderNumber} generated by approver`,
          generated_at: new Date().toISOString()
        };

        // Create reminder letter
        this.Proforma.createReminderLetter(reminderData).subscribe({
          next: (response: any) => {
            if (response.success) {
              this.modal.success({
                nzTitle: 'Success',
                nzContent: `Reminder letter SP${nextReminderNumber} generated successfully`,
                nzOkText: 'OK'
              });

              // Update the penalty's surat_peringatan status
              this.updatePenaltySPStatus(nextReminderNumber);

              // Refresh the penalty data
              this.performainvoiceId(penaltyId);
            }
            this.loadingState = false;
          },
          error: (err: any) => {
            this.modal.error({
              nzTitle: 'Error',
              nzContent: 'Failed to generate reminder letter',
              nzOkText: 'OK'
            });
            this.loadingState = false;
          }
        });
      }
    });
  }

  */

  // Update penalty SP status
  private updatePenaltySPStatus(reminderNumber: number) {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;
    const spField = `sp${reminderNumber}_date`;
    const spStatus = `SP${reminderNumber}`;

    const updateData = {
      surat_peringatan: spStatus,
      [spField]: new Date().toISOString()
    };

    this.Proforma.updatePenalty(penaltyId, updateData).subscribe({
      next: (response: any) => {
        // Penalty SP status updated
      },
      error: (err: any) => {
        // Error updating penalty SP status
      }
    });
  }

  // Show reminder letter
  showReminderLetter(spLevel: string) {
    const penaltyId = this.formData?.id || this.selectedPenalty?.id;

    if (!penaltyId) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: 'Missing penalty ID',
        nzOkText: 'OK'
      });
      return;
    }

    // Extract reminder number from SP level (SP1 = 1, SP2 = 2, SP3 = 3)
    const reminderNumber = parseInt(spLevel.replace('SP', ''));

    // Try to generate RTM-style reminder letter first
    this.loadingState = true;
    this.Proforma.generateRTMReminderLetter(penaltyId, reminderNumber).subscribe({
      next: (htmlContent: any) => {
        // Open the RTM reminder letter in a new window
        const newWindow = window.open('', '_blank', 'width=900,height=700,scrollbars=yes,resizable=yes');
        if (newWindow) {
          newWindow.document.write(htmlContent);
          newWindow.document.close();
        }
        this.loadingState = false;
      },
      error: (err: any) => {
        // Fallback to API data
        this.Proforma.getReminderLetter(penaltyId, reminderNumber).subscribe({
          next: (response: any) => {
            if (response.success && response.data) {
              const reminderContent = this.formatReminderLetterContent(response.data, spLevel);
              this.modal.info({
                nzTitle: `Surat Peringatan ${spLevel}`,
                nzContent: reminderContent,
                nzWidth: '800px',
                nzOkText: 'Tutup'
              });
            } else {
              // Final fallback to template content
              const reminderContent = this.getReminderLetterContent(spLevel);
              this.modal.info({
                nzTitle: `Surat Peringatan ${spLevel}`,
                nzContent: reminderContent,
                nzWidth: '800px',
                nzOkText: 'Tutup'
              });
            }
            this.loadingState = false;
          },
          error: (apiErr: any) => {
            // Final fallback to template content
            const reminderContent = this.getReminderLetterContent(spLevel);
            this.modal.info({
              nzTitle: `Surat Peringatan ${spLevel}`,
              nzContent: reminderContent,
              nzWidth: '800px',
              nzOkText: 'Tutup'
            });
            this.loadingState = false;
          }
        });
      }
    });
  }

  // Format reminder letter content from API data
  formatReminderLetterContent(reminderData: any, spLevel: string): string {
    const penaltyInfo = reminderData.penalty || {};

    let content = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h3 style="text-align: center; margin-bottom: 20px;">SURAT PERINGATAN ${spLevel}</h3>

        <p><strong>No. Penalti:</strong> ${penaltyInfo.penalty_no || '-'}</p>
        <p><strong>No. Invois:</strong> ${penaltyInfo.invoice_no || '-'}</p>
        <p><strong>Jumlah Penalti:</strong> RM ${penaltyInfo.total_amount || 0}</p>
        <p><strong>Nama Agensi:</strong> ${penaltyInfo.Agency?.name || '-'}</p>
        <p><strong>Tarikh Penalti:</strong> ${this.formatDate(penaltyInfo.penalty_date || '')}</p>
        <p><strong>Tarikh Hantar:</strong> ${this.formatDate(reminderData.sent_at || '')}</p>

        <div style="margin-top: 20px;">
          ${reminderData.custom_message ? `<p><strong>Mesej:</strong></p><p>${reminderData.custom_message}</p>` : ''}
          <p>Dimaklumkan bahawa tuan/puan perlu membayar penalti ini dalam tempoh yang ditetapkan.</p>
          <p>Sekiranya pembayaran tidak dibuat, tindakan selanjutnya akan diambil.</p>
        </div>

        <div style="margin-top: 30px;">
          <p><strong>Terima kasih.</strong></p>
          <p><strong>Dihantar oleh:</strong> ${reminderData.sent_by?.name || '-'}</p>
          <p><strong>Tarikh:</strong> ${this.formatDate(reminderData.sent_at || '')}</p>
        </div>
      </div>
    `;

    return content;
  }

  // Get reminder letter content based on SP level (fallback template)
  getReminderLetterContent(spLevel: string): string {
    const penaltyInfo = {
      penaltyNo: this.formData?.penalty_no || '-',
      invoiceNo: this.formData?.invoice_no || '-',
      amount: this.formData?.total_amount || 0,
      agencyName: this.formData?.agency?.name || '-',
      penaltyDate: this.formatDate(this.formData?.penalty_date || '')
    };

    let content = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h3 style="text-align: center; margin-bottom: 20px;">SURAT PERINGATAN ${spLevel}</h3>

        <p><strong>No. Penalti:</strong> ${penaltyInfo.penaltyNo}</p>
        <p><strong>No. Invois:</strong> ${penaltyInfo.invoiceNo}</p>
        <p><strong>Jumlah Penalti:</strong> RM ${penaltyInfo.amount}</p>
        <p><strong>Nama Agensi:</strong> ${penaltyInfo.agencyName}</p>
        <p><strong>Tarikh Penalti:</strong> ${penaltyInfo.penaltyDate}</p>

        <div style="margin-top: 20px;">
          <p>Dimaklumkan bahawa tuan/puan perlu membayar penalti ini dalam tempoh yang ditetapkan.</p>
          <p>Sekiranya pembayaran tidak dibuat, tindakan selanjutnya akan diambil.</p>
        </div>

        <div style="margin-top: 30px;">
          <p><strong>Terima kasih.</strong></p>
        </div>
      </div>
    `;

    return content;
  }

  // Helper method to format dates
  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ms-MY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

}
