import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzPaginationComponent } from 'ng-zorro-antd/pagination';
import { BankguaranteeApiService } from '../../../services/bankGuaranteeApi/bankguarantee-api.service';

@Component({
  selector: 'app-certificates',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzIconModule,
  ],
  templateUrl: './certificates.component.html',
  styleUrl: './certificates.component.scss',
})
export class CertificatesComponent {
  safePdfUrls: SafeResourceUrl[] = [];
  currentPage = 0;

  private rawPdfData: { application_id: number; key: string; value: string }[] =
    [];

  constructor(
    private sanitizer: DomSanitizer,
    private bankService: BankguaranteeApiService
  ) {}

  @Input() set pdfData(
    data: { application_id: number; key: string; value: any }[]
  ) {
    if (!data) return;

    // Filter out items where value is null, undefined, empty string, or empty object
    const validData = data.filter((item) => {
      if (!item.value) return false; // null or undefined
      if (typeof item.value === 'string' && item.value.trim() === '')
        return false; // empty string
      if (
        typeof item.value === 'object' &&
        Object.keys(item.value).length === 0
      )
        return false; // empty object
      return true;
    });

    this.rawPdfData = validData;

    this.safePdfUrls = validData.map((item) => {
      const url = item.value;
      const urlWithParams = url.includes('#')
        ? `${url}&toolbar=0`
        : `${url}#toolbar=0`;
      return this.sanitizer.bypassSecurityTrustResourceUrl(urlWithParams);
    });
  }

  prevPage() {
    if (this.currentPage > 0) this.currentPage--;
  }
  nextPage() {
    if (this.currentPage < this.safePdfUrls.length - 1) this.currentPage++;
  }

  downloadPdf(): void {
    if (this.rawPdfData.length === 0) return;

    const currentItem = this.rawPdfData[this.currentPage];
    
    // Call API with application_id and key
    const payload = {
      application_id: currentItem.application_id,
      key: currentItem.key,
    };
    let key = 'application_certificate';
    if (currentItem.key == 'agency_letter_location') key = 'application_later';

    const formData = new FormData();
    formData.append('application_id', currentItem.application_id.toString());
    formData.append('key', key);

    this.bankService.downloadPdfs(formData).subscribe({
      next: (response: Blob) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        // Create a temporary link element
        const a = document.createElement('a');
        a.href = url;
        a.download = `${key}_${currentItem.application_id}.pdf`; // filename
        document.body.appendChild(a);
        a.click();

        // Cleanup
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err: any) => {
        console.error('Failed to log PDF download', err);
      },
    });
  }

  private triggerBrowserDownload(url: string) {
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Sijil_Pentauliahan_${this.currentPage + 1}.pdf`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  printPdf(): void {
    if (this.rawPdfData.length === 0) return;

    const currentUrl = this.rawPdfData[this.currentPage].value;
    const printWindow = window.open(currentUrl);
    if (printWindow) printWindow.onload = () => printWindow.print();
  }
}
