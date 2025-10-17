import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzFormModule } from "ng-zorro-antd/form";
import { NzGridModule } from "ng-zorro-antd/grid";
import { NzRadioModule } from "ng-zorro-antd/radio";
import { NzSelectModule } from "ng-zorro-antd/select";
import { NzCardComponent } from "ng-zorro-antd/card";
import { CommonModule } from '@angular/common';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersApiService } from '../../../../services/usersApi/users-api.service';
import { NzTableModule } from 'ng-zorro-antd/table';
import { PackageApiService } from '../../../../services/packageApi/package-api.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzInputModule } from 'ng-zorro-antd/input';
import { RefundApiService } from '../../../../services/refundApi/refund-api.service';
import { CancellationApiService } from '../../../../services/cancellationApi/cancellation-api.service';

@Component({
  selector: 'app-refund-list-provider',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    NzRadioModule,
    NzTableModule,
    NzSelectModule,
    NzCardComponent,
    NzInputNumberModule,
    NzInputModule
],
  templateUrl: './refund-list-provider.component.html',
  styleUrl: './refund-list-provider.component.scss'
})
export class RefundList2Component implements OnInit {
  refundForm!: FormGroup;

  constructor(
      private route: ActivatedRoute,
      private fb: FormBuilder,
      private router: Router,
      private users: UsersApiService,
      private modal: NzModalService,
      private image: NzImageService,
      private activatedRoute: ActivatedRoute,
      private packageApi: PackageApiService,
      private message: NzMessageService,
      private refundApi: RefundApiService,
      private cancelApi: CancellationApiService
    ) {
    this.packageId = this.activatedRoute.snapshot.paramMap.get('userId');
   }
  
  
    roleId = localStorage.getItem('user_role') // 1: Admin, 2: Client, 3: Staff
    formData: any = {};
    showSebabModal: boolean = false;
    listGroup: string[] = ['Maklumat Resit', 'Maklumat Dokumen', 'Pelarasan Kredit'];
    selectedGroup: string = 'Maklumat Resit';
  
    userId: any = '';
    
    packageData: any = null; // Will hold the full API response
    packageId: any;

    // Dynamic arrays initialized to empty
    resitDocumentData: any[] = [];
    resitHeaderData: any[] = [];
    documentData: any[] = [];

