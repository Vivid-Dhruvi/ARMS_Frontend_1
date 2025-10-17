import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { FilePreviewComponent } from '../../../../components/file-preview/file-preview.component';
import { AdvertisingApiService } from '../../../../services/advertisingApi/advertising-api.service';
import { DownloadReportService } from '../../../../services/downloadReport/download-report.service';
import { StepsComponent, StepsProperties } from '../../../../components/steps/steps.component';

@Component({
  selector: 'material-verification-form',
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
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    StepsComponent
  ],
  templateUrl: './verification-form.component.html',
  styleUrl: './verification-form.component.scss',
})
export class VerificationFormComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private downloadReport: DownloadReportService
  ) { }

  formData: any;
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  filterData: any;

  @Input() userId: any;
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();

  step: number = 1;

  stepsConfig: StepsProperties = {
    type: 'numbers',
    currentStep: 0,
    direction: 'horizontal',
    size: 'default',
    labelPlacement: 'horizontal',
    data: [
      { label: 'Maklumat Permohonan' },
      { label: 'Dokumen Sokongan' },
      { label: 'Pengesahan' },
    ],
    status: [
      { step: 1, label: 'process' },
      { step: 2, label: 'wait' },
      { step: 3, label: 'wait' },
    ],
    onFinish: () => {
      alert('All steps completed!');
    }
  };

  ngOnInit(): void {
    this.step = 1;
    this.stepsConfig.currentStep = 0;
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
    });
    this.getAdvertisingVerification();
  }

  getAdvertisingVerification() {
    this.step = 1;
    this.stepsConfig.currentStep = 0;
    
    // Get application ID from route
    const applicationId = this.route.snapshot.paramMap.get('id');
    
    console.log('🔍 Verification form loading application ID:', applicationId);
    
    if (applicationId && applicationId !== '1') {
      // Load real data from API
      console.log('🔍 Loading real data from API for ID:', applicationId);
      this.advertising.getMaterialApplication(applicationId).subscribe({
        next: (response: any) => {
          console.log('🔍 API response received:', response);
          if (response.success && response.data) {
            console.log('✅ Loading real data into sections');
            this.updateSectionsWithRealData(response.data);
          } else {
            console.log('⚠️ API response not successful, but trying to use data anyway');
            if (response.data) {
              this.updateSectionsWithRealData(response.data);
            } else {
              console.log('⚠️ No data available, showing empty sections');
              this.sections = [];
            }
          }
        },
        error: (error: any) => {
          console.error('❌ Error loading application:', error);
          console.log('⚠️ Showing empty sections due to error');
          this.sections = [];
        }
      });
    } else {
      console.log('⚠️ No application ID or ID is 1, showing empty sections');
      this.sections = [];
    }
  }
  
  loadDummyData() {
    console.error('🚫 loadDummyData() called - THIS SHOULD NOT HAPPEN!');
    console.error('🚫 Stack trace:', new Error().stack);
    // DO NOT LOAD DUMMY DATA - we want real data only
    return;
  }
  
  updateSectionsWithRealData(apiData: any) {
    console.log('🔄 Updating sections with real API data:', apiData);
    
    this.sections = [
      {
        title: 'Maklumat Pendaftar',
        data: [
          { label: 'Nama Pendaftar', value: apiData.register_name || '-' },
          { label: 'Nombor untuk Dihubungi', value: apiData.register_contact || '-' },
          { label: 'Emel', value: apiData.register_email || '-' }
        ]
      },
      {
        title: 'Maklumat Pemegang Syer',
        data: [
          { label: 'Nama Klien', value: apiData.client_name || '-' },
          { label: 'Tarikh Permohonan', value: apiData.application_date || '-' },
          { label: 'Kategori Iklan', value: apiData.ad_category || '-' },
          { label: 'Tajuk', value: apiData.title || '-' },
          { label: 'Sub-Tajuk', value: apiData.subtitle || '-' },
          { label: 'Jenis Iklan', value: apiData.ad_type || '-' },
          { label: 'Bahasa', value: apiData.language || '-' },
          { label: 'Durasi', value: apiData.duration || '-' },
          { label: 'Tarikh Siaran', value: apiData.release_date || '-' },
          { label: 'Stesen', value: apiData.station || '-' }
        ]
      }
    ];
    
    console.log('✅ Updated sections with real data:', this.sections);
    console.log('✅ Section 1 data:', this.sections[0]?.data);
    console.log('✅ Section 2 data:', this.sections[1]?.data);
  }

  onSubmit(type: any) {
    if (type) {
      this.modal.confirm({
        nzTitle: '<i>Sahkan permohonan pengguna?</i>',
        nzContent: '<b>Tindakan ini tidak boleh diubah!</b>',
        nzOnOk: () => {
          type++;
          this.step = type;
          this.stepsConfig.currentStep = this.step - 1;
        },
      });
    } else {
      this.modal.confirm({
        nzTitle: '<i>Tolak permohonan pengguna?</i>',
        nzContent:
          '<b>Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.</b>',
        nzOnOk: () => {
          this.showSebabModal = false;
        },
      });
    }
  }

  sections: any[] = []; // Initialize as empty array - will be populated with real data

  handleAttachment(action: 'preview' | 'download', field: string) {
    if (action === 'preview') {
      this.modal.create({
        nzTitle: 'Preview Attachment',
        nzContent: `
          <div style="text-align:center">
            <p><b>Preview for:</b> ${field}</p>
          </div>
        `,
        nzWidth: '400px',
      });
    } else if (action === 'download') {
      const fileName = `${field}-dummy.pdf`;
      const docDefinition = {
        content: [
          { text: 'Invoice', style: 'header' },
          { text: `Date: ${new Date().toLocaleDateString()}` },
          { text: ' ' },
          {
            table: {
              headerRows: 1,
              widths: ['*', '*', '*'],
              body: [
                ['Product', 'Quantity', 'Price'],
                ['Test 1', '1', 'RM 1.00'],
                ['Test 2', '10', 'RM 2.00'],
                ['Test 3', '100', 'RM 3.00'],
              ],
            },
          },
          { text: ' ' },
          { text: `Total: RM 6.00`, bold: true },
        ],
        styles: {
          header: { fontSize: 18, bold: true },
        },
      };
      this.downloadReport.downloadPdf(docDefinition, fileName);
    }
  }

  handleSebabCancel() {
    this.showSebabModal = false;
  }

  handleSebabSubmit() {
    this.onSubmit('reject');
  }

  onStepChange(index: number) {
    console.log('Stepper changed to:', index);
    this.step = index + 1;
    this.stepsConfig.currentStep = index;
  }

  nextStep() {
    this.step++;
    this.stepsConfig.currentStep = this.step - 1;
    console.log('Next step:', this.step);
  }

  prevStep() {
    if (this.step > 1) {
      this.step--;
      this.stepsConfig.currentStep = this.step - 1;
      console.log('Prev step:', this.step);
    }
  }
}
