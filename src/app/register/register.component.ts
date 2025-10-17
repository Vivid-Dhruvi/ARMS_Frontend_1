import { Component, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { Router, RouterModule } from '@angular/router';

import { GovAgencyComponent } from './gov-agency/gov-agency.component';
import { PrivateCompanyComponent } from './private-company/private-company.component';
import { IndividualComponent } from './individual/individual.component';
import { CommissioningAgencyComponent } from './commissioning-agency/commissioning-agency.component';
import { UsersApiService } from '../services/usersApi/users-api.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { RegisterFooterComponent } from "../components/register-footer/register-footer.component";

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NzIconModule,
    NzButtonModule,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
    NzRadioModule,
    FormsModule,
    CommonModule,
    GovAgencyComponent,
    PrivateCompanyComponent,
    IndividualComponent,
    CommissioningAgencyComponent,
    NzBreadCrumbModule,
    RouterModule,
    RegisterFooterComponent
],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  registerImage: string = 'assets/images/pendaftaran-akaun.png';
  radioValue = 'commissioning';
  submitted: boolean = false;
  constructor(private usersService: UsersApiService,private message: NzMessageService,private router: Router) {}  

  handleSubmitted($event: any) {
    
    this.usersService.createUser($event).subscribe({
      next: (res) => {        
        if (res === true || res?.success) {
          // Adjust condition based on your API response
          this.submitted = true
          this.message.success(
            'Pendaftaran berjaya! Sila semak emel untuk aktivasi akaun.'
          );          
          // this.router.navigate(['/login']);
        } else {
          this.message.error('Pendaftaran tidak berjaya. Sila cuba lagi.');
        }                        
      },
      error: (err) => {
        console.error('Submission error:', err);
        let errorMessage = 'Ralat berlaku semasa pendaftaran. Sila cuba lagi.';

        // Handle specific error messages from API
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 409) {
          errorMessage = 'Emel atau nombor IC telah didaftarkan.';
        } else if (err.status === 400) {
          errorMessage = 'Maklumat yang dihantar tidak lengkap atau tidak sah.';
        }

        this.message.error(errorMessage);        
      },
    });
  }
  handleLoginpageRedirect(){
    this.router.navigate(['/login'])
  }
}
