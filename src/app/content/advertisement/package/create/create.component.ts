import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, RequiredValidator, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule, NzDescriptionsItemComponent } from 'ng-zorro-antd/descriptions';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzUploadChangeParam, NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map, Observable } from 'rxjs';
import { UsersApiService } from '../../../../services/usersApi/users-api.service';
import { PackageApiService } from '../../../../services/packageApi/package-api.service';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    ReactiveFormsModule,
    FormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzInputModule,
    NzGridModule,
    NzImageModule,
    NzDescriptionsModule,
    // NzDescriptionsItemComponent,
    NzUploadModule,
    NzSelectModule,
    NzResultModule,
    NzCheckboxModule,
  ],
  templateUrl: './create.component.html',
  styleUrl: './create.component.scss'
})
export class CreateComponent implements OnInit{

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private image: NzImageService,
    private message: NzMessageService,
    private http: HttpClient,
    private users: UsersApiService,
    private packages: PackageApiService,
    private router: Router,
  ){}

  @Input() userType: string = this.getUserType();
  
  private getUserType(): string {
    // Check multiple possible localStorage keys
    const userType = localStorage.getItem('user_type') || 
                    localStorage.getItem('userType') || 
                    localStorage.getItem('role') || 
                    localStorage.getItem('user_role') || 'user';
    
    console.log('Current userType from localStorage:', userType);
    return userType.toLowerCase(); // Ensure lowercase for comparison
  }
  @Input() formData: any;
  packageForm!: FormGroup;
  
  mediaTypes: any[] = [];
  clients: any[] = [];
  approvedMaterials: any[] = [];
  fileList: NzUploadFile[] = [];
  enableApprovedMaterials: boolean = false; // Default to false to keep existing flow


  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {
      id: '',
      status: ''
    },
  };

  previewFile = (file: NzUploadFile): Observable<string> => {
    console.log('Your upload file:', file);
    return this.http
      .post<{ thumbnail: string }>(`https://next.json-generator.com/api/json/get/4ytyBoLK8`, {
        body: file
      })
      .pipe(map(res => res.thumbnail));
  };

  loading = false;

  ngOnInit(): void {
    this.packageForm = this.fb.group({
      clientCategory: [null, Validators.required],
      clientId: [null, Validators.required],
      company_name: [{ value: null, disabled: true }],
      user_type_name: [{ value: null, disabled: true }],
      approvedMaterial: [null], // Make it optional for now
      package: [null, Validators.required],
    });
    
    this.loadMediaTypes();
    this.loadClients();
    this.loadApprovedMaterials();

    this.packageForm.get('clientId')?.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged()
    )
    .subscribe(value => {
      console.log("Client ID changed to:", value);
      
      // Clear previous error messages when user starts typing
      if (value && value.length > 0) {
        this.message.remove();
      }
      
      this.getUserDetails(value);
    });
    
    this.packageForm.get('clientCategory')?.valueChanges.subscribe(category => {
      // Clear error messages when category changes
      this.message.remove();
      
      // Reset client details when category changes
      this.packageForm.patchValue({
        clientId: null,
        company_name: null,
        user_type_name: null
      });
    });
  }

  getUserDetails(id: any): void {
    if (!id) {
      this.packageForm.patchValue({
        company_name: '',
        user_type_name: ''
      });
      return;
    }

    // Clear previous error messages
    this.message.remove();

    // Get user details and classification automatically
    this.packages.getClient(id).subscribe({
        next: (res) => {
          console.log('User details response:', res);
          console.log('Form before patch:', this.packageForm.value);
          
          // Check if response has data (packages/client/{id} returns data directly, not in content array)
          if (res && res.success && res.data) {
            const user = res.data;
            console.log('User data to patch:', user);
            
            // Auto-determine client classification based on business rules
            this.determineClientClassification(id, user);
            
            this.packageForm.patchValue({
              company_name: user.name || '',
              user_type_name: user.type || ''
            });
            
            console.log('Form after patch:', this.packageForm.value);
            console.log('User details loaded successfully:', user);
          } else {
            // No user found
          this.packageForm.patchValue({
              company_name: '',
              user_type_name: ''
          });
            this.message.warning('Pengguna tidak dijumpai dengan ID tersebut.');
          }
        },
        error: (err) => {
          console.error('Error fetching user details:', err);
        
        // Clear form fields on error
          this.packageForm.patchValue({
            company_name: '',
            user_type_name: ''
          });
        
        if (err.status === 404) {
          this.message.error('Pengguna tidak dijumpai dengan ID tersebut.');
        } else if (err.status === 403) {
          this.message.error('Tidak dibenarkan mengakses maklumat pengguna ini.');
        } else {
          this.message.error('Gagal mendapatkan maklumat pengguna. Sila semak ID pengguna.');
        }
        }
      });
  }

  /**
   * Automatically determine client classification based on business rules
   * - Existing: Has accreditation in current year AND has previous packages in current year
   * - New: Has accreditation in current year BUT has NO previous packages in current year
   */
  determineClientClassification(clientId: string, userData: any): void {
    this.packages.getClientClassification(clientId).subscribe({
      next: (res) => {
        if (res && res.success && res.data) {
          const classification = res.data;
          console.log('Client classification:', classification);
          
          // Auto-set client category based on classification
          let clientCategory = '';
          let statusFilter = '';
          
          switch (classification.classification) {
            case 'existing':
              clientCategory = '2'; // Existing Client
              statusFilter = 'inactive';
              this.message.success(`Klien diklasifikasikan sebagai "Sedia Ada" - ${classification.classification_reason}`);
              break;
            case 'new':
              clientCategory = '1'; // New Client
              statusFilter = 'active';
              this.message.success(`Klien diklasifikasikan sebagai "Baru" - ${classification.classification_reason}`);
              break;
            case 'unaccredited':
              this.message.warning(`Klien tidak mempunyai akreditasi tahun semasa. ${classification.classification_reason}`);
              break;
            default:
              this.message.warning('Tidak dapat menentukan klasifikasi klien secara automatik.');
          }
          
          // Update form with determined classification
          if (clientCategory) {
            this.packageForm.patchValue({
              clientCategory: clientCategory
            });
            this.filterData.filters.status = statusFilter;
          }
          
          // Display classification details
          console.log('Classification Details:', {
            type: classification.classification,
            reason: classification.classification_reason,
            currentYear: classification.current_year,
            accreditationCount: classification.accreditation_count_this_year,
            packageCount: classification.package_count_this_year
          });
        }
      },
      error: (err) => {
        console.error('Error getting client classification:', err);
        this.message.warning('Tidak dapat menentukan klasifikasi klien secara automatik. Sila pilih secara manual.');
      }
    });
  }

  loadMediaTypes(): void {
    // Mock data - replace with actual API call
    this.mediaTypes = [
      { id: 1, name: 'Radio' },
      { id: 2, name: 'TV' },
      { id: 3, name: 'Media Digital' },
      { id: 4, name: 'Billboard' }
    ];
  }

  loadClients(): void {
    // Mock data - replace with actual API call
    this.clients = [
      { id: 1, name: 'Client A' },
      { id: 2, name: 'Client B' },
      { id: 6, name: 'Test Client', company_name: 'Test Company Sdn Bhd', user_type_name: 'Agensi Bertauliah' }
    ];
  }

  loadApprovedMaterials(): void {
    // Real API call to get approved materials from database
    this.packages.getApprovedMaterials().subscribe({
      next: (res) => {
        console.log('Approved materials from database:', res);
        this.approvedMaterials = res.data || res.content || [];
      },
      error: (err) => {
        console.error('Error loading approved materials from database:', err);
        this.approvedMaterials = [];
        this.message.error('Gagal memuatkan bahan iklan yang diluluskan. Sila cuba lagi.');
      }
    });
  }


  onSearchClient(value: string): void {
    // Implement client search logic
    console.log('Searching for client:', value);
  }

  beforeUpload = (file: NzUploadFile): boolean => {
    this.fileList = [file];
    this.packageForm.patchValue({ package: file });
    return false; // Prevent auto upload
  };

  handleRemove = (file: NzUploadFile): boolean => {
    this.fileList = [];
    this.packageForm.patchValue({ package: null });
    return true;
  };

  getClientIdLabel(): string {
    const category = this.packageForm.get('clientCategory')?.value;
    return category === '1' ? 'No.ID Klien' : 'No.Kod Klien';
  }

  getClientIdPlaceholder(): string {
    const category = this.packageForm.get('clientCategory')?.value;
    return category === '1' 
      ? 'Sila masukkan No. ID Klien' 
      : 'Sila masukkan No. Kod Klien';
  }

  onApprovedMaterialsToggle(): void {
    if (!this.enableApprovedMaterials) {
      // Clear the approved material selection when disabled
      this.packageForm.patchValue({ approvedMaterial: null });
      // Reset client fields to editable
      this.packageForm.get('clientId')?.enable();
      this.packageForm.get('company_name')?.enable();
      this.packageForm.get('user_type_name')?.enable();
    }
    console.log('Approved materials feature:', this.enableApprovedMaterials ? 'enabled' : 'disabled');
  }

  onApprovedMaterialChange(materialId: any): void {
    if (materialId && this.enableApprovedMaterials) {
      const selectedMaterial = this.approvedMaterials.find(m => m.id == materialId);
      if (selectedMaterial) {
        // Auto-populate client information from approved material
        this.packageForm.patchValue({
          clientCategory: '2', // Set to "Existing" since it's from approved materials
          clientId: selectedMaterial.client_id || selectedMaterial.client_name,
          company_name: selectedMaterial.client_name,
          user_type_name: selectedMaterial.client_type || 'Existing Client'
        });

        // Make client fields read-only since they come from approved material
        this.packageForm.get('clientId')?.disable();
        this.packageForm.get('company_name')?.disable();
        this.packageForm.get('user_type_name')?.disable();

        console.log('Auto-populated client info from approved material:', selectedMaterial);
      }
    } else {
      // Re-enable client fields if no material selected
      this.packageForm.get('clientId')?.enable();
      this.packageForm.get('company_name')?.enable();
      this.packageForm.get('user_type_name')?.enable();
    }
  }

  onSubmit(): void {
    console.log('Form valid:', this.packageForm.valid);
    console.log('Form errors:', this.packageForm.errors);
    console.log('File list length:', this.fileList.length);
    console.log('Form value:', this.packageForm.value);
    
    if (this.packageForm.valid && this.fileList.length > 0) {
      this.loading = true;
      
      const formData = {
        client_id: this.packageForm.get('clientId')?.value,
        document: this.fileList[0],
        total_amount: 0, // Default amount, can be updated later
        remark: `Client Category: ${this.packageForm.get('clientCategory')?.value === '1' ? 'New' : 'Existing'}`
      };

      console.log('=== NEW FORMAT - Form Submitted ===');
      console.log('client_id:', formData.client_id);
      console.log('document:', formData.document);
      console.log('total_amount:', formData.total_amount);
      console.log('remark:', formData.remark);
      console.log('Full formData object:', formData);
      
      // Real API call to create package in database
      this.packages.createPackage(formData).subscribe({
        next: (response: any) => {
          this.loading = false;
          console.log('Package created successfully:', response);
          
          // Show success message like other components in project
          this.message.success('Pakej Iklan berjaya dicipta!');
          this.resetForm();
          this.router.navigate(['/dashboard/advertisement_package/list']);
        },
        error: (error: any) => {
          this.loading = false;
          console.error('=== PACKAGE CREATION ERROR ===');
          console.error('Error status:', error.status);
          console.error('Error statusText:', error.statusText);
          console.error('Error message:', error.message);
          console.error('Error details:', error.error);
          console.error('Full error object:', error);
          
          // Show specific error message based on status
          if (error.status === 401) {
            this.message.error('Tidak dibenarkan. Sila log masuk semula.');
          } else if (error.status === 403) {
            this.message.error('Akses ditolak. Pastikan anda mempunyai kebenaran yang mencukupi.');
          } else if (error.status === 422) {
            this.message.error('Data tidak sah. Sila semak maklumat yang dimasukkan.');
          } else if (error.status === 413) {
            this.message.error('Fail terlalu besar. Sila pilih fail yang lebih kecil (maksimum 50MB).');
          } else if (error.status === 500) {
            this.message.error('Ralat pelayan. Sila cuba lagi kemudian.');
          } else {
            this.message.error('Gagal mencipta pakej iklan. Sila cuba lagi.');
          }
        }
      });
      
    } else {
      console.log('Form is invalid:', this.packageForm);
      if (this.fileList.length === 0) {
        this.message.error('Sila muat naik dokumen pakej iklan.');
      } else {
      this.message.error('Sila lengkapkan semua medan yang diperlukan.');
      }
      
      Object.values(this.packageForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  /**
   * Reset form to initial state
   */
  resetForm(): void {
    this.packageForm.reset();
    this.fileList = [];
    this.enableApprovedMaterials = false;
  }
}
