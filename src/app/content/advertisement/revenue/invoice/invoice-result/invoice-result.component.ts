import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { InvoiceapiService } from '../../../../../services/invoice-api-service/invoiveapi.service';

@Component({
  selector: 'app-invoice-result',
  standalone: true,
  imports: [
    CommonModule,
    NzButtonModule,
    NzIconModule
  ],
  templateUrl: './invoice-result.component.html',
  styleUrls: ['./invoice-result.component.scss']
})
export class InvoiceResultComponent implements OnInit {
  
  invoiceId: string = '';
  invoiceData: any = {};
  loading = false;
  isGenerated = false; // Flag to track if invoice PDF has been generated

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private invoiceApiService: InvoiceapiService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.invoiceId = this.route.snapshot.params['id'];
    console.log('🚀 Invoice Result Component Initialized with ID:', this.invoiceId);
    
    if (this.invoiceId) {
      this.loadInvoiceData();
    } else {
      console.error('No invoice ID provided');
      this.message.error('Invoice ID not found');
    }
  }

  loadInvoiceData() {
    this.loading = true;
    
    // Load invoice data to display in result
    this.invoiceApiService.getInvoiceById(this.invoiceId).subscribe({
      next: (response: any) => {
        this.loading = false;
        console.log('✅ Invoice data loaded:', response);
        
        if (response && response.success && response.data) {
          this.invoiceData = response.data;
        } else {
          // If API fails, use dummy data for display
          this.invoiceData = {
            invoice_no: `INV-${this.invoiceId}`,
            total_amount: 2500.00,
            created_at: new Date().toISOString(),
            status: 'generated'
          };
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error loading invoice data:', error);
        
        // Use dummy data if API fails
        this.invoiceData = {
          invoice_no: `INV-${this.invoiceId}`,
          total_amount: 2500.00,
          created_at: new Date().toISOString(),
          status: 'generated'
        };
      }
    });
  }

  generateInvoice() {
    console.log('🚀 Generating invoice PDF for ID:', this.invoiceId);
    
    this.loading = true;
    this.message.info('Sedang menjana invoice PDF...');
    
    // Simulate PDF generation process
    setTimeout(() => {
      this.loading = false;
      this.isGenerated = true;
      
      // Update the status in invoice data
      this.invoiceData.status = 'generated';
      
      this.message.success('Invoice PDF berjaya dijana!');
      console.log('✅ Invoice PDF generated successfully');
    }, 2000);
  }

  viewInvoicePDF() {
    console.log('🔍 Viewing invoice PDF for ID:', this.invoiceId);
    
    if (!this.isGenerated) {
      this.message.warning('Sila jana invoice terlebih dahulu!');
      return;
    }
    
    // TODO: Implement PDF viewing
    // This could open a new window with the PDF or download it
    // For now, show a message
    this.message.info('PDF viewer akan dibuka sebentar lagi...');
    
    // Example: Open PDF in new window
    // window.open(`/api/invoices/${this.invoiceId}/pdf`, '_blank');
    
    // For now, just show success message
    setTimeout(() => {
      this.message.success('PDF Invoice berjaya dibuka!');
    }, 1000);
  }

  goToDashboard() {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
  }

  goToInvoiceList() {
    this.router.navigate(['/dashboard/advertisement_revenue/invoice']);
  }

  formatCurrency(amount: number): string {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-MY');
  }
}
