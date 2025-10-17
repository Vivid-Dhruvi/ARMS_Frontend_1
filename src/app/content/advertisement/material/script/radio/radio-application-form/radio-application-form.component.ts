import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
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
import { FilePreviewComponent } from '../../../../../../components/file-preview/file-preview.component';
import { AdvertisingApiService } from '../../../../../../services/advertisingApi/advertising-api.service';
import { DownloadReportService } from '../../../../../../services/downloadReport/download-report.service';
import { StepsComponent, StepsProperties } from '../../../../../../components/steps/steps.component';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';

@Component({
  selector: 'radio-application-form',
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
    // StepsComponent,
    NzDatePickerModule,
  ],
  templateUrl: './radio-application-form.component.html',
  styleUrl: './radio-application-form.component.scss',
})
export class RadioApplicationFormComponent {
  constructor(
    private fb: FormBuilder,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private downloadReport: DownloadReportService
  ) { }

  @Input() advertisingId!: string;
  @Input() roleId: any = localStorage.getItem('user_role');
  @Input() config!: StepsProperties;
  @Input() currentStep!: number;
  @Input() formData: any = {};
  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() formDataChange = new EventEmitter<any>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();
  @Input() applicationFormData: any;
  verificationForm!: FormGroup;
  showSebabModal = false;
  documents: any[] = [];
  fileNames: any = {};

  jenisIklanOptions = [
    { value: 'interview', label: 'Interview' },
    { value: 'rerayap', label: 'Rerayap' },
    { value: 'video_clip', label: 'Video Klip' },
    { value: 'live_read_promo', label: 'Live Read Promo' },
    { value: 'jingle', label: 'Jingles' },
    { value: 'other', label: 'Lain-lain (Nyatakan)' }
  ];
  jenisBahasaOptions = [
    { value: 'bahasa', label: 'Bahasa Melayu' },
    { value: 'english', label: 'Bahasa Inggeris' },
    { value: 'chinese', label: 'Cina' },
    { value: 'tamil', label: 'Tamil' },
    { value: 'others', label: 'Lain-lain (Nyatakan)' },
  ];

  kategoriIklanOptions = [
    { value: 'local', label: 'Tempatan' },
    { value: 'foreign', label: 'Kakian Asing' }
  ];

  ngOnInit(): void {
    this.verificationForm = this.fb.group({
      applicantName: [this.applicationFormData?.applicantName || ''],
      applicantPhone: [this.applicationFormData?.applicantPhone || ''],
      applicantEmail: [this.applicationFormData?.applicantEmail || ''],
      clientName: [this.applicationFormData?.clientName || ''],
      applicationDate: [this.applicationFormData?.applicationDate || ''],
      adsCategoryDesc: [this.applicationFormData?.adsCategoryDesc || ''],
      adsTitle: [this.applicationFormData?.adsTitle || ''],
      adsSubTitle: [this.applicationFormData?.adsSubTitle || ''],
      adsTypeDesc: [this.applicationFormData?.adsTypeDesc || ''],
      languageDesc: [this.applicationFormData?.languageDesc || ''],
      duration: [this.applicationFormData?.duration || ''],
      broadcastDate: [this.applicationFormData?.broadcastDate || ''],
      stationDesc: [this.applicationFormData?.stationDesc || ''],
      remarks: [''],
      finalConfirmation: [false]
    });
    // Initialize with existing files from previous steps
    if (this.formData.files) {
      this.documents = [...this.formData.files];
      this.formData.files.forEach((file: any) => {
        this.fileNames[file.document_type] = file.file_name;
      });
    }


  }


ngOnChanges(changes: SimpleChanges) {
  if (changes['applicationFormData'] && changes['applicationFormData'].currentValue) {
    const data = changes['applicationFormData'].currentValue;
    if (this.verificationForm) {
      this.verificationForm.patchValue({
        applicantName: data.applicantName || '',
        applicantPhone: data.applicantPhone || '',
        applicantEmail: data.applicantEmail || '',
        clientName: data.clientName || '',
        applicationDate: data.applicationDate || '',
        adsCategoryDesc: data.adsCategoryDesc || '',
        adsTitle: data.adsTitle || '',
        adsSubTitle: data.adsSubTitle || '',
        adsTypeDesc: data.adsTypeDesc || '',
        languageDesc: data.languageDesc || '',
        duration: data.duration || '',
        broadcastDate: data.broadcastDate || '',
        stationDesc: data.stationDesc || ''
      });
    }
  }

  // Load data when advertisingId changes
  if (changes['advertisingId'] && changes['advertisingId'].currentValue) {
    this.getAdvertisingById(changes['advertisingId'].currentValue);
  }
}

  getAdvertisingVerification() {
    this.advertising.getRadioMaterials().subscribe({
      next: (response: any) => {
        const data = response.data.data[0] ?? {};
        this.verificationForm.patchValue(data);
      }
    });
  }

  getAdvertisingById(id: string) {
    this.advertising.getMaterialApplication(id).subscribe({
      next: (response: any) => {
        if (response.success && response.data && this.verificationForm) {
          this.verificationForm.patchValue({
            clientName: response.data.client_name,
            applicantName: response.data.register_name,
            applicantPhone: response.data.register_contact,
            applicantEmail: response.data.register_email,
            applicationDate: response.data.application_date,
            adsTitle: response.data.title,
            adsSubTitle: response.data.subtitle,
            adsCategoryDesc: response.data.ad_category,
            adsTypeDesc: response.data.ad_type,
            languageDesc: response.data.language,
            duration: response.data.duration,
            broadcastDate: response.data.release_date,
            stationDesc: response.data.station
          });
        }
      },
      error: (err: any) => {
        console.error('Error fetching advertising by ID', err);
      }
    });
  }

  onNextClick() {
    const formData = {
      ...this.verificationForm.value,
      scriptFile: this.scriptFile
    };
    this.formDataChange.emit(formData);
    this.next.emit();
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.verificationForm.patchValue({ dokumen: file });
    }
  }

      selectedFileName: string = '';
  scriptFile: File | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFileName = input.files[0].name;
      this.scriptFile = input.files[0];
    }
  }

  onSubmit(type: any) {
    if (type || type === 0) {
      this.modal.confirm({
        nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
        nzContent: '<b>Tindakan ini tidak boleh diubah!</b>',
        nzOnOk: () => {
          this.stepChange.emit(type);
        },
      });
    } else {
      this.modal.confirm({
        nzTitle: '<i>Tolak pendaftaran pengguna?</i>',
        nzContent:
          '<b>Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.</b>',
        nzOnOk: () => {
          this.showSebabModal = false;
        },
      });
    }
  }

  handleAttachment(action: 'preview' | 'download', field: string) {
    const file = this.formData.bankGuarantee?.appointmentLetter?.[field];
    if (!file) return;

    const fileExtension = file.split('.').pop()?.toLowerCase();
    const url =
      action === 'preview'
        ? `/api/attachments/preview/${file}`
        : `/api/attachments/download/${file}`;

    if (action === 'preview') {
      if (fileExtension === 'pdf') {
        this.modal.create({
          nzTitle: 'Preview PDF',
          nzContent: FilePreviewComponent,
          nzData: {
            fileUrl: url,
          },
          nzWidth: '80vw',
        });
      } else if (
        ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(fileExtension || '')
      ) {
        this.image.preview([{ src: url }]);
      } else {
        window.open(url, '_blank');
      }
    } else {
      const fileName = 'Test Report.pdf';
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
}
