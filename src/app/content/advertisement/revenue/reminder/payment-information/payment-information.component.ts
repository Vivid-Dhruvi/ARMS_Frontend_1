import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../../../components/list-table/list-table.component';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { AdvertisingApiService } from '../../../../../services/advertisingApi/advertising-api.service';
import { DownloadReportService } from '../../../../../services/downloadReport/download-report.service';
import { StepsComponent, StepsProperties } from '../../../../../components/steps/steps.component';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';
import { NoteCreditDebitApiService } from '../../../../../services/note-credit-debit-api/note-credit-debit-api.service';
import { ReceiptsApiService } from '../../../../../services/receipts-api/receipts-api.service';
import { NzTableQueryParams } from 'ng-zorro-antd/table';

@Component({
  selector: 'app-payment-information-client',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzInputModule,
    NzSelectModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    NzDescriptionsModule,
    NzDescriptionsItemComponent,
    NzRadioModule,
    FormsModule,
    StepsComponent,
    NzDatePickerModule,
    ListTableComponent,
  ],
  templateUrl: './payment-information.component.html',
  styleUrls: ['./payment-information.component.scss']
})
export class PaymentInformationClientComponent implements OnInit {

  constructor(
    private fb: FormBuilder,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private downloadReport: DownloadReportService,
    private noteCreditDebitApi: NoteCreditDebitApiService,
    private router: Router,
    private receiptsApi: ReceiptsApiService
  ) { }

  // ========== Inputs / Outputs ==========
  @Input() advertisingId!: string;
  @Input() roleId: any = localStorage.getItem('user_role');
  @Input() config!: StepsProperties;
  @Input() currentStep = 1;

  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();

  // ========== Local state ==========
  verificationForm!: FormGroup;
  filterForm!: FormGroup;

  formData: any = {};
  receiptInfo: any = {};

