import { DownloadReportService } from './../../../services/downloadReport/download-report.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { FilePreviewComponent } from '../../../components/file-preview/file-preview.component';
import { UsersApiService } from '../../../services/usersApi/users-api.service';
import { NzInputModule } from 'ng-zorro-antd/input';

@Component({
  selector: 'app-verification-form',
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
    ],
  templateUrl: './verification-form.component.html',
  styleUrl: './verification-form.component.scss'
})
export class VerificationFormComponent implements OnInit, OnChanges {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private users: UsersApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private downloadReport: DownloadReportService
  ) {}

  @Input() formData: any;
  @Input() verificationForm!: FormGroup;
  @Input() showSebabModal: boolean = false;
  @Input() filterData: any;
  @Input() userId: any;
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();

  ngOnInit(): void {
    this.verificationForm = this.fb.group({
      jenisPengguna: [false],
      namaSyarikat: [false],
      namaKementerian: [false],
      nama: [false],
      noTelefon: [false],
      emel: [false],
      noSSM: [false],
      noPTJ: [false],
      noKadPengenalan: [false],
      namaPIC: [false],
      noKadPengenalanPIC: [false],
      emelPIC: [false],
      noTelefonPIC: [false],
      noPendaftaranSyarikat: [false],
      dataIndukPTJ: [false],
      noKadPengenalanDokumen: [false],
      sebab: [''],
    });
    this.getUserVerificationData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.getUserVerificationData();
  }

  getUserVerificationData() {
    this.filterData.filters = {
      id: [this.userId],
    };

    this.users.getUsers(this.filterData).subscribe((response: any) => {
      let data = response.content[0];
      this.formData = {
        jenisPengguna: data.user_type_name ?? '',
        namaSyarikat: data.company_name ?? '',
        namaKementerian: data.department_name ?? '',
        nama: data.name ?? '',
        noTelefon: data.phone_no ?? '',
        emel: data.email ?? '',
        noSSM: data.ssm_no ?? '',
        noPTJ: data.ptj_no ?? '',
        noKadPengenalan: data.ic_number ?? '',
        namaPIC: data.pic?.name ?? '',
        noKadPengenalanPIC: data.pic?.ic_number ?? '',
        emelPIC: data.pic?.email ?? '',
        noTelefonPIC: data.pic?.phone_no ?? '',
        dokumenSokongan: {
          noPendaftaranSyarikat: data.ssm_file ?? '',
          dataIndukPTJ: data.ptj_file ?? '',
          noKadPengenalanDokumen: data.ic_file ?? '',
        },
        sebab: data.remarks ?? '',
      };
    });
  }

  onSubmit(type: any) {
    if (type === 'approve') {
      this.modal.confirm({
        nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
        nzContent: '<b>Tindakan ini tidak boleh diubah!</b>',
        nzOnOk: () => console.log('OK'),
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
    const file = this.formData.dokumenSokongan[field];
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

  handleSebabCancel() {
    this.showSebabModal = false;
  }

  handleSebabSubmit() {
    // Handle rejection logic here, e.g. submit the form or call an API
    this.onSubmit('reject'); // or your custom reject logic
  }
}
