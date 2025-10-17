import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import {
  ListTableComponent,
  TableHeader,
} from '../../../../../components/list-table/list-table.component';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs';
import { AdvertisingApiService } from '../../../../../services/advertisingApi/advertising-api.service';
import { StepsComponent, StepsProperties } from '../../../../../components/steps/steps.component';
import { BillboardApplicationFormComponent } from './billboard-application-form/billboard-application-form.component';
import { BillboardDocumentFormComponent } from './billboard-document-form/billboard-document-form.component';
import { BillboardVerificationFormComponent } from './billboard-verification-form/billboard-verification-form.component';


@Component({
  selector: 'app-materials',
  standalone: true,
  imports: [
    CommonModule,
    ListTableComponent,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    BillboardApplicationFormComponent,
    BillboardDocumentFormComponent,
    BillboardVerificationFormComponent,
    StepsComponent,
    NzRadioModule,
    FormsModule

  ],
  templateUrl: './billboard.component.html',
  styleUrl: './billboard.component.scss',
})
export class BillboardComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private advertising: AdvertisingApiService,
    private modal: NzModalService,
    private image: NzImageService,
    private activatedRoute: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  @Input() roleId: any = localStorage.getItem('user_role');
  @Output() applicationDataChange = new EventEmitter<any>();

  advertisingId: string = '';
  step: number = 1;
  formData: any = {};
  applicationFormData: any = {};
  documentFormData: any = {};
  uploadedFiles: any[] = [];
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  platformId: any = '';
  usersList: any = [];


stepsConfig: StepsProperties = {
  type: 'numbers',
  currentStep: 1,
  direction: 'horizontal',
  size: 'default',
  labelPlacement: 'vertical',
  data: [
    { label: 'Maklumat Permohonan' },
    { label: 'Dokumen Sokongan' },
    { label: 'Pengesahan' },
  ],
  status: [],
  onFinish: () => {
    alert('All steps completed!');
  }
};

updateStepStatus(current: number) {
  this.stepsConfig.status = [
    { step: 1, label: current > 1 ? 'finish' : current === 1 ? 'process' : 'wait' },
    { step: 2, label: current > 2 ? 'finish' : current === 2 ? 'process' : 'wait' },
    { step: 3, label: current === 3 ? 'process' : 'wait' },
  ];
}

  listGroup: { value: number | null, label: string }[] = [
    {
      value: null,
      label: 'Semua'
    },
    {
      value: 1,
      label: 'Semakan Skrip'
    },
    {
      value: 2,
      label: 'Bahan Siap'
    },
  ];
  selectedGroup: number | null = null;

   onGroupChange(value: number | null) {
    this.filterData.filters = {
      ...this.filterData.filters, // keep existing filters
      status: value !== null ? [value] : []
    };

    this.getAdvertisingList();
  }


  tableHeaders: TableHeader[] = [
    {
      title: 'No.',
      key: 'number',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Nama Agensi',
      key: 'agencyName',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Jenis Permohonan',
      key: 'applicationType',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Tarikh Permohonan',
      key: 'applicationDate',
      sortable: false,
      filterable: false,
    },
    {
      title: 'Status',
      key: 'status',
      sortable: false,
      filterable: false,
      chips: true,
    },
  ];


  listData: any = [];

  rowActions = [
    {
      label: 'Lihat',
      icon: 'eye',
      callback: (row: any) => this.setadvertisingId(row.id, row.platformId),
    },
  ];

  tableProperties = {
    showPagination: true,
    pageIndex: 1,
    pageSize: 10,
    bordered: true,
    chipsColor: {
      status: {
        Draf: 'blue',
        'Dalam Semakan': 'gold',
        Lulus: 'green',
        Dibatalkan: 'red',
        'Tidak Lulus': 'red',
      },
    },
    total: 0,
  };

  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {},
  };

  total = this.listData.length;
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

