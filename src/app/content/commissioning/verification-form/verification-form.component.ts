import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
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
import { FilePreviewComponent } from '../../../components/file-preview/file-preview.component';
import { CommissioningApiService } from '../../../services/commissioningApi/commissioning-api.service';
import { DownloadReportService } from '../../../services/downloadReport/download-report.service';
import {
  StepsComponent,
  StepsProperties,
} from '../../../components/steps/steps.component';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import {
  NzDescriptionsItemComponent,
  NzDescriptionsModule,
} from 'ng-zorro-antd/descriptions';
import {
  NzUploadChangeParam,
  NzUploadFile,
  NzUploadModule,
} from 'ng-zorro-antd/upload';
import { NzRadioComponent, NzRadioModule } from 'ng-zorro-antd/radio';
import {
  NzOptionComponent,
  NzSelectComponent,
  NzSelectModule,
} from 'ng-zorro-antd/select';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzAlertComponent } from 'ng-zorro-antd/alert';
import { NzTagComponent } from 'ng-zorro-antd/tag';
import { NzResultModule, NzResultComponent } from 'ng-zorro-antd/result';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'commissioning-verification-form',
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
    NzDescriptionsModule,
    NzDescriptionsItemComponent,
    StepsComponent,
    NzDatePickerModule,
    NzUploadModule,
    NzRadioModule,
    NzSelectModule,
    FormsModule,
    NzAlertComponent,
    NzTagComponent,
    NzResultComponent,
  ],
  templateUrl: './verification-form.component.html',
  styleUrl: './verification-form.component.scss',
})
export class VerificationFormComponent {
   isRenew = false;
  previewVisible = false;
  previewUrl: string | null = null;
  sanitizedPreviewUrl: SafeResourceUrl | null = null;
  currentPreviewFile: NzUploadFile | null = null;
  currentFileTitle: any = null;
  isPreviewPDF = false;
  isPreviewImage = false;
  isPreviewDocument = false;
  applicationId: any;
  responseData: any;  
  userPersonalData :any;
  company_type: any;
  user_id: any;
  userData: any;
  validationMessages = {
    information: {
      registration_no: { required: 'Medan ini diperlukan' },
      mof_start_date: { required: 'Medan ini diperlukan' },
      mof_end_date: { required: 'Medan ini diperlukan' },
      cp_registration_no: { required: 'Medan ini diperlukan' },
      company_established_date: { required: 'Medan ini diperlukan' },
      authorized_capital: {
        required: 'Medan ini diperlukan',
      },
      issued_capital: {
        required: 'Medan ini diperlukan',
      },
      office_address: { required: 'Medan ini diperlukan' },
    },
    directors: {
      name: { required: 'Medan ini diperlukan' },
      position: { required: 'Medan ini diperlukan' },
      address: { required: 'Medan ini diperlukan' },
      nationality: { required: 'Medan ini diperlukan' },
      ic_no: { required: 'Medan ini diperlukan' },
    },
    managing_directors: {
      name: { required: 'Medan ini diperlukan' },
      position: { required: 'Medan ini diperlukan' },
      address: { required: 'Medan ini diperlukan' },
      nationality: { required: 'Medan ini diperlukan' },
      ic_no: { required: 'Medan ini diperlukan' },
    },
    secretaries: {
      name: { required: 'Medan ini diperlukan' },
      position: { required: 'Medan ini diperlukan' },
      address: { required: 'Medan ini diperlukan' },
      nationality: { required: 'Medan ini diperlukan' },
      ic_no: { required: 'Medan ini diperlukan' },
    },
    shareholders: {
      name: { required: 'Medan ini diperlukan' },
      nationality: { required: 'Medan ini diperlukan' },
      total_share: { required: 'Medan ini diperlukan' },
    },
    clients: {
      name: { required: 'Medan ini diperlukan' },
      annual_budget: { required: 'Medan ini diperlukan' },
      spent_budget: { required: 'Medan ini diperlukan' },
    },
    personnel: {
      management: {
        citizen: { required: 'Medan ini diperlukan' },
        foreigner: { required: 'Medan ini diperlukan' },
        bumiputera: { required: 'Medan ini diperlukan' },
        nonBumiputera: { required: 'Medan ini diperlukan' },
      },
      executive: {
        citizen: { required: 'Medan ini diperlukan' },
        foreigner: { required: 'Medan ini diperlukan' },
        bumiputera: { required: 'Medan ini diperlukan' },
        nonBumiputera: { required: 'Medan ini diperlukan' },
      },
      jr_executive: {
        citizen: { required: 'Medan ini diperlukan' },
        foreigner: { required: 'Medan ini diperlukan' },
        bumiputera: { required: 'Medan ini diperlukan' },
        nonBumiputera: { required: 'Medan ini diperlukan' },
      },
      clerical: {
        citizen: { required: 'Medan ini diperlukan' },
        foreigner: { required: 'Medan ini diperlukan' },
        bumiputera: { required: 'Medan ini diperlukan' },
        nonBumiputera: { required: 'Medan ini diperlukan' },
      },
      low_staff: {
        citizen: { required: 'Medan ini diperlukan' },
        foreigner: { required: 'Medan ini diperlukan' },
        bumiputera: { required: 'Medan ini diperlukan' },
        nonBumiputera: { required: 'Medan ini diperlukan' },
      },
    },
  };
  validationMessages2: { [key: string]: any } = {
    documents: {
      ssm: {
        fileRequired: 'Sijil Pendaftaran SSM diperlukan',
        fileTooLarge: 'Saiz fail melebihi had ({{ maxSize }}MB)',
      },
      // ... other document messages
    },
  };
  getValidationError3(controlPath: string[]): string {
    const control = this.verificationForm.get(controlPath);

    if (control && control.errors && control.touched) {
      const errors = control.errors;
      const firstErrorKey = Object.keys(errors)[0];

      // Handle array paths like ['directors', '0', 'name']
      let messages: any = this.validationMessages;

      for (const key of controlPath) {
        // If key is a number (array index), skip to the next level
        if (!isNaN(Number(key))) {
          continue;
        }
        messages = messages[key];
        if (!messages) break;
      }

      return messages && messages[firstErrorKey]
        ? messages[firstErrorKey]
        : 'Ralat pengesahan';
    }
    return '';
  }
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,
    private commissioning: CommissioningApiService,
    private modal: NzModalService,
    private activatedRoute: ActivatedRoute,
    private message: NzMessageService,
    private sanitizer: DomSanitizer
  ) {

    this.user_id = localStorage.getItem('user_id');
    this.applicationId = this.activatedRoute.snapshot.paramMap.get('userId');
    //const userData = JSON.parse(localStorage.getItem('user') || '{}');
    this.company_type = this.userData?.profile?.company_type;
    this.verificationForm = this.fb.group({
      information: this.fb.group({
        user_type_id: [{ value: this.userData?.type || null, }],
        companyName: [{ value: this.userData?.profile?.company_name,  }],
        ssmNo: [{ value: this.userData?.profile?.ssm_no, disabled: true }],
        picName: [{ value: this.userData?.profile?.pic_name || null,  }],
        email: [{ value: this.userData?.email || null, }],
        phoneNumber: [{ value: this.userData?.phone_no || null, }],
        businessEndDate: [{ value: this.userData?.profile?.business_expiration_date || null}],
        registration_no: [null, [Validators.required]],
        mof_start_date: [null, [Validators.required]],
        mof_end_date: [null, [Validators.required]],
        company_established_date: [null, [Validators.required]],
        cp_registration_no: [null, [Validators.required]],
        authorized_capital: [null, [Validators.required]],
        issued_capital: [null, [Validators.required]],
        office_address: [null, [Validators.required]],
        status: [null],
      }),
      directors: this.fb.array([this.createDirectorGroup()]),
      managing_directors: this.fb.array([this.createManagingDirectorGroup()]),
      secretaries: this.fb.array([this.createSecretaryGroup()]),
      shareholders: this.fb.array([this.createShareholder()]),
      clients: this.fb.array([this.createClient()]),
      personnel: this.fb.group({
        management: this.fb.group({
          citizen: [null, [Validators.required]],
          foreigner: [null, [Validators.required]],
          bumiputera: [null, [Validators.required]],
          nonBumiputera: [null, [Validators.required]],
          status: [null],          
        }),
        executive: this.fb.group({
          citizen: [null, [Validators.required]],
          foreigner: [null, [Validators.required]],
          bumiputera: [null, [Validators.required]],
          nonBumiputera: [null, [Validators.required]],
          status: [null],
        }),
        jr_executive: this.fb.group({
          citizen: [null, [Validators.required]],
          foreigner: [null, [Validators.required]],
          bumiputera: [null, [Validators.required]],
          nonBumiputera: [null, [Validators.required]],
          status: [null],
        }),
        clerical: this.fb.group({
          citizen: [null, [Validators.required]],
          foreigner: [null, [Validators.required]],
          bumiputera: [null, [Validators.required]],
          nonBumiputera: [null, [Validators.required]],
          status: [null],
        }),
        low_staff: this.fb.group({
          citizen: [null, [Validators.required]],
          foreigner: [null, [Validators.required]],
          bumiputera: [null, [Validators.required]],
          nonBumiputera: [null, [Validators.required]],
          status: [null],
        }),
      }),
        documents: this.fb.group({
    // Shared fields for both types
    registered_account_cert: [[], [Validators.required, this.fileValidator]],
    appointment_letter: [[], [Validators.required, this.fileValidator]],
    sst_approval_letter: [[], [Validators.required, this.fileValidator]],

    // Private company only fields
    ssm: [[], []],
    director_info: [[], []],
    company_act: [[], []],
    business_address_info: [[], []],
    shareholder_info: [[], []],

    // Sole Ownership only fields
    business_registration_certificate_form_d: [[], []],
    owner_info: [[], []],
    business_info: [[], []],

    status: [null],
  }),
      bankGuarantee: this.fb.group({
        companyName: [null],
        registration_no: [null],
        appointment_letter: [null],
      }),
      acknowledgement: [null],
      confirmation: this.fb.group({
        type: [null, Validators.required],
        dataInfo: this.fb.array([this.createConfirmationData()]),
        documentInfo: this.fb.array([this.createConfirmationDocument()]),
        reviews: [null, Validators.required],
      }),
    });
  }

  @Input() roleId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff
  @Input() formData: any;
  @Input() verificationForm!: FormGroup;
  @Input() showSebabModal: boolean = false;
  @Input() filterData: any;
  @Input() userId: any;
  @Output() submit = new EventEmitter<any>();
  @Output() attachment = new EventEmitter<{ action: string; field: string }>();
  @Output() sebabCancel = new EventEmitter<void>();
  @Output() sebabSubmit = new EventEmitter<void>();

  user_type_id: any = localStorage.getItem('user_role');

  confirmationType = [
    { value: '1', label: 'Maklumat Data' },
    { value: '2', label: 'Dokumen Sokongan' },
    { value: '3', label: 'Maklumat Data dan Dokumen Sokongan' },
  ];

  step: number = 1;

  commissioningStatus = 1;

  stepsConfig: StepsProperties = {
    // type: 'default',
    currentStep: this.step - 1, // Adjust to 0-based index
    direction: 'horizontal',
    size: 'default',
    labelPlacement: 'vertical',
    data: [
      { label: 'Profil Syarikat' },
      { label: 'Maklumat Pengharah dan Pemegang Syer' },
      { label: 'Klien dan Bajet' },
      { label: 'Kakitangan' },
      { label: 'Dokumen Sokongan' },
      { label: 'Pengesahan' },
    ],
    // stepIcons: ['user', 'solution', 'check'],
    onFinish: () => {
      alert('All steps completed!');
    },
  };

  setDocumentValidators(company_type: string) {
  const docs = this.verificationForm.get('documents') as FormGroup;

  // Clear all validators first
  Object.keys(docs.controls).forEach(key => docs.get(key)?.clearValidators());

  // Shared fields
  ['registered_account_cert', 'appointment_letter', 'sst_approval_letter'].forEach(key => {
    docs.get(key)?.setValidators([Validators.required, this.fileValidator]);
  });

  if (company_type === 'private limited') {
    ['ssm', 'director_info', 'company_act', 'business_address_info', 'shareholder_info'].forEach(key => {
      docs.get(key)?.setValidators([Validators.required, this.fileValidator]);
    });
  }

  if (company_type === 'sole ownership') {
    ['business_registration_certificate_form_d', 'owner_info', 'business_info'].forEach(key => {
      docs.get(key)?.setValidators([Validators.required, this.fileValidator]);
    });
  }

  // Update validity
  Object.keys(docs.controls).forEach(key => docs.get(key)?.updateValueAndValidity());
}

  onStepChange(index: number) {    
    this.step = index + 1; // Adjust step to match 1-based index
  }

  goToStep(index: number) {
    this.step = index; // Adjust step to match 1-based index
  }

  ngOnInit(): void {
    
    this.getUserById();
        const url = this.router.url;
    
    if (url.includes('/renew/')) {
      this.isRenew = true;
    } else if (url.includes('/new/')) {
      this.isRenew = false;
    }
    this.getUserVerificationData();
    if (this.applicationId) {
      this.setFromDataValue();
    }
    this.setDocumentValidators(this.company_type)
    if(this.roleId !== 'agency'){
      this.verificationForm.get('confirmation.type')?.valueChanges.subscribe(type => {
        const dataInfoArray = this.verificationForm.get('confirmation.dataInfo') as FormArray;
        const documentInfoArray = this.verificationForm.get('confirmation.documentInfo') as FormArray;

        if (type === '3') {
          dataInfoArray.controls.forEach(ctrl => ctrl.get('field')?.setValidators([Validators.required]));
          documentInfoArray.controls.forEach(ctrl => ctrl.get('field')?.setValidators([Validators.required]));
        } else {
          dataInfoArray.controls.forEach(ctrl => {
            ctrl.get('field')?.clearValidators();
            ctrl.get('field')?.setValue(null);
            ctrl.get('field')?.updateValueAndValidity();
          });
          documentInfoArray.controls.forEach(ctrl => {
            ctrl.get('field')?.clearValidators();
            ctrl.get('field')?.setValue(null);
            ctrl.get('field')?.updateValueAndValidity();
          });
        }

        dataInfoArray.updateValueAndValidity();
        documentInfoArray.updateValueAndValidity();
      });
    }
  }
  // setvalue
  setFromDataValue() {
    this.commissioning
      .getCommissioningById(this.applicationId)
      .subscribe((res) => {
        const data = res.data;
        this.responseData = data;
        this.userPersonalData = data.user;
        this.company_type = data?.user?.company_type; 
        if(data.user){
          
          this.verificationForm.get('information')?.patchValue({
            companyName: data.user.company_name,
            ssmNo: data.user.ssm_no,
          picName: data?.user?.pic_name || null,
          email: data?.user?.email || null,
          phoneNumber: data?.user?.phone_no || null,
          businessEndDate: data?.user?.business_expiration_date || null,
          })
        }        
        
        // Patch information
        if (data.information) {
          this.verificationForm.get('information')?.patchValue({
            companyName: data.user.company_name,
            businessEndDate: data.user.business_expiration_date
              ? new Date(data.user.business_expiration_date)
              : null,
            registration_no: data.information.registration_no,
            mof_start_date: data.information.mof_start_date
              ? new Date(data.information.mof_start_date)
              : null,
            mof_end_date: data.information.mof_end_date
              ? new Date(data.information.mof_end_date)
              : null,
            cp_registration_no: data.information.cp_registration_no,
            company_established_date: data.information.company_established_date
              ? new Date(data.information.company_established_date)
              : null,
            authorized_capital: data.information.authorized_capital,
            issued_capital: data.information.issued_capital,
            office_address: data.information.office_address,
            status: data.information.status,
                      picName: data?.user?.pic_name || null,
          email: data?.user?.email || null,
          phoneNumber: data?.user?.phone_no || null,
           ssmNo: data?.user?.ssm_no,
          //businessEndDate: data?.user?.business_expiration_date || null,
          });
        }

        // Patch directors array
        if (data.directors && data.directors.length > 0) {
          this.directorFormArray.clear();
          data.directors.forEach((director: any) => {
            const directorGroup = this.createDirectorGroup();
            directorGroup.patchValue({
              name: director.name,
              position: director.position,
              address: director.address,
              nationality: director.nationality,
              ic_no: director.ic_no,
              status: director.status,
              id: director.id,
            });
            this.directorFormArray.push(directorGroup);
          });
        }

        // Patch managing directors array
        if (data.managing_directors && data.managing_directors.length > 0) {
          this.managingDirectorFormArray.clear();
          data.managing_directors.forEach((md: any) => {
            const mdGroup = this.createManagingDirectorGroup();
            mdGroup.patchValue({
              name: md.name,
              position: md.position,
              address: md.address,
              nationality: md.nationality,
              ic_no: md.ic_no,
              status: md.status,
              id: md.id,
            });
            this.managingDirectorFormArray.push(mdGroup);
          });
        }

        // Patch secretaries array
        if (data.secretaries && data.secretaries.length > 0) {
          this.secretaryFormArray.clear();
          data.secretaries.forEach((secretary: any) => {
            const secretaryGroup = this.createSecretaryGroup();
            secretaryGroup.patchValue({
              name: secretary.name,
              position: secretary.position,
              address: secretary.address,
              nationality: secretary.nationality,
              ic_no: secretary.ic_no,
              status: secretary.status,
              id: secretary.id,
            });
            this.secretaryFormArray.push(secretaryGroup);
          });
        }

        // Patch shareholders array
        if (data.shareholders && data.shareholders.length > 0) {
          this.shareholderFormArray.clear();
          data.shareholders.forEach((shareholder: any) => {
            const shareholderGroup = this.createShareholder();
            shareholderGroup.patchValue({
              name: shareholder.name,
              nationality: shareholder.nationality,
              total_share: shareholder.total_share,
              status: shareholder.status,
              id: shareholder.id,
            });
            this.shareholderFormArray.push(shareholderGroup);
          });
        }

        // Patch clients array
        if (data.clients && data.clients.length > 0) {
          this.clientBudgetFormArray.clear();
          data.clients.forEach((client: any) => {
            const clientGroup = this.createClient();
            clientGroup.patchValue({
              name: client.name,
              annual_budget: client.annual_budget,
              spent_budget: client.spent_budget,
              status: client.status,
              id: client.id,
            });
            this.clientBudgetFormArray.push(clientGroup);
          });
        }

        // Patch personnel - transform array to object structure
        if (data.personnel && data.personnel.length > 0) {
          const personnelObj: any = {};
          data.personnel.forEach((p: any) => {
            personnelObj[p.category] = {
              citizen: p.citizen,
              foreigner: p.foreigner,
              bumiputera: p.bumiputera,
              nonBumiputera: p.non_bumiputera, // Note: API uses non_bumiputera
              status: p.status,
            };
          });
          this.verificationForm.get('personnel')?.patchValue(personnelObj);
        }

        // Patch documents - convert URLs to file list format
        if (data.documents) {
          
          const documentControls: any = {};
          let docMapping = [];
          if(this.company_type == 'private limited'){
          docMapping = [
            { key: 'ssm', location: 'ssm_location', name: 'ssm_original_name' },
            {
              key: 'registered_account_cert',
              location: 'registered_account_cert_location',
              name: 'registered_account_cert_original_name',
            },
            {
              key: 'business_address_info',
              location: 'business_address_info_location',
              name: 'business_address_info_original_name',
            },
            {
              key: 'director_info',
              location: 'director_info_location',
              name: 'director_info_original_name',
            },
            {
              key: 'shareholder_info',
              location: 'shareholder_info_location',
              name: 'shareholder_info_original_name',
            },
            {
              key: 'company_act',
              location: 'company_act_location',
              name: 'company_act_original_name',
            },
            {
              key: 'sst_approval_letter',
              location: 'sst_approval_letter_location',
              name: 'sst_approval_letter_original_name',
            },
            {
              key: 'appointment_letter',
              location: 'appointment_letter_location',
              name: 'appointment_letter_original_name',
            },
          ];}else{
            
            docMapping = [
            { key: 'business_registration_certificate_form_d', location: 'business_registration_certificate_form_d_location', name: 'business_registration_certificate_form_d_original_name' },
            {
              key: 'registered_account_cert',
              location: 'registered_account_cert_location',
              name: 'registered_account_cert_original_name',
            },
            {
              key: 'business_info',
              location: 'business_info_location',
              name: 'business_info_original_name',
            },
            {
              key: 'owner_info',
              location: 'owner_info_location',
              name: 'owner_info_original_name',
            },
            {
              key: 'sst_approval_letter',
              location: 'sst_approval_letter_location',
              name: 'sst_approval_letter_original_name',
            },
            {
              key: 'appointment_letter',
              location: 'appointment_letter_location',
              name: 'appointment_letter_original_name',
            },
          ];
          }

          docMapping.forEach((doc) => {
            if (data.documents[doc.location]) {
              const fileObj: NzUploadFile = {
                uid: '-1',
                name: data.documents[doc.name] || 'document.pdf',
                status: 'done',
                url: data.documents[doc.location],
                response: 'Server response',
              };
              documentControls[doc.key] = [fileObj];
            }
          });

          this.verificationForm.get('documents')?.patchValue(documentControls);
        }
      });
  }

  fileValidator = (control: AbstractControl): ValidationErrors | null => {
    // The control value is the array of files (NzUploadFile[])
    const fileList: NzUploadFile[] = control.value;

    // 1. File Required Check
    if (!fileList || fileList.length === 0) {
      // If the array is empty, return a custom error key: 'fileRequired'
      return { fileRequired: true };
    }

    // 2. File Size Check (Example: Max 5MB)
    const MAX_FILE_SIZE_MB = 2;
    const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

    for (const file of fileList) {
      // Check file size, if available. 'originFileObj' has the full file size
      const size = file.size || (file.originFileObj as any)?.size;

      if (size && size > MAX_FILE_SIZE_BYTES) {
        // Return a custom error key: 'fileTooLarge'
        return { fileTooLarge: { maxSize: MAX_FILE_SIZE_MB } };
      }
    }

    // 3. Validation Passed
    return null;
  };
  
  ngOnChanges(changes: SimpleChanges): void {
    this.getUserVerificationData();
  }

  get directorFormArray(): FormArray {
    return this.verificationForm.get('directors') as FormArray;
  }

  // Update the group creation methods with validators
  createDirectorGroup(): FormGroup {
    return this.fb.group({
      name: [null, [Validators.required]],
      position: [null, [Validators.required]],
      address: [null, [Validators.required]],
      nationality: [null, [Validators.required]],
      ic_no: [null, [Validators.required]],
      status: ['save'],
      id:[null]
    });
  }

  createManagingDirectorGroup(): FormGroup {
    return this.fb.group({
      name: [null, [Validators.required]],
      position: [null, [Validators.required]],
      address: [null, [Validators.required]],
      nationality: [null, [Validators.required]],
      ic_no: [null, [Validators.required]],
      status: [null],
      id:[null]
    });
  }

  createSecretaryGroup(): FormGroup {
    return this.fb.group({
      name: [null, [Validators.required]],
      position: [null, [Validators.required]],
      address: [null, [Validators.required]],
      nationality: [null, [Validators.required]],
      ic_no: [null, [Validators.required]],
      status: [null],
      id:[null]
    });
  }

  createShareholder(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      nationality: ['', [Validators.required]],
      total_share: ['', [Validators.required]],
      status: [null],
      id:[null]
    });
  }

  createClient(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required]],
      annual_budget: ['', [Validators.required]],
      spent_budget: ['', [Validators.required]],
      status: [null],
      id:[null]
    });
  }

  // Add method to check if current step is valid
  isCurrentStepValid(): boolean {
    switch (this.step) {
      case 1:
        return this.verificationForm.get('information')?.valid || false;
      case 2:
        return (
          this.directorFormArray.valid &&
          this.managingDirectorFormArray.valid &&
          this.secretaryFormArray.valid &&
          this.shareholderFormArray.valid
        );
      case 3:
        return this.clientBudgetFormArray.valid;
      case 4:
        return this.verificationForm.get('personnel')?.valid || false;
      case 5:
        const documents = this.verificationForm.get('documents');
         const companyType = this.company_type;
        if (documents) {
          // Check all required documents are uploaded
    let requiredDocs: string[] = [];

    if (companyType === 'Private') {
      requiredDocs = [
        'ssm',
        'registered_account_cert',
        'business_address_info',
        'director_info',
        'shareholder_info',
        'company_act',
        'sst_approval_letter',
        'appointment_letter',
      ];
    } else if (companyType === 'Sole Ownership') {
      requiredDocs = [
        'business_registration_certificate_form_d', // Sijil Pendaftaran Perniagaan (Form D)
        'registered_account_cert',
        'owner_info',
        'appointment_letter',
        'business_info',
        'sst_approval_letter',
      ];
    }

          const allDocsUploaded = requiredDocs.every(
            (doc) => documents.get(doc)?.value?.length > 0
          );
          return allDocsUploaded && documents.valid;
        }
        return false;
      default:
        return true;
    }
  }

  // Add method to mark current step as touched
  markCurrentStepAsTouched(): void {
    switch (this.step) {
      case 1:
        this.markFormGroupTouched(
          this.verificationForm.get('information') as FormGroup
        );
        break;
      case 2:
        this.markFormArrayTouched(this.directorFormArray);
        this.markFormArrayTouched(this.managingDirectorFormArray);
        this.markFormArrayTouched(this.secretaryFormArray);
        this.markFormArrayTouched(this.shareholderFormArray);
        break;
      case 3:
        this.markFormArrayTouched(this.clientBudgetFormArray);
        break;
      case 4:
        this.markFormGroupTouched(
          this.verificationForm.get('personnel') as FormGroup
        );
        break;
      case 5:
        this.markFormGroupTouched(
          this.verificationForm.get('documents') as FormGroup
        );
        break;
    }
  }

  // Helper method to mark form group as touched
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else if (control instanceof FormArray) {
        this.markFormArrayTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  // Helper method to mark form array as touched
  private markFormArrayTouched(formArray: FormArray): void {
    formArray.controls.forEach((control) => {
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else {
        control.markAsTouched();
      }
    });
  }  
  addDirector(): void {
    this.directorFormArray.push(this.createDirectorGroup());
  }

  removeDirector(index: number): void {
    this.directorFormArray.removeAt(index);
  }

  get managingDirectorFormArray(): FormArray {
    return this.verificationForm.get('managing_directors') as FormArray;
  }  
  addManagingDirector(): void {
    this.managingDirectorFormArray.push(this.createManagingDirectorGroup());
  }

  removeManagingDirector(index: number): void {
    this.managingDirectorFormArray.removeAt(index);
  }

  get secretaryFormArray(): FormArray {
    return this.verificationForm.get('secretaries') as FormArray;
  } 
  addSecretary(): void {
    this.secretaryFormArray.push(this.createSecretaryGroup());
  }

  removeSecretary(index: number): void {
    this.secretaryFormArray.removeAt(index);
  }

  get shareholderFormArray(): FormArray {
    return this.verificationForm.get('shareholders') as FormArray;
  }

  addShareholder(): void {
    this.shareholderFormArray.push(this.createShareholder());
  }

  removeShareholder(index: number): void {
    this.shareholderFormArray.removeAt(index);
  }

  get clientBudgetFormArray(): FormArray {
    return this.verificationForm.get('clients') as FormArray;
  }  

  addClient(): void {
    this.clientBudgetFormArray.push(this.createClient());
  }

  removeClient(index: number): void {
    this.clientBudgetFormArray.removeAt(index);
  }

  get selectedType(): string {
    return this.verificationForm.get('confirmation.type')?.value;
  }

  get confirmationDataArray(): FormArray {
    return this.verificationForm.get('confirmation.dataInfo') as FormArray;
  }

  createConfirmationData(): FormGroup {
    return this.fb.group({
      field: [null,  Validators.required],
    });
  }

  addConfirmationData(): void {
    this.confirmationDataArray.push(this.createConfirmationData());
  }

  removeConfirmationData(index: number): void {
    this.confirmationDataArray.removeAt(index);
  }

  get confirmationDocumentArray(): FormArray {
    return this.verificationForm.get('confirmation.documentInfo') as FormArray;
  }

  createConfirmationDocument(): FormGroup {
    return this.fb.group({
      field: [null,  Validators.required],
    });
  }

  addConfirmationDocument(): void {
    this.confirmationDocumentArray.push(this.createConfirmationDocument());
  }

  removeConfirmationDocument(index: number): void {
    this.confirmationDocumentArray.removeAt(index);
  }

  getUserVerificationData() {
    this.step = 1;
    //this.formData = this.commissioning.getCommissioningDummy();
    //this.commissioningStatus = parseInt(this.formData.status);
    //this.verificationForm.patchValue(this.formData);
  }

  nextStep() {
    if(this.roleId == 'agency'){
      this.markCurrentStepAsTouched();
      if (!this.isCurrentStepValid()) {
        return;
      }    
    }    
    this.step++;
  }

  prevStep() {
    if (this.step > 1) {
      this.step--;
    }
  }

  onSubmit(role: any) {
    if (role === 'agency') {
      this.modal.confirm({
        nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
        nzContent:
          '<b>Adakah anda pasti ingin menghantar Permohonan Pentauliahan Baharu?</b>',
        nzOkText: 'Ya',
        nzCancelText: 'Tidak',
        nzOnOk: () => {
          const formData = this.convertToFormData(this.verificationForm.value);
          let resultType = '1';
          if(this.isRenew)
            resultType = '21';
          if (this.applicationId) {
            formData.append('application_id', this.applicationId);
            formData.append('status', 'send');
            if(this.isRenew && this.responseData?.application_type == 'new' && this.responseData?.process == 'bank_guarantee'){
              formData.append('application_type', 'renew');
            }
            this.commissioning.updateCommission(formData).subscribe({
              next: (res: any) => {                
                this.message.success('Permohonan berjaya dihantar.');
                this.router.navigate(['/result/commissioning'], {
                  queryParams: { resultType: resultType, commissionId: this.userId },
                });
              },
              error: (err: any) => {
                this.message.error(
                  'Permohonan gagal disimpan. Sila cuba lagi.'
                );
              },
            });
          } else {
            formData.append('status', 'send');
            this.commissioning.storeCommission(formData).subscribe({
              next: (res) => {
                console.log(res);
                this.message.success('Permohonan berjaya dihantar.');
                this.router.navigate(['/result/commissioning'], {
                  queryParams: { resultType: resultType, commissionId: this.userId },
                });
              },
              error: (err) => {
                if(err?.error?.application_id)
                {
                  this.applicationId = err?.error?.application_id;
                }
                this.message.error(err?.message ||
                  'Permohonan gagal dihantar. Sila cuba lagi.'
                );
              },
            });
          }
          // this.router.navigate(['/result/commissioning'], { queryParams: { resultType: '1', commissionId: this.userId } });
        },
      });
    } else if (role === '1') {
      this.modal.confirm({
        nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
        nzContent:
          '<b>Adakah anda pasti ingin menghantar Permohonan Pentauliahan Baharu?</b>',
        nzOkText: 'Ya',
        nzCancelText: 'Tidak',
        nzOnOk: () => {
          this.router.navigate(['/result/commissioning'], {
            queryParams: { resultType: '10', commissionId: this.userId },
          });
        },
      });
    } else if (role === '3') {
      this.modal.confirm({
        nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
        nzContent:
          '<b>Adakah anda pasti ingin menghantar Permohonan Pentauliahan Baharu?</b>',
        nzOkText: 'Ya',
        nzCancelText: 'Tidak',
        nzOnOk: () => {
          this.router.navigate(['/result/commissioning'], {
            queryParams: { resultType: '14', commissionId: this.userId },
          });
        },
      });
    }
  }

  convertToFormData(formGroupValue: any): FormData {
    const formData = new FormData();

    // Handle information object
    if (formGroupValue.information) {
      const allowedFields = [
        'registration_no',
        'mof_start_date',
        'mof_end_date',
        'cp_registration_no',
        'company_established_date',
        'authorized_capital',
        'issued_capital',
        'office_address',
      ];

      allowedFields.forEach((key) => {
        let value = formGroupValue.information[key];

        if (value !== null && value !== undefined) {
          // Convert Date object or date string to yyyy-mm-dd
          if (
            key === 'mof_start_date' ||
            key === 'mof_end_date' ||
            key === 'company_established_date'
          ) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
              // format: yyyy-mm-dd
              const formatted = date.toISOString().split('T')[0];
              value = formatted;
            }
          }

          formData.append(`data[information][${key}]`, value);
        }
      });
      // Add status once after all information fields
      formData.append(`data[information][status]`, 'save');
    }

    // Handle arrays (directors, managing_directors, secretaries, shareholders, clients)
    const arrayFields = [
      'directors',
      'managing_directors',
      'secretaries',
      'shareholders',
      'clients',
    ];

    arrayFields.forEach((fieldName) => {
      if (
        formGroupValue[fieldName] &&
        Array.isArray(formGroupValue[fieldName]) &&
        formGroupValue[fieldName].length > 0
      ) {
        formGroupValue[fieldName].forEach((item: any, index: number) => {
          Object.keys(item).forEach((key) => {
            // Skip the status field from the item
            if (key === 'status') return;

            const value = item[key];
            if (value !== null && value !== undefined) {
              // FIX: Added index to create proper array structure
              formData.append(`data[${fieldName}][${index}][${key}]`, value);
            }
          });
          // FIX: Add status for each item in the array
          formData.append(`data[${fieldName}][${index}][status]`, 'save');
        });
      }
    });

    // Handle personnel object (special case - needs to be converted to array format)
    if (formGroupValue.personnel) {
      Object.keys(formGroupValue.personnel).forEach((category) => {
        const categoryData = formGroupValue.personnel[category];
        if (categoryData && typeof categoryData === 'object') {
          Object.keys(categoryData).forEach((key) => {
            // Skip the status field from the category data
            if (key === 'status') return;

            const value = categoryData[key];
            if (value !== null && value !== undefined) {
              // Map the key names to match your curl example
              const mappedKey =
                key === 'nonBumiputera' ? 'non_bumiputera' : key;
              formData.append(
                `data[personnel][${category}][${mappedKey}]`,
                value.toString()
              );
            }
          });
          // FIX: Add status for each category instead of once for all personnel
          formData.append(`data[personnel][${category}][status]`, 'save');
        }
      });
    }

    // Handle documents (file uploads)
