import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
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
import { FilePreviewComponent } from '../../../../../../components/file-preview/file-preview.component';
import { AdvertisingApiService } from '../../../../../../services/advertisingApi/advertising-api.service';
import { DownloadReportService } from '../../../../../../services/downloadReport/download-report.service';
import { StepsComponent, StepsProperties } from '../../../../../../components/steps/steps.component';
import { environment } from '../../../../../../../environments/environment';
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';

@Component({
  selector: 'billboard-document-form',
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
    StepsComponent,
      NzDescriptionsModule,
    NzDescriptionsItemComponent,
  ],
  templateUrl: './billboard-document-form.component.html',
  styleUrl: './billboard-document-form.component.scss',
})
export class BillboardDocumentFormComponent implements OnInit, OnChanges {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private downloadReport: DownloadReportService
  ) { }


  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  platformId: any = '';
  usersList: any = [];

 @Input() roleId: any = localStorage.getItem('user_role');
  @Input() advertisingId!: string;
  @Input() config!: StepsProperties;
  @Input() currentStep!: number;
  @Input() formData: any = {};
  @Input() uploadedFiles: any[] = [];
  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() formDataChange = new EventEmitter<any>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<any>();




  ngOnInit(): void {
    this.verificationForm = this.fb.group({
      supportingDocument: this.fb.group({
        finas: [''],
        lpf: [''],
        kkliu: [''],
        jakim: [''],
        notmal: [''],
        mqa: [''],
        foodQC: [''],
        laborAct: [''],
        cpr: [''],
        dbp: [''],
        lrmp: [''],
        others: [''],
      }),
    });

    this.documents = [...this.uploadedFiles];
    this.uploadedFiles.forEach(file => {
      this.fileNames[file.document_type] = file.file_name;
    });

    if (this.roleId !== 'agency') {
      this.getAdvertisingVerification();
    }
  }



  getAdvertisingVerification() {
    this.advertising.getBillboardMaterials().subscribe({
      next: (response: any) => {
        const data = response.data.data[0] ?? {};
        this.verificationForm.patchValue(data);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    // Handle formData input changes (for viewing existing applications)
    if (changes['formData'] && this.formData && Object.keys(this.formData).length > 0) {
      console.log('🔄 Document form received formData (same as verification form):', this.formData);

      // Handle the combined data structure (same as verification form)
      if (this.formData.documents) {
        // Extract fileNames from documents structure
        if (this.formData.documents.fileNames) {
          this.fileNames = { ...this.fileNames, ...this.formData.documents.fileNames };
          console.log('✅ Updated fileNames from documents.fileNames:', this.fileNames);
        }



        // Handle adsDocument if present
        if (this.formData.documents.adsDocument) {
          this.fileNames.form1 = this.formData.documents.adsDocument.name || '';
          console.log('✅ Loaded adsDocument:', this.formData.documents.adsDocument);
        }

        // Handle supporting documents if present
        if (this.formData.documents.supportingDocument) {
          const supportingDocs = this.formData.documents.supportingDocument;
          // Map supporting document types to form fields
          const docTypeToForm: any = {
            'finas': 'form2',
            'lpf': 'form3',
            'kkliu': 'form4',
            'jakim': 'form5',
            'notmal': 'form6',
            'mqa': 'form7',
            'foodQC': 'form8',
            'laborAct': 'form9',
            'cpr': 'form10',
            'dbp': 'form11',
            'lrmp': 'form12',
            'others': 'form13'
          };

          Object.keys(supportingDocs).forEach(docType => {
            const formField = docTypeToForm[docType];
            if (formField && supportingDocs[docType]) {
              this.fileNames[formField] = supportingDocs[docType];
            }
          });

          console.log('✅ Loaded supporting documents:', supportingDocs);
        }
      }

      // Also handle direct fileNames and documents (fallback)
      if (this.formData.fileNames) {
        this.fileNames = { ...this.fileNames, ...this.formData.fileNames };
        console.log('✅ Updated fileNames (direct):', this.fileNames);
      }



      console.log('✅ Document form populated with real data (same structure as verification form)');
    }
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.verificationForm.patchValue({ dokumen: file });
    }
  }


  onNextClick() {
    const documentData = {
      ...this.verificationForm.value,
      files: this.documents
    };
    this.formDataChange.emit(documentData);
    this.next.emit();
  }

  onPreviousClick() {
    const documentData = {
      ...this.verificationForm.value,
      files: this.documents
    };
    this.formDataChange.emit(documentData);
    this.previous.emit();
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


fileNames: any = {};
documents: any[] = [];

onFileSelected(event: any, key: string): void {
  const file = event.target.files[0];
  if (file) {
    this.fileNames[key] = file.name;

    const existingIndex = this.documents.findIndex(doc => doc.document_type === key);
    const docData = {
      document_type: key,
      file_name: file.name,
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
    // Get the actual document URL from API data like pakejiklan
    let documentUrl = '';

    // Find the document in the API response data
    if (this.formData && this.formData.documents) {
      const documents = Array.isArray(this.formData.documents) ? this.formData.documents : [];

      // Map field names to document types
      const fieldToDocType: any = {
        'form1': 'story_outline',
        'form2': 'FINAS',
        'form3': 'LPF',
        'form4': 'KKLIU',
        'form5': 'JAKIM',
        'form6': 'NOT_MAL',
        'form7': 'MQA',
        'form8': 'FoodQuality',
        'form9': 'LaborAct',
        'form10': 'ConsumerProtection',
        'form11': 'DBP',
        'form12': 'PesticideBoard',
        'form13': 'OtherActs'
      };

      const docType = fieldToDocType[field];
      const document = documents.find((doc: any) => doc.document_type === docType);

      if (document && document.file_path) {
        // Check if file path is a dummy/temp path
        if (document.file_path.startsWith('/temp/') || document.file_path.startsWith('temp/')) {
          // For temp files, show a message that document is not available
          this.modal.info({
            nzTitle: 'Document Not Available',
            nzContent: `Document "${document.file_name}" is not yet uploaded to storage. This is a placeholder entry.`
          });
          return;
        } else {
          // Use the actual file path from database like pakejiklan
          documentUrl = `http://localhost:8000/storage/${document.file_path}`;
        }
      }
    }

    if (!documentUrl) {
      this.modal.error({
        nzTitle: 'Error',
        nzContent: 'Document not found or not uploaded yet.'
      });
      return;
    }

    if (action === 'preview') {
      console.log('Opening document preview:', documentUrl);
      window.open(documentUrl, '_blank');
    } else if (action === 'download') {
      console.log('Downloading document:', documentUrl);
      const link = document.createElement('a');
      link.href = documentUrl;
      link.download = documentUrl.split('/').pop() || 'document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

}
