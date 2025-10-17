import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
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
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';

@Component({
  selector: 'media-document-form',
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
  templateUrl: './media-document-form.component.html',
  styleUrl: './media-document-form.component.scss',
})
export class MediaDocumentFormComponent implements OnInit {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private downloadReport: DownloadReportService
  ) { }


  @Input() formData: any = {};
  @Input() uploadedFiles: any[] = [];
  @Input() roleId: any = localStorage.getItem('user_role');
  @Input() advertisingId!: string;
  @Input() config!: StepsProperties;
  @Input() currentStep!: number;
  @Input() id!: number;
  @Output() stepChange = new EventEmitter<number>();
  @Output() next = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() formDataChange = new EventEmitter<any>();
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<any>();

  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  platformId: any = '';
  usersList: any = [];
  fileNames: any = {};
  documents: any[] = [];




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

    // Initialize with existing files
    this.documents = [...this.uploadedFiles];
    this.uploadedFiles.forEach(file => {
      this.fileNames[file.document_type] = file.file_name;
    });

    if (this.roleId !== 'agency') {
      this.getAdvertisingVerification();
    }
  }

  // getAdvertisingVerification() {
  //   this.formData = this.advertising.getDigitalMaterials();
  //   this.verificationForm.patchValue(this.formData.content[0]);
  // }
  getAdvertisingVerification() {
    this.advertising.getDigitalMaterials().subscribe({
      next: (response: any) => {
        const data = response.data.data[0] ?? {};
        this.verificationForm.patchValue(data);
      }
    });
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

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.verificationForm.patchValue({ dokumen: file });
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

    console.log('Document Data:', docData);

    if (existingIndex >= 0) {
      this.documents[existingIndex] = docData;
    } else {
      this.documents.push(docData);
    }
  }
}

  handleAttachment(action: 'preview' | 'download', field: string) {
    const file = this.formData.bankGuarantee.appointmentLetter[field];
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
          nzData: { fileUrl: url },
          nzWidth: '80vw',
        });
      } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(fileExtension || '')) {
        this.image.preview([{ src: url }]);
      } else {
        window.open(url, '_blank');
      }
    } else {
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
        styles: { header: { fontSize: 18, bold: true } },
      };

      this.downloadReport.downloadPdf(docDefinition, 'Test Report.pdf');
    }
  }

}
