import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule, NzImageService } from 'ng-zorro-antd/image';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import {
  ListTableComponent,
  TableHeader,
  TableProperties,
} from '../../../components/list-table/list-table.component';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { UsersApiService } from '../../../services/usersApi/users-api.service';
import { VerificationFormComponent } from '../verification-form/verification-form.component';
import { TermsAndConditionsComponent } from '../terms-and-conditions/terms-and-conditions.component';
import { CommissioningApiService } from '../../../services/commissioningApi/commissioning-api.service';
import { BankGuaranteeComponent } from '../bank-guarantee/bank-guarantee.component';
import { CertificatesComponent } from "../certificates/certificates.component";

@Component({
  selector: 'app-new',
  standalone: true,
  imports: [
    CommonModule,
    NzFormModule,
    NzCheckboxModule,
    ReactiveFormsModule,
    NzButtonModule,
    NzModalModule,
    NzIconModule,
    NzDividerModule,
    NzGridModule,
    NzImageModule,
    VerificationFormComponent,
    BankGuaranteeComponent,
    CertificatesComponent
],
  templateUrl: './new.component.html',
  styleUrl: './new.component.scss',
})
export class NewComponent {
  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private router: Router,    
    private modal: NzModalService,    
    private commissioning: CommissioningApiService,
  ) {
  }


  roleId = localStorage.getItem('user_role') // 1: Admin, 2: Client, 3: Staff
  formData: any = {};
  verificationForm!: FormGroup;
  showSebabModal: boolean = false;
  termsOpen: boolean = true;
  applicationId: any;
  userId: any = localStorage.getItem('user_id') ?? '';
  commissioningData: any;


  filterData = {
    keywords: '',
    sortBy: 'status',
    sortDir: 'asc',
    pageSize: 10,
    pageNumber: 1,
    filters: {
      userId: this.userId
    },
  };
  loadingState = false;
  defaultSort = undefined;
  service = undefined;

  ngOnInit() {
    console.log('ngOnInit NewComponent', this.roleId, this.userId);
    this.applicationId = this.route.snapshot.paramMap.get('userId');
    if(this.applicationId){
      this.getCommissioningData();
    } else{
      this.commissioningData = null;
      this.loadingState = false;
    }
    if (this.roleId == 'agency') {
      if (this.termsOpen) {
        console.log('Open Terms and Conditions Modal');
        this.modal.create({
          nzContent: TermsAndConditionsComponent,
          // nzFooter: null,
          nzOkText: "Saya Faham dan Bersetuju ",
          nzCancelText: "Batalkan",
          nzWidth: 985,
          nzOnCancel: () => {
            this.router.navigate(['/dashboard/commissioning/list']);
          },
          nzOnOk: () => {
            this.termsOpen = false;
          },
        });
      }
    } else {
      this.termsOpen = false
    }
  }

  // getCommissioningData() {
  //   this.loadingState = true;
  //   this.commissioning.getCommissioningStatusDummy().subscribe({
  //     next: (data) => {
  //       console.log('getCommissioningData', data)
  //       this.commissioningData = data;
  //       this.loadingState = false;
  //     },
  //     error: (err) => {
  //       console.error('Error:', err);
  //       this.loadingState = false;
  //     },
  //   });
  // }
  
  getCommissioningData() {
  this.loadingState = true;
   // or however you get it

  this.commissioning.getCommissioningById(this.applicationId).subscribe({
    next: (res) => {
      
      console.log('getCommissioningData', res.data);
      this.commissioningData = res.data; // store whole API data
      this.loadingState = false;
    },
    error: (err) => {
      console.error('Error:', err);
      this.loadingState = false;
    },
  });
}


  closeTerms() {
    this.termsOpen = false;
  }
}
