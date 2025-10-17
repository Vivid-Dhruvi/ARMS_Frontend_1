import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { ListTableComponent } from '../../../../../components/list-table/list-table.component';
import { TableHeader } from '../../../../../components/list-table/list-table.component';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { FormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProformaInvoiceService } from '../../../../../services/proforma-invoice/proforma-invoice.service';
@Component({
  selector: 'app-proforma-next-page',
  standalone: true,
  imports: [
    CommonModule, 
    NzButtonModule, 
    NzIconModule, 
    NzDescriptionsModule, 
    NzModalModule, 
    NzCheckboxModule, 
    FormsModule,
    NzInputModule,
    NzCardModule,
    NzDividerModule
  ],
  templateUrl: './proforma-next-page.component.html',
  styleUrls: ['./proforma-next-page.component.scss']
})
export class ProformaNextPageComponent implements OnInit {

  proformatableHeaders: TableHeader[] = [];
  proformaListData: any[] = [];
  proformatabelProperties: any = {};
  loadingState = false;
  performaInvoisId: any = '';
  formData: any = {};
  contractData: any[] = [];
  
  // Calculation properties
  baseAmount: number = 0;
  subtotal: number = 0;
  commissionEnabled: boolean = false;
  commissionRate: number = 15;
  commissionAmount: number = 0;
  
  sstEnabled: boolean = false;
  sstRate6: boolean = false;
  sstRate8: boolean = false;
  sstAmount: number = 0;
  
  roundingAmount: number = 0;
  adjustmentAmount: number = 0;
  amountBeforeRounding: number = 0;
  finalAmount: number = 0;
  
