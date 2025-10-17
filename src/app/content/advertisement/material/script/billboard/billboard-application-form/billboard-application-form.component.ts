import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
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
  selector: 'billboard-application-form',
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
    NzDatePickerModule,
  ],
  templateUrl: './billboard-application-form.component.html',
  styleUrl: './billboard-application-form.component.scss',
})
export class BillboardApplicationFormComponent implements OnChanges {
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
  @Input() applicationFormData: any;
  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() formDataChange = new EventEmitter<any>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();

  verificationForm!: FormGroup;
  showSebabModal = false;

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

    if (changes['advertisingId'] && changes['advertisingId'].currentValue) {
      this.getAdvertisingById(changes['advertisingId'].currentValue);
    }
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

  getAdvertisingVerification() {
    // First try to load saved data
    this.loadFormDataFromLocalStorage();

    // If no saved data, use dummy data as fallback
    const currentFormValue = this.verificationForm.value;
    const hasData = Object.values(currentFormValue).some(value => value !== null && value !== '');
  }
  
  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.verificationForm.patchValue({ dokumen: file });
    }
  }
  onScriptFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFileName = file.name;
      this.scriptFile = file;
    }
  }

  saveScriptFileToLocalStorage(file: File) {
    const fileInfo = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      timestamp: new Date().getTime()
    };

    localStorage.setItem('billboard_script_file', JSON.stringify(fileInfo));
    console.log('Script file info saved:', fileInfo);
  }

  // Load script file information from localStorage
  loadScriptFileFromLocalStorage() {
    const savedFile = localStorage.getItem('billboard_script_file');

    if (savedFile) {
      try {
        const fileInfo = JSON.parse(savedFile);

        // Check if data is not too old (24 hours)
        const currentTime = new Date().getTime();
        const dataAge = currentTime - fileInfo.timestamp;
        const maxAge = 24 * 60 * 60 * 1000;

        if (dataAge < maxAge) {
          this.selectedFileName = fileInfo.name;

          this.verificationForm.patchValue({
            adsDocument: {
              name: fileInfo.name,
              size: fileInfo.size.toString(),
              type: fileInfo.type,
              url: ''
            }
          });

          console.log('Loaded script file info:', fileInfo);
        } else {
          localStorage.removeItem('billboard_script_file');
        }
      } catch (error) {
        console.error('Error loading script file info:', error);
        localStorage.removeItem('billboard_script_file');
      }
    }
  }

  onNextClick() {
    const formData = {
      ...this.verificationForm.value,
      scriptFile: this.scriptFile
    };
    this.formDataChange.emit(formData);
    this.next.emit();
  }

  // Auto-save form data to localStorage
  autoSaveFormData(formData: any) {
    if (formData && Object.keys(formData).length > 0) {
      this.saveFormDataToLocalStorage(formData);
    }
  }

  // Save form data to localStorage
  saveFormDataToLocalStorage(formData: any) {
    const dataToSave = {
      ...formData,
      timestamp: new Date().getTime()
    };

    localStorage.setItem('billboard_application_form_data', JSON.stringify(dataToSave));
  }

  // Load form data from localStorage
  loadFormDataFromLocalStorage() {
    const savedData = localStorage.getItem('billboard_application_form_data');

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);

        // Check if data is not too old (24 hours)
        const currentTime = new Date().getTime();
        const dataAge = currentTime - parsedData.timestamp;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours

        if (dataAge < maxAge) {
          delete parsedData.timestamp; // Remove timestamp before patching
          this.verificationForm.patchValue(parsedData);
          console.log('Loaded saved application form data:', parsedData);
        } else {
          localStorage.removeItem('billboard_application_form_data');
        }
      } catch (error) {
        console.error('Error loading saved form data:', error);
        localStorage.removeItem('billboard_application_form_data');
      }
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

  selectedFileName: string = '';
  scriptFile: File | null = null;
  documents: any[] = [];
  fileNames: any = {};

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFileName = input.files[0].name;
      this.scriptFile = input.files[0];
    }
  }

  handleAttachment(action: 'preview' | 'download', field: string) {
    console.log('🔍 handleAttachment called:', { action, field, formData: this.formData });

    // Get the script document
    const scriptDoc = this.formData?.scriptDocument || this.formData?.adsDocument;
    const fileName = scriptDoc?.name || 'script-document.pdf';

    console.log('🔍 Script document data:', { scriptDoc, fileName });

    if (!scriptDoc && !fileName) {
      console.log('❌ No script document found');
      return;
    }

    const fileExtension = fileName.split('.').pop()?.toLowerCase();

    // Use the actual document URL from the data (like package module does)
    let url = scriptDoc?.url;

    console.log('🔍 Document URL:', { url, scriptDocUrl: scriptDoc?.url, fileName, advertisingId: this.advertisingId });

    if (action === 'preview') {
      // Simply open the document directly like other modules
      window.open(url, '_blank');
    } else if (action === 'download') {
      const docDefinition = {
        content: [
          { text: 'Document', style: 'header' },
          { text: `Date: ${new Date().toLocaleDateString()}` },
          { text: ' ' },
          {
            table: {
              headerRows: 1,
              widths: ['*', '*', '*'],
              body: [
                ['Field', 'Value', 'Status'],
                ['Document Type', field, 'Available'],
                ['File Name', fileName, 'Ready'],
              ],
            },
          },
          { text: ' ' },
          { text: `Document: ${field}`, bold: true },
        ],
        styles: {
          header: { fontSize: 18, bold: true },
        },
      };
      this.downloadReport.downloadPdf(docDefinition, fileName);
    }
  }
}