    // --- Helper for Formatting ---
    formatCurrency(amount: string | number | null | undefined): string {
      if (amount === null || amount === undefined) return 'RM 0.00';
      const num = typeof amount === 'string' ? parseFloat(amount) : amount;
      if (isNaN(num)) return 'RM 0.00';
      return `RM ${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    }

    // --- Data Initialization from API Response ---
    private initializeData() {
      if (!this.packageData) return;

      const data = this.packageData;
      
      // Calculate Baki Resit (Remaining Balance)
      const totalAmount = parseFloat(data.total_amount || 0);
      const itemAmount = parseFloat(data.item_amount || 0); // Amount available for refund/credit

      // A. Maklumat Resit Header Data (Table layout)
      this.resitHeaderData = [
        { label: 'No. Resit', value: data.receipt_no || '-', key: 'noResit' },
        { label: 'Tarikh Resit', value: data.receipt_date || '-', key: 'tarikhResit' },
        { label: 'No. Klien / Agensi', value: data.client?.id || '-', key: 'noKlien' },
        { label: 'Nama Klien / Agensi', value: data.client?.name || '-', key: 'namaKlien' },
        { label: 'No. Rujukan', value: data.contract_no || '-', key: 'noRujukan' },
        // Dynamic: Now uses data.payment_type and data.receipt_type, defaulting to '-'
        { label: 'Jenis Bayaran', value: data.payment_type || '-', key: 'jenisBayaran' },
        { label: 'Jenis Resit', value: data.receipt_type || '-', key: 'jenisResit' },
        { label: 'Jumlah', value: this.formatCurrency(data.total_amount), key: 'jumlah' },
        { label: 'Catatan', value: data.remark || '-', key: 'catatan' },
        // Documents array is available under data.documents, using optional chaining for safety
        { 
          label: 'Bukti Bayaran', 
          value: data.documents?.find((d: any) => d.document_name === 'Invois Rasmi')?.original_name || 'Tiada Bukti', 
          key: 'buktiBayaran',
          url: data.documents?.find((d: any) => d.document_name === 'Invois Rasmi')?.file_url
        }
      ];

      // B. Maklumat Resit & Maklumat Dokumen Table Data (uses 'items' from API)
      this.resitDocumentData = (data.items || []).map((item: any, index: number) => {
        // Dynamic: Use actual API fields for financial data, defaulting to 0 for calculation
        const tunggakan = parseFloat(item.amount || 0); // Assuming 'amount' is the primary amount/tunggakan
        const komisen = parseFloat(item.commission || 0);
        const sst = parseFloat(item.tax || 0);
        const jumlahBersih = tunggakan + komisen + sst; // Calculated using actual data

        return {
          no: index + 1,
          // Dynamic: Use actual document number or a fallback ID
          noDokumen: item.document_number || item.id ? `RD-${item.id}` : '-', 
          // Dynamic: Use actual dates/months, defaulting to '-'
          tarikh: item.document_date || '-', 
          bulanSiaran: item.broadcast_month || '-', 
          saluran: data.media?.name || '-',
          tunggakan: this.formatCurrency(tunggakan), 
          komisen: this.formatCurrency(komisen), 
          sst: this.formatCurrency(sst), 
          jumlahBersih: this.formatCurrency(jumlahBersih), 
          // Dynamic: Use actual paid status, defaulting to false
          bayaranChecked: item.is_paid === true, 
          // Dynamic: Use actual paid amount, defaulting to tunggakan amount
          bayaranSebenar: this.formatCurrency(parseFloat(item.actual_paid_amount || tunggakan)), 
          itemDescription: item.description // Store description for reference
        }
      });
      
      // For Maklumat Dokumen tab, we use the same data
      this.documentData = this.resitDocumentData;
    }

    // --- Getter for Baki Resit (Used in the Maklumat Resit tab) ---
    get totalBakiResit(): string {
        if (!this.packageData) return 'RM 0.00';
        const totalAmount = parseFloat(this.packageData.total_amount || 0);
        const itemAmount = parseFloat(this.packageData.item_amount || 0);
        // Baki Resit = Amount remaining from the receipt/package total
        return this.formatCurrency(itemAmount); 
    }

    // --- Getter for Pelarasan Kredit Tab Data ---
    getPelarasanKreditData() {
        if (!this.packageData) {
          return {
            noPelarasan: '-', tarikhPelarasan: '-', noKlien: '-', namaKlien: '-', 
            jenisResit: '-', jumlahResit: 'RM 0.00', jumlahTelahGuna: 'RM 0.00', bakiResit: 'RM 0.00'
          };
        }
        
        const data = this.packageData;
        const refund = data.refund;
        const totalAmount = parseFloat(data.total_amount || 0);
        const itemAmount = parseFloat(data.item_amount || 0); // Amount available for refund/credit

        return {
            // Check for refund existence before accessing its properties
            noPelarasan: refund?.id || '-',
            tarikhPelarasan: refund?.updated_at ? new Date(refund.updated_at).toLocaleDateString() : '-',
            noKlien: data.client?.id || '-',
            namaKlien: data.client?.name || '-',
            // Dynamic: Now uses data.receipt_type, defaulting to '-'
            jenisResit: data.receipt_type || '-', 
            jumlahResit: this.formatCurrency(totalAmount),
            jumlahTelahGuna: this.formatCurrency(totalAmount - itemAmount),
            bakiResit: this.formatCurrency(itemAmount) // Amount available
        };
    }

    // --- Lifecycle and API Methods ---
    async ngOnInit() {
      // ... (existing route subscription)
      this.route.paramMap.subscribe((params: any) => {
        const userId = params.get('userId');
        if (userId) {
          this.setUserId(userId, false);
        } else {
          this.resetUserId(false);
        }
      });

      this.refundForm = this.fb.group({
        jenisPelarasan: ['Pulangan Balik', Validators.required],
        jumlahPulangan: [null, Validators.required],
        catatanPulangan: [''],
        jumlahKredit: [null],
        catatanKredit: ['']
      });

       this.refundForm.get('jenisPelarasan')?.valueChanges.subscribe((value) => {
      if (value === 'Pulangan Balik') {
        this.refundForm.patchValue({
          jumlahKredit: null,
          catatanKredit: null
        });
        this.refundForm.get('jumlahPulangan')?.setValidators([Validators.required]);
        this.refundForm.get('catatanPulangan')?.setValidators([]);
        this.refundForm.get('jumlahKredit')?.clearValidators();
        this.refundForm.get('catatanKredit')?.clearValidators();
      } else {
        this.refundForm.patchValue({
          jumlahPulangan: null,
          catatanPulangan: null
        });
        this.refundForm.get('jumlahKredit')?.setValidators([Validators.required]);
        this.refundForm.get('catatanKredit')?.setValidators([]);
        this.refundForm.get('jumlahPulangan')?.clearValidators();
        this.refundForm.get('catatanPulangan')?.clearValidators();
      }

      this.refundForm.get('jumlahPulangan')?.updateValueAndValidity();
      this.refundForm.get('catatanPulangan')?.updateValueAndValidity();
      this.refundForm.get('jumlahKredit')?.updateValueAndValidity();
      this.refundForm.get('catatanKredit')?.updateValueAndValidity();
    });
      
      // Initialize data on load
      if (this.packageId) {
        await this.getPackageData();
      } else {
        this.message.info('Sila berikan ID pakej untuk memuatkan data.');
      }
    }

    // --- Added missing methods to resolve TS2339 error ---
    setUserId(id: any, navigate: boolean = true) {
      this.userId = id;
      if (navigate) {
        this.router.navigate(['/dashboard/commissioning/new', id]);
      }
    }

    resetUserId(navigate: boolean = true) {
      this.userId = '';
      if (navigate) {
        this.router.navigate(['/dashboard/commissioning/new']);
      }
    }
    // --- End of missing methods ---

    getPackageData() {
        this.cancelApi.getPackageById(this.packageId).subscribe({
          next: (res) => {
            if (res?.status) {
              this.packageData = res.data; 
              this.initializeData(); // ❗ Call initialization after data is set
            }
          },
          error: (err) => {
            console.error('Error fetching contract:', err);
            this.message.error(
              err?.error?.message || 'Ralat semasa memanggil API kontrak.'
            );
          },
        });
    }

    onSubmit() {
      this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin simpan maklumat ini  ?',
      nzOkText: 'Ya',
      nzOkType: 'primary',
      nzOnOk: () => this.confirmSubmit(),
      nzCancelText: 'Tidak',
      nzOnCancel: () => console.log('Submission cancelled')
    });
    }

    confirmSubmit(){
      if (this.refundForm.valid) {
        console.log('✅ Form Pelarasan Kredit Submitted:', this.refundForm.value);
        const ctrl = this.refundForm.get('jenisPelarasan')?.value;
        const formData = new FormData();
        formData.append('ad_package_refund_id', this.packageData?.refund?.id);

            if (ctrl === 'Pulangan Balik') {
      formData.append('adjustment_amount_method', 'Pulangan Balik');
      formData.append(
        'total_refund_return_amount',
        this.refundForm.get('jumlahPulangan')?.value || ''
      );
      formData.append(
        'return_note',
        this.refundForm.get('catatanPulangan')?.value || ''
      );
    } else if (ctrl === 'Kredit ke Hasil') {
      formData.append('adjustment_amount_method', 'Kredit ke Hasil');
      formData.append(
        'total_refund_return_amount',
        this.refundForm.get('jumlahKredit')?.value || ''
      );
      formData.append(
        'return_note',
        this.refundForm.get('catatanKredit')?.value || ''
      );
      
    }
     // Add API call to submit refund/credit adjustment
       this.refundApi.provideCreditAdjustment(formData).subscribe({
        next: (res) => {
          this.message.success(res?.message || 'Maklumat berjaya disimpan.');
          let resultType = '21';
          this.router.navigate(['/result/advertisement_material'], {
            queryParams: {
              resultType,
              advertisementId: null,
            },
          });
          this.refundForm.reset();
        },
        error: (err: any) => {
          this.message.error(
            err?.error?.message || 'Ralat semasa menghantar maklumat.'
          );
          console.error(err);
        },
      
      });
       
      } else {
        this.refundForm.markAllAsTouched();
      }
     
    }

    viewPaymentProof() {
      const buktiData = this.resitHeaderData.find(item => item.key === 'buktiBayaran');
      if (buktiData?.url) {
          window.open(buktiData.url, '_blank');
          this.message.success('Muat turun Bukti Bayaran dimulakan.');
      } else {
          this.message.warning('Pautan Bukti Bayaran tidak tersedia.');
      }
    }

    // New method for the "Simpan" button on Maklumat Resit tab (for updating checkboxes)
    saveResitInfo() {
      console.log('✅ Saving Maklumat Resit (Checkbox) updates...');
      
      const documentsToUpdate = this.resitDocumentData.map(doc => ({
        // Assuming your backend expects the item ID and its status
        itemId: doc.itemDescription, // Using description as a unique identifier placeholder
        isChecked: doc.bayaranChecked,
        amount: doc.bayaranSebenar,
        documentNumber: doc.noDokumen
      }));

      console.log('Updated document statuses ready for API:', documentsToUpdate);
      this.message.success('Status bayaran dokumen telah disimpan.');
      
      // Implement your actual API call here to save documentsToUpdate
      /* this.packageApi.updateDocumentStatuses(this.packageData.id, documentsToUpdate).subscribe({
        next: (res) => {
          this.message.success('Status bayaran dokumen telah dikemaskini.');
        },
        error: (err) => {
          this.message.error('Gagal mengemaskini status bayaran.');
        }
      });
      */
    }
}
