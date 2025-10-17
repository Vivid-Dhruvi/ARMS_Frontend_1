import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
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
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FilePreviewComponent } from '../../../../../../components/file-preview/file-preview.component';
import { AdvertisingApiService } from '../../../../../../services/advertisingApi/advertising-api.service';
import { DownloadReportService } from '../../../../../../services/downloadReport/download-report.service';
import { StatusMappingService } from '../../../../../../services/status-mapping.service';
import { StepsComponent, StepsProperties } from '../../../../../../components/steps/steps.component';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { environment } from '../../../../../../../environments/environment';
import { ChangeDetectorRef } from '@angular/core';
import { DocumentService } from '../../../../../../services/DocumentApi/document-api-service';

@Component({
  selector: 'billboard-verification-form',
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
    NzRadioModule,
    FormsModule,
    StepsComponent,
    NzDatePickerModule,
    NzDescriptionsModule,
    NzDescriptionsItemComponent,
    NzTagModule,
  ],
  templateUrl: './billboard-verification-form.component.html',
  styleUrl: './billboard-verification-form.component.scss',
})
export class BillboardVerificationFormComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private downloadReport: DownloadReportService,
    private cdr: ChangeDetectorRef,
    private statusMapping: StatusMappingService,
    private documentService: DocumentService
  ) { }

  @Input() advertisingId!: string;
  @Input() roleId: any = localStorage.getItem('user_role');
  @Input() config!: StepsProperties;
  @Input() currentStep!: number;
  @Input() formData: any = {};
  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<any>();
  @Output() finalSubmit = new EventEmitter<any>();
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  platformId: any = '';
  usersList: any = [];
  sections: any[] = [];
  fileNames: any = {};
  documents: any[] = [];
  filedata=null

  jenisIklanOptions = [
    { value: 'tv', label: 'Temubual' },
    { value: 'rerayap', label: 'Rerayap' },
    { value: 'videoKlip', label: 'Video Klip' },
    { value: 'liveRead', label: 'Live Read Promo' }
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

  ngOnInit(): void {
    this.verificationForm = this.fb.group({
      applicantName: [this.formData.applicantName || ''],
      applicantPhone: [this.formData.applicantPhone || ''],
      applicantEmail: [this.formData.applicantEmail || ''],
      clientName: [this.formData.clientName || ''],
      applicationDate: [this.formData.applicationDate || ''],
      adsCategoryDesc: [this.formData.adsCategoryDesc || ''],
      adsTitle: [this.formData.adsTitle || ''],
      adsSubTitle: [this.formData.adsSubTitle || ''],
      adsTypeDesc: [this.formData.adsTypeDesc || ''],
      languageDesc: [this.formData.languageDesc || ''],
      duration: [this.formData.duration || ''],
      broadcastDate: [this.formData.broadcastDate || ''],
      stationDesc: [this.formData.stationDesc || ''],
      remarks: [''],
      finalConfirmation: [false]
    });

    if (this.formData.files) {
      this.documents = [...this.formData.files];
      this.formData.files.forEach((file: any) => {
        this.fileNames[file.document_type] = file.file_name;
      });
    }

    if (this.roleId !== 'agency') {
      this.getAdvertisingVerification();
    }
  }



  getAdvertisingVerification() {
    this.advertising.getBillboardMaterials().subscribe({
      next: (response: any) => {
        const data = response.data.data[0] ?? {};
      }
    });
  }

  onFormSubmit() {
    this.modal.confirm({
      nzTitle: '<i>Adakah anda pasti?</i>',
      nzContent: '<b>Adakah anda pasti ingin menghantar permohonan semakan skrip/rangka cerita Billboard ini untuk kelulusan?</b>',
      nzOnOk: () => {
        const finalData = {
          ...this.formData,
          ...this.verificationForm.value
        };
        this.finalSubmit.emit(finalData);
        this.submitApplication(finalData);
      },
    });
  }

  submitApplication(data: any) {
    const apiData = {
      client_name: data.clientName || '',
      register_name: data.applicantName || '',
      register_contact: data.applicantPhone || '',
      register_email: data.applicantEmail || '',
      application_date: data.applicationDate || new Date().toISOString().split('T')[0],
      ad_category: data.adsCategoryDesc || 'local',
      title: data.adsTitle || '',
      subtitle: data.adsSubTitle || '',
      language: data.languageDesc || 'Bahasa Melayu',
      duration: data.duration || 30,
      release_date: data.broadcastDate || new Date().toISOString().split('T')[0],
      station: data.stationDesc || '',
      ad_type: data.adsTypeDesc || 'other',
      media_type: 'billboard',
      application_type: 'script_review',
      status: 'draft'
    };

    this.advertising.createMaterialApplication(apiData).subscribe({
      next: (response: any) => {
        const allFiles = [...this.documents, ...(data.files || [])];
        if (allFiles.length > 0 && response?.data?.id !=undefined ) {
          this.submitDocuments(response.data.id, allFiles);
        } else {
          this.showSuccessAndNavigate();
        }
      },
      error: (error: any) => {
        this.modal.error({
          nzTitle: 'Ralat',
          nzContent: 'Gagal menghantar permohonan. Sila cuba lagi.'
        });
      }
    });
  }

async submitDocuments(applicationId: number, files: any[]) {
  const uploadPromises = files.map((doc) => {
    const formData = new FormData();
    formData.append('file', doc.file);
    formData.append('document_type', 'story_outline');
    formData.append('category', 'script');
    formData.append('id', applicationId.toString());
    formData.append('description',' doc.mime_type');

    return this.documentService.uploadDocument(formData).toPromise();
  });

  try {
    const result = await Promise.all(uploadPromises);
    console.log('✅ Documents uploaded successfully', result);
  } catch (err) {
    console.error('❌ Upload failed', err);
  }
}

  showSuccessAndNavigate() {
    this.router.navigate(['/result/advertisement_material'], {
      queryParams: { resultType: '1', advertisementId: this.advertisingId || null },
    });
  }




  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.verificationForm.patchValue({ dokumen: file });
    }
  }




  onSubmit(type: any) {
    if (type === 5) {
      this.modal.confirm({
        nzTitle: '<i>Adakah anda pasti?</i>',
        nzContent: '<b>Adakah anda pasti semua maklumat Permohonan Bahan Iklan Semakan Skrip Billboard Lengkap?</b>',
        nzOnOk: () => {
          console.log('Approval modal OK clicked, type:', type);
          const resultType = '6'; // Permohonan diluluskan
          console.log('Navigating with resultType:', resultType, 'advertisementId:', this.advertisingId || null);
          this.submitApplication(this.formData)
        },
      });
    } else if (type === 0) {
      let rejectionReason = '';
      this.modal.confirm({
        nzTitle: '<i>Tolak Permohonan?</i>',
        nzContent: `
          <b>Pelanggan akan dimaklumkan tentang maklumat yang perlu diperbetulkan.</b>
          <textarea nz-input id="rejectionReason" placeholder="Masukkan sebab tolakan (jika ada)" rows="4" style="width: 100%; margin-top: 10px;"></textarea>
        `,
        nzOnOk: () => {
          const textarea = document.getElementById('rejectionReason') as HTMLTextAreaElement;
          rejectionReason = textarea ? textarea.value : '';
          console.log('Rejection modal OK clicked, reason:', rejectionReason);
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType: '5',
              advertisementId: this.advertisingId || null,
              rejectionReason: rejectionReason || null,
            },
          }).then(success => {
            console.log('Navigation success:', success);
            // Optionally, save rejection reason to the server
            // this.advertising.saveRejectionReason(this.advertisingId, rejectionReason);
          }).catch(err => {
            console.error('Navigation error:', err);
          });
        },
      });
    }
  }



  onFileSelected(event: any, key: string): void {
    const file = event.target.files[0];
    this.filedata=event.target.files[0]
    if (file) {
      this.fileNames[key] = file.name;
      
      // Store document info for later submission
      const existingIndex = this.documents.findIndex(doc => doc.document_type === key);
      const docData = {
        document_type: key,
        file_name: file.name,
        file_path: '',
        file_size: file.size.toString(),
        mime_type: file.type,
        description: null,
        file: file
      };
      
      if (existingIndex >= 0) {
        this.documents[existingIndex] = docData;
      } else {
        this.documents.push(docData);
      }
    }
  }

  handleAttachment(action: 'preview' | 'download', field: string) {
    const file = this.formData?.documents?.[field];
    if (!file) return;

    // Get file extension
    const fileExtension = file.split('.').pop()?.toLowerCase();

    // Build file URL
    const url =
      action === 'preview'
        ? `/api/attachments/preview/${file}`
        : `/api/attachments/download/${file}`;

    if (action === 'preview') {
      if (fileExtension === 'pdf') {
        // Open PDF in modal using FilePreviewComponent
        this.modal.create({
          nzTitle: 'Preview PDF',
          nzContent: FilePreviewComponent,
          nzData: {
            fileUrl: url,
          },
          nzWidth: '80vw',
        });
      } else if (
        ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(
          fileExtension || ''
        )
      ) {
        // Use NzImageService for image preview
        this.image.preview([{ src: url }]);
      } else {
        // For other file types, fallback to download
        window.open(url, '_blank');
      }
    } else {
      // Download
      let fileName = 'Test Report.pdf';

      let docDefinition = {
        content: [
          { text: 'Invoice', style: 'header' },
          { text: `Date: ${new Date().toLocaleDateString()}` },
          { text: ' ' },
          {
            table: {
              headerRows: 1,
              widths: ['*', '*', '*'],
              body: [
                // Table header row
                ['Product', 'Quantity', 'Price'],
                // Table data rows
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