ngOnInit() {
    this.getAdvertisingList();
    this.updateStepStatus(this.step);

    this.route.paramMap.subscribe((params) => {
      const advertisingId = params.get('advertisingId');
      if (advertisingId) {
        this.setadvertisingId(advertisingId, null, false); 
      } else {
        this.resetadvertisingId(false);
      }
    });
  }

  setadvertisingId(id: any, platform: any, navigate: boolean = true) {
    this.step = 1;
    this.advertisingId = id;
    this.platformId = platform;
    this.updateStepStatus(this.step);
    this.getAdvertisingById(id);
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_material/billboard', id]);
    }
  }

  resetadvertisingId(navigate: boolean = true) {
    this.advertisingId = '';
    this.platformId = '';
    this.resetFormData();
    this.step = 1;
    this.updateStepStatus(this.step);
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_material/billboard']);
    }
  }

getAdvertisingList() {
  this.advertising.getBillboardMaterials().subscribe({
    next: (adsData: any) => {
      const list = adsData?.data?.data || []; 
      this.listData = list.map((data: any) => ({
        id: data.id,
        number: data.application_no,
        agencyName: data.client_name || data.client?.name,
        applicationType: data.application_type,
        applicationDate: data.application_date || '-',
        status: data.status
      }));

      this.tableProperties.total = adsData?.data?.total || this.listData.length;

      console.log('Mapped billboard list:', this.listData);
    },
    error: (err: any) => {
      console.error('Error fetching billboard advertising list', err);
    }
  });
}

getAdvertisingById(id: string) {
  this.advertising.getMaterialApplication(id).subscribe({
    next: (response: any) => {
      console.log('API Response:', response);
      if (response.success && response.data) {
        this.applicationFormData = {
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
        };
        console.log('Updated applicationFormData:', this.applicationFormData);
        this.applicationDataChange.emit(this.applicationFormData);
      }
    },
    error: (err: any) => {
      console.error('Error fetching advertising by ID', err);
    }
  });
}


  onTableQueryParamsChange(params: NzTableQueryParams) {
    // Handle pagination
    this.filterData.pageNumber = params.pageIndex;
    this.filterData.pageSize = params.pageSize;

    // Handle sorting
    const sort = params.sort.find((item) => item.value !== null);
    if (sort) {
      this.filterData.sortBy = sort.key;
      this.filterData.sortDir = sort.value === 'ascend' ? 'asc' : 'desc';
    }

    // Handle filters
    const filters: { [key: string]: any[] } = {};
    params.filter.forEach((item: any) => {
      if (item.value && item.value.length > 0) {
        filters[item.key] = item.value;
      }
    });
    this.filterData.filters = filters;

    this.getAdvertisingList(); // Call your API with the updated filterData
  }

  onTableSearchChange(keyword: string) {
    this.filterData.keywords = keyword;
    this.filterData.pageNumber = 1; // Reset to first page on search
    this.getAdvertisingList(); // Call your API with the updated filterData
  }

  goNextStep() {
    if (this.step < 3) {
      this.step++;
      this.stepsConfig.currentStep = this.step - 1;
      this.updateStepStatus(this.step);
    }
  }

  goPreviousStep() {
    if (this.step > 1) {
      this.step--;
      this.stepsConfig.currentStep = this.step - 1;
      this.updateStepStatus(this.step);
    }
  }