if (formGroupValue.documents) {
  const docs = formGroupValue.documents;
  const companyType = this.company_type; // get company type

  // Determine allowed document keys based on company type
  let allowedKeys: string[] = [];
  if (companyType === 'private limited') {
    allowedKeys = [
      'ssm',
      'registered_account_cert',
      'director_info',
      'shareholder_info',
      'company_act',
      'appointment_letter',
      'sst_approval_letter',
      'business_address_info',
    ];
  } else if (companyType === 'sole ownership') {
    allowedKeys = [
      'business_registration_certificate_form_d', // Sijil Pendaftaran Perniagaan (Form D)
      'registered_account_cert',
      'owner_info',
      'appointment_letter',
      'business_info',
      'sst_approval_letter',
    ];
  }
  
  Object.keys(docs).forEach((key) => {
    if (!allowedKeys.includes(key)) return; // Skip fields not allowed for this company type

    const value = docs[key];
    if (value !== null && value !== undefined) {
      if (Array.isArray(value)) {
        value.forEach((fileItem, i) => {
          let file: File | null = null;

          if (fileItem instanceof File) {
            file = fileItem;
          } else if (fileItem?.originFileObj) {
            file = fileItem.originFileObj;
          } else if (fileItem?.file) {
            file = fileItem.file;
          }

          if (file instanceof File) {
            formData.append(`data[documents][${key}]`, file, file.name);
          } else {
            console.warn(`Invalid file object for ${key}[${i}]:`, fileItem);
          }
        });
      } else if (value instanceof File) {
        formData.append(`data[documents][${key}]`, value, value.name);
      }
    }
  });

  // Add documents step status
  formData.append(`data[documents][status]`, 'save');
}

    // Handle confirmation object
    if (formGroupValue.confirmation) {
      Object.keys(formGroupValue.confirmation).forEach((key) => {
        // Skip the status field from confirmation
        if (key === 'status') return;

        const value = formGroupValue.confirmation[key];
        if (value !== null && value !== undefined) {
          if (Array.isArray(value)) {
            value.forEach((item: any, index: number) => {
              if (typeof item === 'object') {
                Object.keys(item).forEach((subKey) => {
                  // Skip nested status fields
                  if (subKey === 'status') return;

                  const subValue = item[subKey];
                  if (subValue !== null && subValue !== undefined) {
                    formData.append(
                      `data[confirmation][${key}][${index}][${subKey}]`,
                      subValue
                    );
                  }
                });
              }
            });
          } else {
            formData.append(`data[confirmation][${key}]`, value);
          }
        }
      });
      // Add status once after all confirmation fields
      formData.append(`data[confirmation][status]`, 'save');
    }

    return formData;
  }

  saveDraft() {
    
    // Mark current step as touched to show validation errors
    this.markCurrentStepAsTouched();

    // For draft, we can be more lenient - just warn but still allow save
    if (!this.isCurrentStepValid()) {
      return;
    } else {
      this.proceedWithSaveDraft();
    }
  }

  // add patch data
  personalData(data: any) {
    // Patch managing directors array
        if (data.managing_directors && data.managing_directors.length > 0) {
          this.managingDirectorFormArray.clear();
          data.managing_directors.forEach((md: any) => {
            const mdGroup = this.createManagingDirectorGroup();
            mdGroup.patchValue({
              name: md.name,
              position: md.position,
              address: md.address,
              nationality: md.nationality,
              ic_no: md.ic_no,
              status: md.status,
              id: md.id,
            });
            this.managingDirectorFormArray.push(mdGroup);
          });
        }

        // Patch secretaries array
        if (data.secretaries && data.secretaries.length > 0) {
          this.secretaryFormArray.clear();
          data.secretaries.forEach((secretary: any) => {
            const secretaryGroup = this.createSecretaryGroup();
            secretaryGroup.patchValue({
              name: secretary.name,
              position: secretary.position,
              address: secretary.address,
              nationality: secretary.nationality,
              ic_no: secretary.ic_no,
              status: secretary.status,
              id: secretary.id,
            });
            this.secretaryFormArray.push(secretaryGroup);
          });
        }

        // Patch shareholders array
        if (data.shareholders && data.shareholders.length > 0) {
          this.shareholderFormArray.clear();
          data.shareholders.forEach((shareholder: any) => {
            const shareholderGroup = this.createShareholder();
            shareholderGroup.patchValue({
              name: shareholder.name,
              nationality: shareholder.nationality,
              total_share: shareholder.total_share,
              status: shareholder.status,
              id: shareholder.id,
            });
            this.shareholderFormArray.push(shareholderGroup);
          });
        }

        // Patch clients array
        if (data.clients && data.clients.length > 0) {
          this.clientBudgetFormArray.clear();
          data.clients.forEach((client: any) => {
            const clientGroup = this.createClient();
            clientGroup.patchValue({
              name: client.name,
              annual_budget: client.annual_budget,
              spent_budget: client.spent_budget,
              status: client.status,
              id: client.id,
            });
            this.clientBudgetFormArray.push(clientGroup);
          });
        }
  }

  private proceedWithSaveDraft() {
    
    let formGroupValue = this.verificationForm.value;
    const formData = new FormData();

    if (this.step == 1) {
      if (formGroupValue.information) {
        const allowedFields = [
          'registration_no',
          'mof_start_date',
          'mof_end_date',
          'cp_registration_no',
          'company_established_date',
          'authorized_capital',
          'issued_capital',
          'office_address',
        ];

        allowedFields.forEach((key) => {
          let value = formGroupValue.information[key];

          if (value !== null && value !== undefined) {
            // Convert Date object or date string to yyyy-mm-dd
            if (
              key === 'mof_start_date' ||
              key === 'mof_end_date' ||
              key === 'company_established_date'
            ) {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                // format: yyyy-mm-dd
                const formatted = date.toISOString().split('T')[0];
                value = formatted;
              }
            }

            formData.append(`data[information][${key}]`, value);
          }
        });
        formData.append(`data[information][status]`, 'save');
      }
    } else if (this.step == 2) {
      const arrayFields = [
        'directors',
        'managing_directors',
        'secretaries',
        'shareholders',
      ];

      arrayFields.forEach((fieldName) => {
        if (
          formGroupValue[fieldName] &&
          Array.isArray(formGroupValue[fieldName]) &&
          formGroupValue[fieldName].length > 0
        ) {
          formGroupValue[fieldName].forEach((item: any, index: number) => {
            Object.keys(item).forEach((key) => {
              // Skip 'status' key as we'll add it separately
              if (key === 'status') return;

              const value = item[key];
              if (value !== null && value !== undefined) {
                formData.append(`data[${fieldName}][${index}][${key}]`, value);
              }
            });
            // Add status for each item in the array
            formData.append(`data[${fieldName}][${index}][status]`, 'save');
          });
        }
      });
    } else if (this.step == 3) {
      const arrayFields = ['clients'];

      arrayFields.forEach((fieldName) => {
        if (
          formGroupValue[fieldName] &&
          Array.isArray(formGroupValue[fieldName]) &&
          formGroupValue[fieldName].length > 0
        ) {
          formGroupValue[fieldName].forEach((item: any, index: number) => {
            Object.keys(item).forEach((key) => {
              // Skip 'status' key as we'll add it separately
              if (key === 'status') return;

              const value = item[key];
              if (value !== null && value !== undefined) {
                formData.append(`data[${fieldName}][${index}][${key}]`, value);
              }
            });
            // Add status for each item in the array
            formData.append(`data[${fieldName}][${index}][status]`, 'save');
          });
        }
      });
    } else if (this.step == 4) {
      if (formGroupValue.personnel) {
        Object.keys(formGroupValue.personnel).forEach((category) => {
          const categoryData = formGroupValue.personnel[category];
          if (categoryData && typeof categoryData === 'object') {
            Object.keys(categoryData).forEach((key) => {
              const value = categoryData[key];
              if (value !== null && value !== undefined) {
                // Map the key names to match your curl example
                const mappedKey =
                  key === 'nonBumiputera' ? 'non_bumiputera' : key;
                formData.append(
                  `data[personnel][${category}][${mappedKey}]`,
                  value.toString()
                );
              }
            });
            // Add status for each category
            formData.append(`data[personnel][${category}][status]`, 'save');
          }
        });
      }
    } else if (this.step == 5) {
  if (formGroupValue.documents) {
    const docs = formGroupValue.documents;
    const companyType = this.company_type; // or wherever your company_type is stored

    // Determine allowed document keys based on company type
    let allowedKeys: string[] = [];
    if (companyType === 'private limited') {
      allowedKeys = [
        'ssm',
        'registered_account_cert',
        'director_info',
        'shareholder_info',
        'company_act',
        'appointment_letter',
        'sst_approval_letter',
        'business_address_info',
      ];
    } else if (companyType === 'sole ownership') {
      allowedKeys = [
        'business_registration_certificate_form_d', // Sijil Pendaftaran Perniagaan (Form D)
        'registered_account_cert',
        'owner_info',
        'appointment_letter',
        'business_info',
        'sst_approval_letter',
      ];
    }

    Object.keys(docs).forEach((key) => {
      if (!allowedKeys.includes(key)) return; // Skip fields not allowed for this company type

      const value = docs[key];
      if (value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((fileItem, i) => {
            let file = null;

            if (fileItem instanceof File) {
              file = fileItem;
            } else if (fileItem?.originFileObj) {
              file = fileItem.originFileObj;
            } else if (fileItem?.file) {
              file = fileItem.file;
            }

            if (file instanceof File) {
              formData.append(`data[documents][${key}]`, file, file.name);
            } else {
              console.warn(`Invalid file object for ${key}[${i}]:`, fileItem);
            }
          });
        } else if (value instanceof File) {
          formData.append(`data[documents][${key}]`, value, value.name);
        }
      }
    });

    // Add documents step status
    formData.append(`data[status]`, 'save');
  }
}


          
    // Submit the form
    if(this.isRenew && this.responseData?.application_type == 'new' && this.responseData?.process == 'bank_guarantee'){
      
              formData.append('application_type', 'renew');
              //formData.append('process', 'commissioning_form');
            }
    if (this.applicationId) {
      
      formData.append('application_id', this.applicationId);
      formData.append('status', 'save');
      this.commissioning.updateCommission(formData).subscribe({
        next: (res: any) => {
          this.message.success('Permohonan disimpan sebagai draf.');
          this.step = this.step + 1;
          if(this.step == 2 || this.step == 3){
            this.personalData(res.data);
          }
        },
        error: (err: any) => {
          this.message.error('Permohonan gagal disimpan. Sila cuba lagi.');
          console.error('Update error:', err);
        },
      });
    } else {      
      formData.append('status', 'save');
      this.commissioning.storeCommission(formData).subscribe({
        next: (res: any) => {
          this.applicationId = res.data?.application_id;          
          this.message.success('Permohonan disimpan sebagai draf.');
          this.step = this.step + 1;
        },
        error: (err) => {
          this.message.error('Permohonan gagal disimpan. Sila cuba lagi.');
          console.error('Store error:', err);
        },
      });
    }
  }
  getValidationError(controlPath: string[]): string {
    const control = this.verificationForm.get(controlPath);
    if (control && control.errors && control.touched) {
      const errors = control.errors;
      const firstErrorKey = Object.keys(errors)[0];

      // Navigate through validationMessages object to get the right message
      let messages: any = this.validationMessages;
      for (const key of controlPath) {
        messages = messages[key];
        if (!messages) break;
      }

      return messages && messages[firstErrorKey]
        ? messages[firstErrorKey]
        : 'Ralat pengesahan';
    }
    return '';
  }

  getValidationError2(path: string[]): string {
    const control = this.verificationForm.get(path);
    const messages = this.validationMessages2[path[0]]?.[path[1]];
    if (control && control.errors && messages) {
      const errorKey = Object.keys(control.errors)[0];
      let message = messages[errorKey];

      // Check for the 'fileTooLarge' error key and substitute the max size
      if (errorKey === 'fileTooLarge' && control.errors[errorKey].maxSize) {
        const maxSize = control.errors[errorKey].maxSize;
        message = message.replace('{{ maxSize }}', maxSize);
      }

      return message;
    }
    return '';
  }

  reject() {
    this.step = 7;
  }

  confirm() {
    this.modal.confirm({
      nzTitle: '<i>Sahkan pendaftaran pengguna?</i>',
      nzContent:
        '<b>Adakah anda pasti semua maklumat Permohonan Pentauliahan Baharu lengkap?</b>',
      nzOkText: 'Ya',
      nzCancelText: 'Tidak',
      nzOnOk: () => {
        this.confirmApproval();
        // this.router.navigate(['/result/commissioning'], {
        //   queryParams: { resultType: '14', commissionId: this.userId },
        // });
      },
    });
  }

  confirmApproval(){
    let status = 'send';
    let resultType = '10';
    if(!this.isRenew){
      if(this.roleId == 'approver')
        resultType = '14'
    }else{
      resultType = '30';
      if(this.roleId == 'approver')
        resultType = '34'
    }
    const formData = new FormData();
    formData.append('application_id', this.applicationId);
    formData.append('status', status);
    this.commissioning.updateCommissionStatus(formData).subscribe({
      next: (res: any) => {
        console.log(res);
        this.message.success('Permohonan berjaya dihantar.');
        this.router.navigate(['/result/commissioning'], {
          queryParams: { resultType: resultType, commissionId: this.userId },
        });
      },
      error: (err: any) => {
        this.message.error(
          'Permohonan gagal disimpan. Sila cuba lagi.'
        );
      },
    });
  }
  // handleAttachment(action: 'preview' | 'download', field: string) {
  //   const file = this.formData.bankGuarantee.appointment_letter[field];
  //   if (!file) return;

  //   // Get file extension
  //   const fileExtension = file.split('.').pop()?.toLowerCase();

  //   // Build file URL
  //   const url =
  //     action === 'preview'
  //       ? `/api/attachments/preview/${file}`
  //       : `/api/attachments/download/${file}`;

  //   if (action === 'preview') {
  //     if (fileExtension === 'pdf') {
  //       // Open PDF in modal using FilePreviewComponent
  //       this.modal.create({
  //         nzTitle: 'Preview PDF',
  //         nzContent: FilePreviewComponent,
  //         nzData: {
  //           fileUrl: url,
  //         },
  //         nzWidth: '80vw',
  //       });
  //     } else if (
  //       ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(
  //         fileExtension || ''
  //       )
  //     ) {
  //       // Use NzImageService for image preview
  //       this.image.preview([{ src: url }]);
  //     } else {
  //       // For other file types, fallback to download
  //       window.open(url, '_blank');
  //     }
  //   } else {
  //     // Download
  //     // Download
  //     let fileName = 'Test Report.pdf';

  //     let docDefinition = {
  //       content: [
  //         { text: 'Invoice', style: 'header' },
  //         { text: `Date: ${new Date().toLocaleDateString()}` },
  //         { text: ' ' },
  //         {
  //           table: {
  //             headerRows: 1,
  //             widths: ['*', '*', '*'],
  //             body: [
  //               // Table header row
  //               ['Product', 'Quantity', 'Price'],
  //               // Table data rows
  //               ['Test 1', '1', 'RM 1.00'],
  //               ['Test 2', '10', 'RM 2.00'],
  //               ['Test 3', '100', 'RM 3.00'],
  //             ],
  //           },
  //         },
  //         { text: ' ' },
  //         { text: `Total: RM 6.00`, bold: true },
  //       ],
  //       styles: {
  //         header: { fontSize: 18, bold: true },
  //       },
  //     };

  //     this.downloadReport.downloadPdf(docDefinition, fileName);
  //   }
  // }

  handleSebabCancel() {
    this.showSebabModal = false;
  }

  handleSebabSubmit() {
    // Handle rejection logic here, e.g. submit the form or call an API
    this.onSubmit('reject'); // or your custom reject logic
  }

  // uploadChange(info: NzUploadChangeParam, controlName: string) {
  //   let fileList: NzUploadFile[] = [...info.fileList];

  //   // Keep only one file if needed
  //   if (fileList.length > 1) {
  //     fileList = fileList.slice(-1);
  //   }

  //   this.verificationForm.get(['documents', controlName])?.setValue(fileList);
  // }
  // getFileName(controlName: string): string | null {
  //   const files = this.verificationForm.get(['documents', controlName])
  //     ?.value as NzUploadFile[];
  //   console.log('getFileName files:', files[0].name);
  //   return files && files.length ? files[0].name : null;
  // }

  // Updated component methods

  handleUploadAreaClick(event: Event, controlName: string) {
    if (this.hasUploadedFile(controlName)) {
      // If file exists, prevent upload and show preview
      event.stopPropagation();
      event.preventDefault();
      this.showPreview(controlName);
    }
    // If no file exists, let the upload component handle the click
  }

  // Custom upload request to handle file locally
  customUploadRequest = (item: any) => {
    // Handle the file locally without uploading to server
    return new Promise((resolve) => {
      // Mark as done immediately for local handling
      item.onSuccess({}, item.file);
      resolve(true);
    });
  };

  uploadChange(info: NzUploadChangeParam, controlName: string) {
    let fileList: NzUploadFile[] = [...info.fileList];

    // Keep only one file if needed
    if (fileList.length > 1) {
      fileList = fileList.slice(-1);
    }

    this.verificationForm.get(['documents', controlName])?.setValue(fileList);

    // Show success message when file is uploaded
    if (fileList.length > 0 && fileList[0].status === 'done') {
      this.showSuccessMessage(
        `File ${fileList[0].name} uploaded successfully!`
      );
    }
  }

  getFileName(controlName: string): string | null {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    return files && files.length ? files[0].name : null;
  }

  hasUploadedFile(controlName: string): boolean {
    const files = this.verificationForm.get(['documents', controlName])?.value;
    return files && files.length > 0;
  }

  getFileSize(controlName: string): string {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    if (files && files.length > 0 && files[0].size) {
      const bytes = files[0].size;
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
    return 'Unknown size';
  }

  getFileType(controlName: string): string {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    if (files && files.length > 0) {
      const fileName = files[0].name;
      const extension = fileName.split('.').pop()?.toLowerCase();
      switch (extension) {
        case 'pdf':
          return 'PDF Document';
        case 'doc':
        case 'docx':
          return 'Word Document';
        case 'jpg':
        case 'jpeg':
          return 'JPEG Image';
        case 'png':
          return 'PNG Image';
        default:
          return 'Document';
      }
    }
    return '';
  }

  // New preview functionality
  showPreview(controlName: string) {
    
    const files = this.verificationForm.get(['documents', controlName])        
      ?.value as NzUploadFile[];      
      console.log('showPreview files:', files); 
    if (files && files.length > 0) {
      const file = files[0];
      
      this.currentPreviewFile = file;
      // Create preview URL
      if (file.originFileObj) {
        this.createPreviewUrl(file.originFileObj);
      } else if (file.url) {
        this.previewUrl = file.url + '#toolbar=0&navpanes=0&scrollbar=0';
        this.sanitizedPreviewUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
        
        this.setPreviewType(file.name);
      }

      this.previewVisible = true;
    }
  }

  createPreviewUrl(file: File) {
    
    if (file.type === 'application/pdf') {
      const blobUrl = URL.createObjectURL(file);
      // Add viewer params here
      const finalUrl = blobUrl + '#toolbar=0&navpanes=0&scrollbar=0';

      this.previewUrl = finalUrl;
      this.sanitizedPreviewUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(finalUrl);
      this.setPreviewType(file.name);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.previewUrl = result;
        this.sanitizedPreviewUrl =
          this.sanitizer.bypassSecurityTrustResourceUrl(result);
        this.setPreviewType(file.name);
      };
      reader.readAsDataURL(file);
    }
  }

  setPreviewType(fileName: string) {
    const extension = fileName.split('.').pop()?.toLowerCase();

    // Reset all preview types
    this.isPreviewPDF = false;
    this.isPreviewImage = false;
    this.isPreviewDocument = false;

    switch (extension) {
      case 'pdf':
        this.isPreviewPDF = true;
        break;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        this.isPreviewImage = true;
        break;
      case 'doc':
      case 'docx':
        this.isPreviewDocument = true;
        break;
      default:
        this.isPreviewDocument = true;
    }
  }

  closePreview() {
    this.previewVisible = false;

    // Clean up blob URLs to prevent memory leaks
    if (this.previewUrl && this.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(this.previewUrl);
    }

    this.previewUrl = null;
    this.sanitizedPreviewUrl = null;
    this.currentPreviewFile = null;
    this.isPreviewPDF = false;
    this.isPreviewImage = false;
    this.isPreviewDocument = false;
  }

  downloadFile(controlName: string) {
    const files = this.verificationForm.get(['documents', controlName])
      ?.value as NzUploadFile[];
    if (files && files.length > 0) {
      const file = files[0];

      if (file.originFileObj) {
        // Create download link for newly uploaded file
        const url = window.URL.createObjectURL(file.originFileObj);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        link.click();
        window.URL.revokeObjectURL(url);
      } else if (file.url) {
        // Download from server URL
        window.open(file.url, '_blank');
      }
    }
  }

  triggerFileUpload() {
    // Close preview modal first
    this.closePreview();

    // Clear current file to allow new selection
    this.verificationForm.get(['documents', 'ssm'])?.setValue([]);

    // Small delay to ensure modal is closed before triggering upload
    setTimeout(() => {
      // Trigger the nz-upload file selection
      const uploadElement = document.querySelector(
        'nz-upload input[type="file"]'
      ) as HTMLInputElement;
      if (uploadElement) {
        uploadElement.click();
      }
    }, 100);
  }

  // Handle attachment for existing functionality
  handleAttachment(action: string, controlName: string, title?: string) {
    if (action === 'preview') {
      this.currentFileTitle = title;
      this.showPreview(controlName);
    } else if (action === 'download') {
      this.downloadFile(controlName);
    }
  }

  showSuccessMessage(message: string) {
    // Implement based on your notification system
    console.log(message);
    // Example with NZ Message Service:
    // this.message.success(message);
  }
  onQuerySubmit() {
    if (this.verificationForm.get('confirmation')?.invalid) {
      this.verificationForm.get('confirmation')?.markAllAsTouched();
      return;
    }
    const formValue = this.verificationForm.value;
    const confirmation = formValue.confirmation;

    
    const formData = new FormData();
    formData.append('application_id', this.applicationId);
    formData.append('status', 'query');

    let queryIndex = 0; 
    
    if (confirmation.type === '1') {
      // Just reason + review
      formData.append(`query_reason[${queryIndex}][reason]`, 'data-information');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');
      queryIndex++;
    }

    if (confirmation.type === '2') {
      // Just reason + review
      formData.append(`query_reason[${queryIndex}][reason]`, 'supporting-documents');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');
      queryIndex++;
    }

    if (confirmation.type === '3') {
      // Combined reason + review + sub-arrays
      formData.append(`query_reason[${queryIndex}][reason]`, 'data-information-and-supporting-documents');
      formData.append(`query_reason[${queryIndex}][reviews]`, confirmation.reviews || '');

      confirmation.dataInfo.forEach((info: any, infoIdx: number) => {
        formData.append(`query_reason[${queryIndex}][information][${infoIdx}]`, info.field || '');
      });

      confirmation.documentInfo.forEach((doc: any, docIdx: number) => {
        formData.append(`query_reason[${queryIndex}][document][${docIdx}]`, doc.field || '');
      });

      queryIndex++;
    }  
    console.log('Final queryIndex:', queryIndex);
    let resultType = '11'; // for provider and approver there is same type for query 
    if(this.isRenew)
      resultType = '36' // query
    this.commissioning.updateCommissionStatus(formData).subscribe({
      next: (res) => {
        if(res?.success){
          this.message.success(res?.message || 'Permohonan telah dihantar');
          // this.router.navigate(['/dashboard/commissioning/list'])
          this.router.navigate(['/result/commissioning'], {
            queryParams: { resultType: resultType, commissionId: this.userId },
          });
        }
      },
      error: (err) => {
        this.message.error(
          err?.error?.message ||
            'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
        );
        console.error(err);
      },
    });
  }

  getUserById(){
    this.commissioning.getUserById(this.user_id).subscribe({
      next: (res) => {
        if(res?.success){
          
          
          this.userData = res?.content[0];
          this.company_type = this.userData?.profile?.company_type;
          this.setDocumentValidators(this.company_type)
          this.verificationForm.get('information')?.patchValue({
          user_type_id: this.userData?.type?.id || null,
          companyName: this.userData?.profile?.company_name || '',
          ssmNo: this.userData?.profile?.ssm_no || '',
          picName: this.userData?.profile?.pic_name || '',
          email: this.userData?.email || '',
          phoneNumber: this.userData?.phone_no || '',
          businessEndDate: this.userData?.profile?.business_expiration_date || '',
        });
        }
      },
      error: (err) => {
        this.message.error(
          err?.error?.message ||
            'Gagal menghantar Jaminan Bank. Sila cuba lagi.'
        );
        console.error(err);
      },
    });
  }
}
