import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { PackageApiService } from '../../../../../services/packageApi/package-api.service';
import { Observable, map } from 'rxjs';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';

@Component({
  selector: 'app-create',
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
    NzDescriptionsModule,
    NzUploadModule,
    NzSelectModule,
    NzInputNumberModule,
    NzRadioModule,
    NzDatePickerModule
  ],
  templateUrl: './create.component.html',
  styleUrl: './create.component.scss'
})
export class CreateComponent  implements OnInit{

  constructor(
    private fb: FormBuilder,
    private modal: NzModalService,
    // private image: NzImageService,
    private message: NzMessageService,
    private http: HttpClient,
    private router: Router,
    private packages: PackageApiService
  ){}

  roleId: any = localStorage.getItem('user_role'); // 1: Admin, 2: Client, 3: Staff

  receiptData: any;
  receiptStatus: any; // draft, submitted, approved, rejected
  method: any;

  receiptForm!: FormGroup;

  ngOnInit(): void {
    this.receiptForm = this.fb.group({
      receiptMethod: [{value: '', validators: [Validators.required]}],
      referenceNo: [null],
      receiptNo: [null],
      clientName: [null],
      receiptType: [null],
      receiptDate: [null],
      description: [null],
      remark: [null],
      transactionDetail: [null],
      incompleteDocument: [null],
      existingReceiptNo: [null],
    });

    this.receiptForm.get('receiptMethod')?.valueChanges.subscribe(value => {
      this.method = value;
    });

    this.getReceiptData();
  }

  getReceiptData(): void {
    console.log('getReceiptData called');
  }

  submit(): void {
    console.log('submit called');
  }


  previewFile = (file: NzUploadFile): Observable<string> => {
    console.log('Your upload file:', file);
    return this.http
      .post<{ thumbnail: string }>(`https://next.json-generator.com/api/json/get/4ytyBoLK8`, {
        body: file
      })
      .pipe(map(res => res.thumbnail));
  };
}
