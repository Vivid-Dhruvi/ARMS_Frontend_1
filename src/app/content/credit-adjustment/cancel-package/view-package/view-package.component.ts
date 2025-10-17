import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from "ng-zorro-antd/button";
import { NzRadioGroupComponent } from "ng-zorro-antd/radio";
import { NzTableComponent } from "ng-zorro-antd/table";
@Component({
  selector: 'app-view-package',
  standalone: true,
  imports: [NzButtonModule, CommonModule, NzRadioGroupComponent, FormsModule, NzTableComponent],
  templateUrl: './view-package.component.html',
  styleUrl: './view-package.component.scss'
})
export class ViewPackageComponent {
 receiptData = {
    no: 'REST-2025',
    date: '16 Jul 2025',
    clientNo: 'A2345',
    clientName: 'Media Kreatif Sdn. Bhd',
    totalAmount: 'RM 5,000.00',
    remainingAmount: 'RM 205.00'
  };

  selectedPaymentMethod: string = '';
  receiverName: string = '';
  bankAccountInfo: string = '';
  swornStatementFile: any = null;

  paymentMethods = [
    { value: 'tuntutan', label: 'Tuntutan Deposit' },
    { value: 'kredit', label: 'Kredit ke Hasil' },
    { value: 'bawa', label: 'Bawa ke Bulan Hadapan' }
  ];

  onPaymentMethodChange(value: string): void {
    this.selectedPaymentMethod = value;
  }

  onFileUpload(event: any, type: string): void {
    const file = event.target.files[0];
    if (type === 'receipt') {
      // Handle receipt file upload
      console.log('Receipt file:', file);
    } else if (type === 'statement') {
      this.swornStatementFile = file;
      console.log('Statement file:', file);
    }
  }

  onSubmit(): void {
    const formData = {
      receiptData: this.receiptData,
      paymentMethod: this.selectedPaymentMethod,
      receiverName: this.receiverName,
      bankAccountInfo: this.bankAccountInfo,
      swornStatementFile: this.swornStatementFile
    };
    
    console.log('Form submitted:', formData);
    // Handle form submission logic here
  }
}
