import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApplicationDataService {
  private formData: any = {};

  setData(data: any) {
    this.formData = { ...this.formData, ...data };
    console.log('ApplicationDataService: Data updated:', this.formData);
    console.log('ApplicationDataService: Full formData structure:', JSON.stringify(this.formData, null, 2));
  }

  getData() {
    console.log('ApplicationDataService: Getting data:', this.formData);
    return this.formData;
  }

  resetData() {
    this.formData = {};
    console.log('ApplicationDataService: Data reset');
  }

  // Helper method to get specific section of data
  getApplicationData() {
    const appData = this.formData.application || {};
    console.log('ApplicationDataService: Getting application data:', appData);
    return appData;
  }

  getDocumentData() {
    const docData = this.formData.documents || {};
    console.log('ApplicationDataService: Getting document data:', docData);
    return docData;
  }

  // Helper method to set specific section of data
  setApplicationData(data: any) {
    this.formData = {
      ...this.formData,
      application: { ...this.formData.application, ...data }
    };
    console.log('ApplicationDataService: Application data updated:', this.formData.application);
    console.log('ApplicationDataService: Full formData after app update:', JSON.stringify(this.formData, null, 2));
  }

  setDocumentData(data: any) {
    this.formData = {
      ...this.formData,
      documents: { ...this.formData.documents, ...data }
    };
    console.log('ApplicationDataService: Document data updated:', this.formData.documents);
    console.log('ApplicationDataService: Full formData after doc update:', JSON.stringify(this.formData, null, 2));
  }
}