  // Generation state
  isGenerated: boolean = false;
  generatedProformaId: any = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private message: NzMessageService,
    private Proforma: ProformaInvoiceService 
  ) {}

  ngOnInit() {
    this.performaInvoisId = this.route.snapshot.params['id'];
    if (this.performaInvoisId) {
      this.loadProformaData();
    }
  }

  loadProformaData() {
    this.loadingState = true;
    
    // Load proforma details
    this.Proforma.getContractDetails(this.performaInvoisId).subscribe({
      next: (response: any) => {
        console.log('Proforma Details Response:', response);
        this.loadingState = false;
        
        if (response && response.success && response.data) {
          this.formData = {
            agencycode: response.data.agency?.code || 'N/A',
            agencyName: response.data.agency?.name || 'N/A',
            mediatype: response.data.media_type || 'N/A',
            channel: response.data.channel || 'N/A',
            invoiceNo: response.data.invoice_no || 'N/A',
            receiptDate: response.data.receipt_date || 'N/A',
          };
          
          // Check if proforma is already generated
          if (response.data.generated_at) {
            this.isGenerated = true;
            this.generatedProformaId = this.performaInvoisId;
            console.log('✅ Proforma already generated at:', response.data.generated_at);
          } else {
            this.isGenerated = false;
            this.generatedProformaId = null;
            console.log('📝 Proforma not yet generated');
          }
          
          // Load contract data for calculations
          this.loadContractData();
        }
      },
      error: (error) => {
        console.error('Error loading proforma details:', error);
        this.loadingState = false;
        this.message.error('Failed to load proforma details');
      }
    });
  }

  loadContractData() {
    this.Proforma.getContractItems(this.performaInvoisId).subscribe({
      next: (response: any) => {
        console.log('Contract Items Response:', response);
        
        if (response && response.success && response.data) {
          this.contractData = response.data;
          this.calculateBaseAmount();
        }
      },
      error: (error) => {
        console.error('Error loading contract data:', error);
        this.message.error('Failed to load contract data');
      }
    });
  }

  calculateBaseAmount() {
    this.baseAmount = this.contractData.reduce((total, contract) => {
      return total + (contract.amount || 0);
    }, 0);
    
    this.subtotal = this.baseAmount;
    this.calculateAll();
  }

  calculateCommission() {
    if (this.commissionEnabled) {
      this.commissionAmount = (this.baseAmount * this.commissionRate) / 100;
    } else {
      this.commissionAmount = 0;
    }
    this.calculateAll();
  }

  calculateSST() {
    this.sstAmount = 0;
    
    if (this.sstEnabled) {
      // SST is calculated on the amount after commission deduction
      let taxableAmount = this.subtotal - this.commissionAmount;
      
      if (this.sstRate6) {
        this.sstAmount += (taxableAmount * 6) / 100;
      }
      
      if (this.sstRate8) {
        this.sstAmount += (taxableAmount * 8) / 100;
      }
    }
    this.calculateAll();
  }

  calculateAll() {
    // Calculate amount before rounding
    this.amountBeforeRounding = this.subtotal - this.commissionAmount + this.sstAmount + this.adjustmentAmount;
    
    // Calculate rounding
    this.roundingAmount = Math.round(this.amountBeforeRounding) - this.amountBeforeRounding;
    
    // Calculate final amount
    this.finalAmount = this.amountBeforeRounding + this.roundingAmount;
  }

  onCommissionChange() {
    this.calculateCommission();
  }

  onSSTChange() {
    this.calculateSST();
  }

  onAdjustmentChange() {
    this.calculateAll();
  }

  goBack() {
    this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
  }

  goToDashboard() {
    // After generation, show result component
    this.router.navigate(['/result/proforma'], {
      queryParams: {
        type: 'success',
        id: this.performaInvoisId
      }
    });
  }

  onSubmit(type: number) {
    if (type === 0) {
      this.modal.confirm({
        nzTitle: 'Sahkan Kelulusan?',
        nzContent: 'Adakah anda pasti semua maklumat lengkap dan ingin meluluskan permohonan ini?',
        nzOnOk: () => {
          this.generateProforma();
        }
      });
    }
  }

  generateProforma() {
    this.loadingState = true;
    
    // Determine the actual SST rate based on which checkbox is selected
    let actualSstRate = 0;
    if (this.sstEnabled) {
      if (this.sstRate8) {
        actualSstRate = 8;
      } else if (this.sstRate6) {
        actualSstRate = 6;
      } else {
        actualSstRate = 8; // Default to 8% if SST is enabled but no rate selected
      }
    }

    const calculationData = {
      commission_rate: this.commissionRate || 15, // Default to 15% if not set
      sst_rate: actualSstRate, // Use the calculated SST rate
      include_commission: this.commissionEnabled,
      include_sst: this.sstEnabled
    };
    
    console.log('🔍 Commission Rate:', this.commissionRate, 'Final:', calculationData.commission_rate);
    console.log('🔍 SST Rate 8:', this.sstRate8, 'SST Rate 6:', this.sstRate6, 'Final:', calculationData.sst_rate);
    console.log('🔍 Commission Enabled:', this.commissionEnabled, 'SST Enabled:', this.sstEnabled);
    console.log('🔍 Final calculation data:', calculationData);

    this.Proforma.generateProforma(this.performaInvoisId, calculationData).subscribe({
      next: (response: any) => {
        this.loadingState = false;
        if (response && response.success) {
          this.isGenerated = true;
          this.generatedProformaId = this.performaInvoisId;
          
          // Navigate to result page (like other modules)
          this.router.navigate(['/result/proforma'], {
            queryParams: {
              type: 'success',
              id: this.performaInvoisId
            }
          });
        } else {
          this.message.error(response?.message || 'Failed to generate proforma invoice');
        }
      },
      error: (error) => {
        this.loadingState = false;
        console.error('Error generating proforma:', error);
        
        // Handle different result cases - navigate to result page
        if (error.status === 400 && error.error && error.error.message && error.error.message.includes('already generated')) {
          // Case: Already generated
          this.isGenerated = true;
          this.generatedProformaId = this.performaInvoisId;
          
          this.router.navigate(['/result/proforma'], {
            queryParams: {
              type: 'info',
              id: this.performaInvoisId
            }
          });
        } else if (error.status === 422) {
          // Case: Validation error
          this.router.navigate(['/result/proforma'], {
            queryParams: {
              type: 'warning',
              id: this.performaInvoisId
            }
          });
        } else {
          // Case: General error
          this.router.navigate(['/result/proforma'], {
            queryParams: {
              type: 'error',
              id: this.performaInvoisId
            }
          });
        }
        
        console.error('Detailed error:', error);
      }
    });
  }

  showProformaPDF() {
    if (!this.generatedProformaId) {
      this.message.error('Tiada proforma tersedia untuk dipaparkan');
      return;
    }

    this.loadingState = true;
    
    this.Proforma.downloadProforma(this.generatedProformaId).subscribe({
      next: (response: any) => {
        this.loadingState = false;
        
        // Handle PDF display in new window
        if (response instanceof Blob) {
          const url = window.URL.createObjectURL(response);
          // Open PDF in new window/tab
          window.open(url, '_blank');
          this.message.success('Proforma invois dipaparkan dalam tetingkap baharu!');
        } else {
          this.message.error('Format fail tidak sah diterima');
        }
      },
      error: (error) => {
        this.loadingState = false;
        console.error('Error showing proforma PDF:', error);
        
        let errorMessage = 'Gagal memaparkan proforma invois';
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 400) {
          errorMessage = 'Proforma invois belum dijana. Sila jana terlebih dahulu.';
        } else if (error.status === 404) {
          errorMessage = 'Proforma invois tidak dijumpai.';
        } else if (error.status === 500) {
          errorMessage = 'Ralat pelayan semasa menjana PDF. Sila cuba lagi.';
        }
        
        this.message.error(errorMessage);
        console.error('Detailed PDF display error:', error);
      }
    });
  }

  downloadProforma() {
    if (!this.generatedProformaId) {
      this.message.error('Tiada proforma tersedia untuk dimuat turun');
      return;
    }

    this.loadingState = true;
    
    this.Proforma.downloadProforma(this.generatedProformaId).subscribe({
      next: (response: any) => {
        this.loadingState = false;
        
        // Handle PDF download
        if (response instanceof Blob) {
          const url = window.URL.createObjectURL(response);
          const link = document.createElement('a');
          link.href = url;
          link.download = `proforma-invoice-${this.generatedProformaId}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          this.message.success('Proforma invois berjaya dimuat turun!');
        } else {
          this.message.error('Format fail tidak sah diterima');
        }
      },
      error: (error) => {
        this.loadingState = false;
        console.error('Error downloading proforma:', error);
        
        let errorMessage = 'Gagal memuat turun proforma invois';
        if (error.error && error.error.message) {
          errorMessage = error.error.message;
        } else if (error.status === 400) {
          errorMessage = 'Proforma invois belum dijana. Sila jana terlebih dahulu.';
        } else if (error.status === 404) {
          errorMessage = 'Proforma invois tidak dijumpai.';
        } else if (error.status === 500) {
          errorMessage = 'Ralat pelayan semasa menjana PDF. Sila cuba lagi.';
        }
        
        this.message.error(errorMessage);
        console.error('Detailed download error:', error);
      }
    });
  }

  performainvoiceId(id: any, navigate: boolean = true) {
    this.performaInvoisId = id;
    if (id) {
      this.loadProformaData();
    } else {
      this.formData = {
        agencycode: '-',
        agencyName: '-',
        mediatype: '-',
        channel: '-'
      };
    }
    if (navigate) {
      this.router.navigate(['/dashboard/advertisement_revenue/proforma']);
    }
  }
}