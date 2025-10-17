import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { PackageApiService } from '../../../../services/packageApi/package-api.service';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    ReactiveFormsModule,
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
    NzTableModule,
    NzInputNumberModule
  ],
  templateUrl: './receipt.component.html',
  styleUrl: './receipt.component.scss'
})
export class ReceiptComponent implements OnInit{

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    private image: NzImageService,
    private message: NzMessageService,
    private http: HttpClient,
    private router: Router,
    private packages: PackageApiService
  ){}

  roleId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff

  packageData: any;
  receiptStatus: any; // draft, submitted, approved, rejected

  packageForm!: FormGroup;

  ngOnInit(): void {
    this.packageForm = this.fb.group({
      id: [null],
      remark: [null],
    });
    console.log('packageForm', this.packageForm)
    // Load initial data
    const packageId = 1;
    this.getPackagesData(packageId);
  }

  getPackagesData(id: number): void {
    this.packages.getPackageData(id).subscribe((res: any) => {
      console.log('getPackagesData', res)
      this.packageData = res;
      this.packageForm.patchValue({
        id: this.packageData.id,
        remark: this.packageData.remark,
      });
      this.receiptStatus = this.packageData.receiptStatus || 'draft';
    })
  }

  onSubmit(type: any): void {
    console.log('onSubmit', type)
    this.receiptStatus = type
  }
}