  listData: any[] = [];               // table list
  tableProperties: TableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 5,
    bordered: true,
    searchable: false,
    total: 0,
  };

  loadingState = false;
  defaultSort: any = undefined;

  userId: string = '';
  showform = false;

  // File uploads (client)
  selectedFileNameResitPembayaran = '';
  selectedFileNameDokumenSokongan = '';
  selectedFileResitPembayaran: File | null = null;
  selectedFileDokumenSokongan: File | null = null;

  // Success Screen
  successScreen = false;
  successData = {
    heading: '',
    text: '',
    buttonText: ''
  };

  // Options
  jenisIklanOptions = [
    { value: 'tv', label: 'Temubual' },
    { value: 'rerayap', label: 'Rerayap' },
    { value: 'videoKlip', label: 'Video Klip' },
    { value: 'liveRead', label: 'Live Read Promo' },
    { value: 'jingles', label: 'Jingles' },
    { value: 'others', label: 'Lain-lain (Nyatakan)' }
  ];
  jenisBahasaOptions = [
    { value: 'bahasa', label: 'Bahasa Melayu' },
    { value: 'english', label: 'Bahasa Inggeris' },
    { value: 'chinese', label: 'Cina' },
    { value: 'tamil', label: 'Tamil' },
    { value: 'others', label: 'Lain-lain (Nyatakan)' },
  ];
  kategoriIklanOptions = [
    { value: 'tempatan', label: 'Tempatan' },
    { value: 'kakianAsing', label: 'Kakian Asing' }
  ];

  // Table headers
  tableHeaders: TableHeader[] = [
    { title: 'No', key: 'No' },
    { title: 'No.Dokumen', key: 'No_Dokumen' },
    { title: 'Tarikh', key: 'Tarikh_cilent' },
    { title: 'Bulan Siaran', key: 'Bulan_Siaran_client' },
    { title: 'Saluran', key: 'Saluran_client' },
    { title: 'Tunggakan', key: 'Tunggakan_client' },
  ];

  // Filters for server-side list (if needed)
  filterData = {
    keywords: '',
    sortBy: 'created_at',
    sortDir: 'desc' as 'asc' | 'desc',
    pageSize: 5,
    pageNumber: 1,
    filters: {
      bulanSiaran: null as string | null,
      noKlienAgensi: '',
      namaKlienAgensi: null as string | null,
      channel: null as string | null,
    },
  };

  // ========== Lifecycle ==========
  ngOnInit(): void {
    // Verification form: same shape as your dummy
    this.verificationForm = this.fb.group({
      id: [false],
      clientName: [false],
      applicantName: [false],
      applicantPhone: [false],
      applicantEmail: [false],
      applicationDate: [false],
      adsPlatformId: [false],
      adsPlatformDesc: [false],
      adsTitle: [false],
      adsSubTitle: [false],
      adsCategoryId: [false],
      adsCategoryDesc: [false],
      adsTypeId: [false],
      adsTypeDesc: [false],
      languageId: [false],
      languageDesc: [false],
      duration: [false],
      broadcastDate: [false],
      stationId: [false],
      stationDesc: [false],
      statusId: [false],
      statusDesc: [false],
      adsDocument: this.fb.group({
        name: [false],
        size: [false],
        type: [false],
        url: [false],
      }),
      adsMaterial: this.fb.group({
        name: [false],
        size: [false],
        type: [false],
        url: [false],
      }),
      supportingDocument: this.fb.group({
        finas: [false],
        lpf: [false],
        kkliu: [false],
        jakim: [false],
        notmal: [false],
        mqa: [false],
        foodQC: [false],
        laborAct: [false],
        cpr: [false],
        dbp: [false],
        lrmp: [false],
        others: [false],
      }),
      // client files (optional)
      resitPembayaran: [null],
      dokumenSokongan: [null],
      information: this.fb.group({}) // just in case template expects it
    });

    // Simple filter form (client-side)
    this.filterForm = this.fb.group({
      bulanSiaran: [null],
      namaKlienAgensi: [''],
    });

    // Load left panel (verification details)
    this.getAdvertisingVerification();

    // Load receipts (right panel list)
    this.loadReceiptsData();
  }

  // ========== Stepper controls (local) ==========
  goNextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
      this.stepChange.emit(this.currentStep);
    }
  }
  goPreviousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.stepChange.emit(this.currentStep);
    }
  }

  // ========== Verification ==========
  getAdvertisingVerification() {
    this.formData = this.advertising.getAdvertisingDetailsDummy();
    const first = this.formData?.content?.[0] ?? {};
    this.verificationForm.patchValue(first);
  }

  // ========== Files ==========
  onFileSelectedResitPembayaran(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];
      this.selectedFileNameResitPembayaran = file.name;
      this.selectedFileResitPembayaran = file;
      this.verificationForm.patchValue({ resitPembayaran: file });
    }
  }
  onFileSelectedDokumenSokongan(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      const file = input.files[0];
      this.selectedFileNameDokumenSokongan = file.name;
      this.selectedFileDokumenSokongan = file;
      this.verificationForm.patchValue({ dokumenSokongan: file });
    }
  }

  // ========== Right panel (list) ==========
  loadReceiptsData() {
    this.receiptsApi.getReceipts(1, 10).subscribe({
      next: (response) => {
        let receipts: any[] = [];
        let total = 0;

        if (response?.data) {
          if (Array.isArray(response.data)) {
            receipts = response.data;
            total = response.total ?? response.data.length;
          } else {
            receipts = [response.data];
            total = 1;
          }
        } else if (Array.isArray(response)) {
          receipts = response;
          total = response.length;
        }

        if (receipts.length > 0) {
          this.listData = receipts.map((r: any) =>
            this.receiptsApi.transformForPaymentInfo(r)
          );
        } else {
          this.listData = [];
        }

        this.tableProperties.total = total;

        // Show first row details by default
        if (this.listData.length > 0) {
          this.showInvoiceDetails(this.listData[0]);
        }

        // Bank info (mock)
        const mockData = this.getReceiptInformation();
        if (mockData.content?.length) {
          this.receiptInfo = mockData.content[0];
        }
      },
      error: (error) => {
        console.error('Error loading receipts:', error);
      }
    });
  }

  showInvoiceDetails(row: any) {
    this.userId = row?.NoInvois ?? '';
    this.formData = {
      agencycode: row?.KodKlienAgensi,
      agencyName: row?.NamaKlienAgensi,
      noinvois: row?.NoInvois,
      TarikhInvois: row?.TarikhInvois,
      jennismedia: row?.Mediatype,
      saluran: row?.Channel,
      bulansiaran: row?.Bulansiaran,
      jumlah: row?.JumlahInvois
    };
  }

  onTableQueryParamsChange(params: NzTableQueryParams) {
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    const sort = params.sort.find((s) => s.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }
    // TODO: trigger server-side reload if you wire API
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1;
    // TODO: reload list with API if needed
  }

  // ========== Confirmations ==========
  onSubmit(type: number) {
    if (type === 5) {
      this.modal.confirm({
        nzTitle: 'Sahkan Kelulusan',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin meluluskan permohonan ini?',
        nzOnOk: () => {
          this.successScreen = true;
          this.successData = {
            heading: 'Pembayaran anda berjaya!',
            text: 'Anda akan menerima resit rasmi selepas pengesahan oleh pihak penyedia. Sila semak emel untuk maklumat lanjut.',
            buttonText: 'Papan Pemuka'
          };
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '6' }
          });
        }
      });
    } else if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Tolak Permohonan?',
        nzContent: `
          Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.
          <textarea nz-input id="rejectionReason"
            placeholder="Masukkan sebab tolakan (jika ada)"
            rows="4" style="width: 100%; margin-top: 10px;"></textarea>
        `,
        nzOnOk: () => {
          const textarea = document.getElementById('rejectionReason') as HTMLTextAreaElement | null;
          const rejectionReason = textarea?.value || '';
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: { resultType: '5', rejectionReason }
          });
        }
      });
    }
  }

  confirmsend(): void {
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin hantar bukti bayaran ini?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => {
        this.successScreen = true;
        this.successData = {
          heading: 'Pembayaran anda berjaya!',
          text: 'Anda akan menerima resit rasmi selepas pengesahan oleh pihak penyedia. Sila semak emel untuk maklumat lanjut.',
          buttonText: 'Papan Pemuka'
        };
      },
      nzCancelText: 'Tidak'
    });
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  // ========== Mock helpers ==========
  private getReceiptInformation() {
    return {
      content: [
        {
          Ptj_group_code: '48201020',
          account_number: '16018010026841',
          bank_name: 'BANK ISLAM MALAYSIA BERHAD (BMBMYKL)',
          Bank_address:
            'Cawangan Putrajaya, Unit 10-14, Aras G, Blok B, Suasana PJH, No 10, Jalan Tun Razak, Presint 2, 62100 W.P Putrajaya',
          Bank_Id: 'GOV0831338 (Jika pembayaran menggunakan internet banking bizes sahaja)',
        },
      ],
      totalRecords: 1
    };
  }
}