onStepChange(newStep: number): void {
  this.step = newStep;
  this.stepsConfig.currentStep = newStep - 1;
  this.updateStepStatus(this.step);
}

  goToApplyPage() {
    this.router.navigate(['/dashboard/advertisement_material/billboard/0']);
  }

  onApplicationFormData(data: any) {
    this.applicationFormData = { ...this.applicationFormData, ...data };
    this.formData = { ...this.formData, ...data };
  }

  onDocumentFormData(data: any) {
    this.documentFormData = data;
    this.uploadedFiles = data.files || [];
    this.formData.files = this.uploadedFiles;
  }

  onFinalSubmit(data: any) {
    const finalData = {
      ...this.applicationFormData,
      ...this.documentFormData,
      ...data,
      files: this.uploadedFiles
    };
    console.log('Final submission data:', finalData);
  }

  get combinedFormData() {
    return { ...this.applicationFormData, ...this.documentFormData };
  }

  get allFormData() {
    return { ...this.applicationFormData, ...this.documentFormData, files: this.uploadedFiles };
  }

  resetFormData() {
    this.formData = {};
    this.applicationFormData = {};
    this.documentFormData = {};
    this.uploadedFiles = [];
  }

  onApplicationDataChange(data: any) {
    this.applicationFormData = { ...this.applicationFormData, ...data };
  }

  // Handle form data from application form
  onApplicationFormSubmit(formData: any) {
    this.applicationFormData = formData;
    console.log('Application form data collected:', this.applicationFormData);
    
    // Save to localStorage for persistence
    this.saveFormDataToStorage();
    
    // Initialize document form data with empty structure to prevent undefined issues
    this.documentFormData = {
      fileNames: {
        form1: '',
        form2: '',
        form3: '',
        form4: '',
        form5: '',
        form6: '',
        form7: '',
        form8: '',
        form9: '',
        form10: '',
        form11: '',
        form12: '',
        form13: ''
      },
      documents: {
        form1: '',
        form2: '',
        form3: '',
        form4: '',
        form5: '',
        form6: '',
        form7: '',
        form8: '',
        form9: '',
        form10: '',
        form11: '',
        form12: '',
        form13: ''
      }
    };
    
    this.goNextStep();
  }

  // Handle form data from document form
  onDocumentFormSubmit(formData: any) {
    this.documentFormData = formData;
    console.log('Document form data collected:', this.documentFormData);
    
    // Save to localStorage for persistence and move to next step
    this.saveFormDataToStorage();
    this.goNextStep();
  }

  // Get combined form data for verification
  getCombinedFormData() {
    // If viewing existing application (advertisingId exists), load from API
    if (this.advertisingId && this.advertisingId !== '1') {
      // Return API data for existing applications
      const data = this.loadExistingApplicationData();
      
      // If data is not loaded yet, trigger loading and return empty structure
      if (!data || !data.application || Object.keys(data.application).length === 0) {
        this.loadApplicationData();
        return {
          application: {},
          documents: {},
          media_type: 'billboard'
        };
      }
      
      return data;
    }
    
    // For new applications, use localStorage data
    const savedFiles = JSON.parse(localStorage.getItem('billboard_document_files') || '{}');
    const savedScriptFile = JSON.parse(localStorage.getItem('billboard_script_file') || '{}');
    
    // Merge document form data with saved file information
    const enhancedDocumentData = {
      ...this.documentFormData,
      fileNames: {
        ...this.documentFormData.fileNames,
        ...Object.keys(savedFiles).reduce((acc: any, key: string) => {
          acc[key] = savedFiles[key].name;
          return acc;
        }, {})
      },
      savedFiles: savedFiles,
      adsDocument: savedScriptFile.name ? {
        name: savedScriptFile.name,
        size: savedScriptFile.size,
        type: savedScriptFile.type
      } : this.documentFormData.adsDocument
    };
    
    // Enhance application data with script file if available
    const enhancedApplicationData = {
      ...this.applicationFormData,
      adsDocument: savedScriptFile.name ? {
        name: savedScriptFile.name,
        size: savedScriptFile.size,
        type: savedScriptFile.type
      } : this.applicationFormData.adsDocument
    };
    
    const combinedData = {
      application: enhancedApplicationData,
      documents: enhancedDocumentData,
      media_type: 'billboard'
    };
    
    console.log('getCombinedFormData called:', combinedData);
    return combinedData;
  }
  
  // Load existing application data from API
  loadExistingApplicationData() {
    if (this.existingApplicationData) {
      return this.existingApplicationData;
    }
    
    // If not loaded yet, return empty structure
    return {
      application: {},
      documents: {},
      media_type: 'billboard'
    };
  }
  
  existingApplicationData: any = null;
  
  // Load application data when viewing existing application
  loadApplicationData() {
    if (this.advertisingId && this.advertisingId !== '1') {
      this.advertising.getMaterialApplication(this.advertisingId).subscribe({
        next: (response: any) => {
          if (response.success && response.data) {
            // Populate existingApplicationData for verification form
            this.existingApplicationData = {
              application: {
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
              },
              documents: {
                fileNames: this.extractFileNames(response.data.documents || []),
                adsDocument: this.findDocument(response.data.documents, 'story_outline'),
                supportingDocument: this.mapSupportingDocuments(response.data.documents || [])
              },
              media_type: 'billboard'
            };

            // Also populate applicationFormData for step 1 (application form)
            this.applicationFormData = {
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
              stationDesc: response.data.station,
              // Include script document information
              scriptDocument: this.findDocument(response.data.documents, 'story_outline')
            };

            // Also populate documentFormData for step 2 (document form)
            this.documentFormData = {
              fileNames: this.extractFileNames(response.data.documents || []),
              adsDocument: this.findDocument(response.data.documents, 'story_outline'),
              supportingDocument: this.mapSupportingDocuments(response.data.documents || [])
            };

            this.cdr.detectChanges(); // Force change detection
          }
        },
        error: (error: any) => {
          console.error('Error loading application data:', error);
          // If application not found, get the first available billboard application
          this.loadFirstAvailableApplication();
        }
      });
    }
  }
  
  // Load first available billboard application as fallback
  loadFirstAvailableApplication() {
    this.advertising.getBillboardMaterials().subscribe({
      next: (response: any) => {
        if (response.success && response.data && response.data.data.length > 0) {
          const firstApp = response.data.data[0];
          console.log('Using first available application:', firstApp);
          
          this.existingApplicationData = {
            application: {
              clientName: firstApp.client_name,
              applicantName: firstApp.register_name,
              applicantPhone: firstApp.register_contact,
              applicantEmail: firstApp.register_email,
              applicationDate: firstApp.application_date,
              adsTitle: firstApp.title,
              adsSubTitle: firstApp.subtitle,
              adsCategoryDesc: firstApp.ad_category,
              adsTypeDesc: firstApp.ad_type,
              languageDesc: firstApp.language,
              duration: firstApp.duration,
              broadcastDate: firstApp.release_date,
              stationDesc: firstApp.station
            },
            documents: {
              fileNames: this.extractFileNames(firstApp.documents || []),
              adsDocument: this.findDocument(firstApp.documents, 'story_outline'),
              supportingDocument: this.mapSupportingDocuments(firstApp.documents || [])
            },
            media_type: 'billboard'
          };
          this.cdr.detectChanges(); // Force change detection
        }
      },
      error: (error: any) => {
        console.error('Error loading billboard applications:', error);
      }
    });
  }
  
  // Helper methods for data extraction
  extractFileNames(documents: any[]) {
    const fileNames: any = {};
    documents.forEach((doc: any, index: number) => {
      fileNames[`form${index + 1}`] = doc.file_name;
    });
    return fileNames;
  }
  
  findDocument(documents: any[], type: string) {
    const doc = documents.find((d: any) => d.document_type === type);
    return doc ? {
      name: doc.file_name,
      size: doc.file_size,
      type: doc.mime_type,
      url: doc.file_url || doc.file_path  // Use file_url if available, fallback to file_path
    } : null;
  }
  
  mapSupportingDocuments(documents: any[]) {
    const supportingDocs: any = {};
    documents.forEach((doc: any) => {
      switch(doc.document_type) {
        case 'FINAS': supportingDocs.finas = doc.file_name; break;
        case 'LPF': supportingDocs.lpf = doc.file_name; break;
        case 'KKLIU': supportingDocs.kkliu = doc.file_name; break;
        case 'JAKIM': supportingDocs.jakim = doc.file_name; break;
        // Add other document types as needed
      }
    });
    return supportingDocs;
  }

  // Handle verification form submission
  onVerificationFormSubmit(formData: any) {
    const combinedData = {
      ...this.applicationFormData,
      ...this.documentFormData,
      verification: formData,
      media_type: 'billboard'
    };
    
    console.log('Final combined form data:', combinedData);
    
    // If this is a new application (no advertisingId), submit to API
    if (!this.advertisingId || this.advertisingId === '1') {
      this.submitNewApplication(combinedData);
    } else {
      // If viewing existing application, just clear data and navigate
      this.clearFormDataFromStorage();
      this.router.navigate(['/dashboard/advertisement_material/billboards']);
    }
  }

  // Submit new application to API
  submitNewApplication(formData: any) {
    // Prepare the data for API submission
    const apiData = {
      client_name: formData.clientName || '',
      register_name: formData.applicantName || '',
      register_contact: formData.applicantPhone || '',
      register_email: formData.applicantEmail || '',
      application_date: formData.applicationDate || new Date().toISOString().split('T')[0],
      ad_category: formData.adsCategoryDesc || 'local',
      title: formData.adsTitle || '',
      subtitle: formData.adsSubTitle || '',
      description: formData.description || '',
      language: formData.languageDesc || 'Bahasa Melayu',
      duration: formData.duration || 30,
      release_date: formData.broadcastDate || new Date().toISOString().split('T')[0],
      station: formData.stationDesc || '',
      ad_type: formData.adsTypeDesc || 'other',
      ad_type_other: formData.adTypeOther || '',
      media_type: 'billboard',
      application_type: 'script_review',
      status: 'draft', // Start as draft
      documents: this.prepareDocumentsForSubmission(formData)
    };

    console.log('Submitting application data:', apiData);

    this.advertising.createMaterialApplication(apiData).subscribe({
      next: (response: any) => {
        console.log('Application submitted successfully:', response);
        
        // Clear saved data after successful submission
        this.clearFormDataFromStorage();
        
        // Show success message
        this.modal.success({
          nzTitle: 'Berjaya',
          nzContent: 'Permohonan telah dihantar dengan jayanya!'
        });
        
        // Navigate back to list
        this.router.navigate(['/dashboard/advertisement_material/billboards']);
      },
      error: (error: any) => {
        console.error('Error submitting application:', error);
        this.modal.error({
          nzTitle: 'Ralat',
          nzContent: 'Gagal menghantar permohonan. Sila cuba lagi.'
        });
      }
    });
  }

  // Prepare documents for API submission
  prepareDocumentsForSubmission(formData: any): any[] {
    const documents: any[] = [];
    
    // Add script document if available
    if (formData.scriptDocument) {
      documents.push({
        document_type: 'story_outline',
        file_name: formData.scriptDocument.name || 'script.pdf',
        file_path: formData.scriptDocument.url || '/temp/script.pdf',
        file_size: formData.scriptDocument.size || '0',
        mime_type: formData.scriptDocument.type || 'application/pdf',
        description: 'Script document'
      });
    }
    
    // Add supporting documents
    const supportingDocs = formData.supportingDocument || {};
    Object.keys(supportingDocs).forEach(docType => {
      if (supportingDocs[docType]) {
        documents.push({
          document_type: docType.toUpperCase(),
          file_name: supportingDocs[docType],
          file_path: `/temp/${supportingDocs[docType]}`,
          file_size: '0',
          mime_type: 'application/pdf',
          description: `${docType} document`
        });
      }
    });
    
    return documents;
  }
  
  // Save form data to localStorage
  saveFormDataToStorage() {
    const formDataToSave = {
      applicationFormData: this.applicationFormData,
      documentFormData: this.documentFormData,
      currentStep: this.step,
      timestamp: new Date().getTime()
    };
    
    localStorage.setItem('billboard_form_data', JSON.stringify(formDataToSave));
    console.log('Form data saved to localStorage:', formDataToSave);
  }
  
  // Load form data from localStorage
  loadFormDataFromStorage() {
    const savedData = localStorage.getItem('billboard_form_data');
    
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        
        // Check if data is not too old (24 hours)
        const currentTime = new Date().getTime();
        const dataAge = currentTime - parsedData.timestamp;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        
        if (dataAge < maxAge) {
          this.applicationFormData = parsedData.applicationFormData || {};
          this.documentFormData = parsedData.documentFormData || {};
          
          // Don't restore step automatically, let user navigate
          console.log('Form data loaded from localStorage:', parsedData);
        } else {
          // Data is too old, clear it
          this.clearFormDataFromStorage();
        }
      } catch (error) {
        console.error('Error loading form data from localStorage:', error);
        this.clearFormDataFromStorage();
      }
    }
  }
  
  // Submit material application to API
  submitMaterialApplication(formData: any) {
    console.log('Submitting material application with FormData:', formData);
    
    // Create FormData for file upload
    const uploadData = new FormData();
    
    // Add application data fields
    const appData = formData.applicationData || this.applicationFormData;
    if (appData) {
      uploadData.append('client_name', appData.clientName || '');
      uploadData.append('register_name', appData.applicantName || '');
      uploadData.append('register_contact', appData.applicantPhone || '');
      uploadData.append('register_email', appData.applicantEmail || '');
      uploadData.append('media_type', 'billboard');
      uploadData.append('application_type', 'script_review');
      uploadData.append('title', appData.adsTitle || '');
      uploadData.append('subtitle', appData.adsSubTitle || '');
      // Map frontend values to backend expected values
      let adCategory = 'local';
      if (appData.adsCategoryDesc) {
        if (appData.adsCategoryDesc.toLowerCase().includes('tempatan')) {
          adCategory = 'local';
        } else if (appData.adsCategoryDesc.toLowerCase().includes('asing') || appData.adsCategoryDesc.toLowerCase().includes('foreign')) {
          adCategory = 'foreign';
        } else {
          adCategory = appData.adsCategoryDesc;
        }
      }
      uploadData.append('ad_category', adCategory);
      uploadData.append('ad_type', appData.adsTypeDesc || '');
      uploadData.append('language', appData.languageDesc || 'Bahasa Melayu');
      uploadData.append('duration', appData.duration || '');
      uploadData.append('release_date', appData.broadcastDate || '');
      uploadData.append('station', appData.stationDesc || '');
    }
    
    // Add files
    const documentTypes: string[] = [];
    let fileIndex = 0;
    
    // Get actual files from global storage
    const globalFiles = (window as any).billboardFiles || {};
    
    // Add script file if available
    if (globalFiles['script']) {
      uploadData.append(`documents[${fileIndex}]`, globalFiles['script']);
      documentTypes.push('story_outline');
      fileIndex++;
    }
    
    // Add document files
    Object.keys(globalFiles).forEach(key => {
      const file = globalFiles[key];
      if (file && key !== 'script') {
        uploadData.append(`documents[${fileIndex}]`, file);
        
        const fieldToDocType: any = {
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
        
        documentTypes.push(fieldToDocType[key] || 'other');
        fileIndex++;
      }
    });
    
    // Add document types
    documentTypes.forEach((docType, index) => {
      uploadData.append(`document_types[${index}]`, docType);
    });
    
    // Submit to API
    this.advertising.createMaterialApplication(uploadData).subscribe({
      next: (response: any) => {
        console.log('Application submitted successfully:', response);
        
        if (response.success) {
          this.modal.success({
            nzTitle: 'Success',
            nzContent: 'Application submitted successfully!',
            nzOnOk: () => {
              // Clear saved data and navigate back to list
              this.clearFormDataFromStorage();
              this.router.navigate(['/dashboard/advertisement_material/billboards']);
            }
          });
        }
      },
      error: (error: any) => {
        console.error('Error submitting application:', error);
        this.modal.error({
          nzTitle: 'Error',
          nzContent: 'Failed to submit application. Please try again.'
        });
      }
    });
  }
  
  // Clear form data from localStorage
  clearFormDataFromStorage() {
    localStorage.removeItem('billboard_form_data');
    localStorage.removeItem('billboard_application_form_data');
    localStorage.removeItem('billboard_document_form_data');
    localStorage.removeItem('billboard_document_files');
    localStorage.removeItem('billboard_script_file');
    console.log('All form data cleared from localStorage');
  }
  
  // Get saved application form data
  getSavedApplicationFormData() {
    return this.applicationFormData;
  }
  
  // Get saved document form data
  getSavedDocumentFormData() {
    return this.documentFormData;
  }



}
