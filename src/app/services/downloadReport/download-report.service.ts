import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DownloadReportService {

  constructor() {}

  downloadPdf(docDefinition: any, fileName: string = 'report.pdf') {
    alert('pdfmake is replaced');
  }

  openPdf(docDefinition: any) {
    alert('pdfmake is replaced');
  }
}
