import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthenticationService } from './services/authentication/authentication.service';
import { LandingComponent } from './landing/landing.component';
import { RegisterComponent } from './register/register.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './content/dashboard/dashboard.component';
import { RefundComponent } from './content/credit-adjustment/refund/refund.component';
import { LoginComponent } from './login/login.component';
import { ReceiptManualComponent } from './content/credit-adjustment/receipt-manual/receipt-manual.component';
import { ReceiptOnlineComponent } from './content/credit-adjustment/receipt-online/receipt-online.component';
import { ScriptComponent } from './content/advertisement/material/script/script.component';
import { InvoiceComponent } from './content/advertisement/revenue/invoice/invoice.component';
import { InvoiceBookingComponent } from './content/advertisement/revenue/invoice-booking/invoice-booking.component';
import { NoteCreditDebitComponent } from './content/advertisement/revenue/note-credit-debit/note-credit-debit.component';
import { PenaltyComponent } from './content/advertisement/revenue/penalty/penalty.component';
import { ReminderComponent } from './content/advertisement/revenue/reminder/reminder.component';
import { NewComponent } from './content/commissioning/new/new.component';
import { RenewComponent } from './content/commissioning/renew/renew.component';
import { ListingComponent } from './content/advertisement/package/listing/listing.component';
import { FinancialComponent } from './content/report/financial/financial.component';
import { AuditComponent } from './content/report/audit/audit.component';
import { MaterialsComponent } from './content/advertisement/material/materials/materials.component';
import { UsersComponent } from './content/user-management/users/users.component';
import { AccessComponent } from './content/user-management/access/access.component';
import { inject } from '@angular/core';
import { BillboardComponent } from './content/advertisement/material/script/billboard/billboard.component';
import { TvComponent } from './content/advertisement/material/script/tv/tv.component';
import { RadioComponent } from './content/advertisement/material/script/radio/radio.component';
import { MediaComponent } from './content/advertisement/material/script/media/media.component';
import { DocumentFormComponent } from './content/advertisement/material/script/tv/document-form/document-form.component';
import { TvVerificationFormComponent } from './content/advertisement/material/script/tv/tv-verification-form/tv-verification-form.component';
import { TvApplicationFormComponent } from './content/advertisement/material/script/tv/tv-application-form/tv-application-form.component';
import { RadioApplicationFormComponent } from './content/advertisement/material/script/radio/radio-application-form/radio-application-form.component';
import { RadioDocumentFormComponent } from './content/advertisement/material/script/radio/radio-document-form/radio-document-form.component';
import { RadioVerificationFormComponent } from './content/advertisement/material/script/radio/radio-verification-form/radio-verification-form.component';
import { MediaApplicationFormComponent } from './content/advertisement/material/script/media/media-application-form/media-application-form.component';
import { MediaDocumentFormComponent } from './content/advertisement/material/script/media/media-document-form/media-document-form.component';
import { MediaVerificationFormComponent } from './content/advertisement/material/script/media/media-verification-form/media-verification-form.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { ListComponent } from './content/commissioning/list/list.component';
import { ResultPageComponent } from './content/result-page/result-page.component';
import { CommissioningComponent } from './content/result-page/commissioning/commissioning.component';
import { BankGuaranteeComponent } from './content/commissioning/bank-guarantee/bank-guarantee.component';
import { AdvertisementMaterialComponent } from './content/advertisement/material/result-page/advertisement-material/advertisement-material.component';

import { CreateComponent } from './content/advertisement/package/create/create.component';
import { EditComponent } from './content/advertisement/package/edit/edit.component';
import { ReceiptComponent } from './content/advertisement/package/receipt/receipt.component';
import { CreateComponent as CreateReceiptComponent } from './content/advertisement/package/receipt/create/create.component';
import { ProformaInvoiceComponent } from './content/advertisement/revenue/proforma-invoice/proforma-invoice.component';
import { ProformaInvoiceContractComponent } from './content/advertisement/revenue/proforma-invoice/proforma-invoice-contract/proforma-invoice-contract.component';
import { RequestProformaInvoiceComponent } from './content/advertisement/revenue/proforma-invoice/request-proforma-invoice/request-proforma-invoice.component';
import { ProformaInvoiceBookingInfoComponent } from './content/advertisement/revenue/proforma-invoice/proforma-invoice-booking-info/proforma-invoice-booking-info.component';
import { ProformaNextPageComponent } from './content/advertisement/revenue/proforma-invoice/proforma-next-page/proforma-next-page.component';
import { ProformaResultComponent } from './content/advertisement/revenue/proforma-invoice/proforma-result/proforma-result.component';
import { BorangNotaKreditComponent } from './content/advertisement/revenue/note-credit-debit/borang-nota-kredit/borang-nota-kredit.component';
import { CiptaNotaKreditComponent } from './content/advertisement/revenue/note-credit-debit/cipta-nota-kredit/cipta-nota-kredit.component';
import { InvoiceGenerationComponent } from './content/advertisement/revenue/invoice/invoice-generation/invoice-generation.component';
import { PaymentInformationClientComponent } from './content/advertisement/revenue/reminder/payment-information/payment-information.component';
import {
  ListCancelpackageComponent
} from './content/credit-adjustment/cancel-package/list-cancelpackage/list-cancelpackage.component';
import { ViewPackageComponent } from './content/credit-adjustment/cancel-package/view-package/view-package.component';
import { RefundListComponent } from './content/credit-adjustment/refund/refund-list/refund-list.component';
import { RefundViewComponent } from './content/credit-adjustment/refund/refund-view/refund-view.component';
import {
  PackageCancellationComponent
} from './content/credit-adjustment/cancel-package/package-cancellation/package-cancellation.component';
import { ResitManualComponent } from './content/advertisement/revenue/reminder/resit-manual/resit-manual.component';
import { InvoiceContractComponent } from './content/advertisement/revenue/invoice/invoice-contract/invoice-contract.component';
import { NoteDetailViewComponent } from './content/advertisement/revenue/note-credit-debit/note-detail-view/note-detail-view.component';
import { AdvancePaymentComponent } from './content/advertisement/revenue/reminder/advance-payment/advance-payment.component';
import { EditReceiptComponent } from './content/advertisement/revenue/reminder/edit-receipt/edit-receipt.component';


// Guard: Only allow access if logged in and has allowed role, else redirect
const roleGuard = (allowedRoles: string[]): CanActivateFn => (route, state) => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  if (!authService.hasRole(allowedRoles)) {
    router.navigate(['/dashboard/home']);
    return false;
  }

  return true;
};

// Guard: Only allow access if logged in, else redirect to login
const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};

// Guard: If logged in, redirect to dashboard/home (for landing, login, register)
const redirectIfLoggedIn: CanActivateFn = (route, state) => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    router.navigate(['/dashboard/home']);
    return false;
  }

  return true;
};

export const routes: Routes = [
  {
    path: '',
    canActivate: [redirectIfLoggedIn],
    component: LandingComponent,
    data: { breadcrumb: 'Home' },
  },
  {
    path: 'register',
    canActivate: [redirectIfLoggedIn],
    component: RegisterComponent,
    data: { breadcrumb: 'Register' },
  },
  {
    path: 'login',
    canActivate: [redirectIfLoggedIn],
    component: LoginComponent,
    data: { breadcrumb: 'Login' },
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordComponent,
    data: { breadcrumb: 'Forgot Password' },
  },
  {
    path: 'reset-password',
    component: ResetPasswordComponent,
    data: { breadcrumb: 'Reset Password' },
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    component: LayoutComponent,
    data: { breadcrumb: 'Papan Muka' },
    children: [
      {
        path: 'home',
        component: DashboardComponent,
        data: { breadcrumb: 'Papan Muka' },
      },
      {
        path: 'commissioning',
        data: { breadcrumb: 'Pentauliahan' },
        children: [
          {
            path: 'list',
            component: ListComponent,
            data: { breadcrumb: 'Pentauliahan Baharu ' },
          },
          {
            path: 'list/:userId',
            component: ListComponent,
            data: { breadcrumb: 'Pentauliahan Baharu ' },
          },
          {
            path: 'new',
            component: NewComponent,
            data: { breadcrumb: 'Pentauliahan Baharu ' },
          },
          {
            path: 'new/:userId',
            component: NewComponent,
            data: { breadcrumb: 'Pentauliahan' },
          },
          {
            path: 'renew',
            component: RenewComponent,
            data: { breadcrumb: 'Pentauliahan Pembaharuan' },
          },
          {
            path: 'renew/:userId',
            component: RenewComponent,
            data: { breadcrumb: 'Pentauliahan' },
          },
          {
            path: 'bank_guarantee',
            component: BankGuaranteeComponent,
            data: { breadcrumb: 'Pentauliahan' },
          },
          {
            path: 'bank_guarantee/:commissionId',
            component: BankGuaranteeComponent,
            data: { breadcrumb: 'Pentauliahan' },
          },
        ],
      },
      {
        path: 'advertisement_material',
        data: { breadcrumb: 'Bahan Iklan' },
        children: [
          {
            path: 'script',
            component: ScriptComponent,
            data: { breadcrumb: 'Semakan Skrip' },
          },
          {
            path: 'script/:advertisingId',
            component: ScriptComponent,
            data: { breadcrumb: 'Semakan Skrip' },
          },
          {
            path: 'material',
            component: MaterialsComponent,
            data: { breadcrumb: 'Semakan Bahan Siap' },
          },
          {
            path: 'material/:advertisingId',
            component: MaterialsComponent,
            data: { breadcrumb: 'Semakan Bahan Siap' },
          },
          {
            path: 'billboard',
            component: BillboardComponent,
            data: { breadcrumb: 'Papan Iklan' },
          },
          {
            path: 'billboard/:advertisingId',
            loadComponent: () => import('./content/advertisement/material/script/billboard/billboard.component').then(m => m.BillboardComponent),
            data: { breadcrumb: 'Billboard' },
          },
          {
            path: 'tv',
            data: { breadcrumb: 'TV' },
            children: [
              {
                path: '',
                component: TvComponent,
              },
              {
                path: ':advertisingId',
                component: TvComponent,
              },
              {
                path: 'application-form',
                component: TvApplicationFormComponent,
                data: { breadcrumb: 'Borang Permohonan' },
              },
              {
                path: 'document-form',
                component: DocumentFormComponent,
                data: { breadcrumb: 'Borang Dokumen' },
              },
              {
                path: 'verification-form',
                component: TvVerificationFormComponent,
                data: { breadcrumb: 'Borang Pengesahan' },
              },
            ],
          },
          {
            path: 'radio',
            data: { breadcrumb: 'Radio' },
            children: [
              {
                path: '',
                component: RadioComponent,
              },
              {
                path: ':advertisingId',
                component: RadioComponent,
              },
              {
                path: 'application-form',
                component: RadioApplicationFormComponent,
                data: { breadcrumb: 'Borang Permohonan' },
              },
              {
                path: 'document-form',
                component: RadioDocumentFormComponent,
                data: { breadcrumb: 'Borang Dokumen' },
              },
              {
                path: 'verification-form',
                component: RadioVerificationFormComponent,
                data: { breadcrumb: 'Borang Pengesahan' },
              },
            ],
          },
          {
            path: 'media',
            data: { breadcrumb: 'Media Digital' },
            children: [
              {
                path: '',
                component: MediaComponent,
              },
              {
                path: ':advertisingId',
                component: MediaComponent,
              },
              {
                path: 'application-form',
                component: MediaApplicationFormComponent,
                data: { breadcrumb: 'Borang Permohonan' },
              },
              {
                path: 'document-form',
                component: MediaDocumentFormComponent,
                data: { breadcrumb: 'Borang Dokumen' },
              },
              {
                path: 'verification-form',
                component: MediaVerificationFormComponent,
                data: { breadcrumb: 'Borang Pengesahan' },
              },
            ],
          },



        ],
      },
      {
        path: 'advertisement_package',
        data: { breadcrumb: 'Pakej Iklan' },
        children: [
          {
            path: '',
            redirectTo: 'list',
            pathMatch: 'full',
          },
          {
            path: 'list',
            component: ListingComponent,
            data: { breadcrumb: 'Senarai Pakej' },
          },
          {
            path: 'list/:packageId',
            component: ListingComponent,
            data: { breadcrumb: 'Senarai Pakej' },
          },
          {
            path: 'create',
            component: CreateComponent,
            data: { breadcrumb: 'Cipta Pakej Iklan' },
          },
          {
            path: 'edit/:packageId',
            component: EditComponent,
            data: { breadcrumb: 'Maklumat Pakej Iklan' },
          },
          {
            path: 'receipt',
            data: { breadcrumb: 'Cipta Resit' },
            children: [
              {
                path: 'create',
                component: CreateReceiptComponent,
                data: { breadcrumb: 'Butiran Resit' },
              },
            ],
          },
          {
            path: 'receipt/:packageId',
            component: ReceiptComponent,
            data: { breadcrumb: 'Maklumat Resit' },
          },
        ],
      },
      {
        path: 'advertisement_revenue',
        data: { breadcrumb: 'Hasil Iklan' },
        children: [
          {
            path: 'invoice',
            component: InvoiceComponent,
            data: { breadcrumb: 'Invois' },
          },
          {
            path: 'invoice-booking',
            component: InvoiceBookingComponent,
            data: { breadcrumb: 'Maklumat Tempahan' },
          },
        {
              path: 'note_credit_debit',
              component: NoteCreditDebitComponent,
              data: { breadcrumb: 'Nota Kredit/Debit' },
            },
            // {
            //   path: 'note_credit_debit/:id',
            //   component: NoteCreditDebitComponent,
            //   data: { breadcrumb: 'Maklumat Invois' },
            // },
           {
              path: 'borang-nota-kredit/:id',
              component: BorangNotaKreditComponent,
              data: { breadcrumb: 'Cipta Nota Kredit' }
            },
            {
               path: 'cipta-nota-kredit/:id',
              component: CiptaNotaKreditComponent,
              data:{ breadcrumb:'Maklumat Invois'},
            },
            {
              path: 'note-detail-view',
              component: NoteDetailViewComponent,
              data: { breadcrumb: 'Lihat Nota' },
            },
            {
              path: 'note-edit-form',
              component: NoteCreditDebitComponent,
              data: { breadcrumb: 'Edit Nota' },
            },
            {
              path:'advance-payment',
              component: AdvancePaymentComponent,
              data: { breadcrumb: 'Pembayaran Pendahuluan' },
            },
            {
              path: 'edit-receipt',
              component: EditReceiptComponent,
              data: { breadcrumb: 'Edit Resit' },
            },

          {
            path: 'penalty',
            component: PenaltyComponent,
            data: { breadcrumb: 'Penalti' },
          },
     {
              path: 'reminder',
              component: ReminderComponent,
              data: { breadcrumb: 'Resit & Pembayaran' },
            },

            {
              path:'maklumat-bayaran',
              component: PaymentInformationClientComponent,
              data: { breadcrumb: 'Maklumat Bayaran' },
            },
          {
            path: 'penalty/:id',
            component: PenaltyComponent,
            data: { breadcrumb: 'Maklumat Penalti' },
          },
          {
            path: 'reminder',
            component: ReminderComponent,
            data: { breadcrumb: 'Surat Peringatan' },
          },
          {
            path: 'resitmanual/:id',
            component: ResitManualComponent,
            data: { breadcrumb: 'Resit Manual' },
          },
          {
            path: 'maklumat-bayaran',
            component: PaymentInformationClientComponent,
            data: { breadcrumb: 'Maklumat Bayaran' },
          },
           {
            path: 'proforma',
            component: ProformaInvoiceComponent,
            data: { breadcrumb: 'Senarai Proforma Invois' },
          },
          {
            path: 'proforma/request',
            component: RequestProformaInvoiceComponent,
            data: { breadcrumb: 'Mohon Proforma Invois' },
          },
          {
            path: 'proforma/booking-info',
            component: ProformaInvoiceBookingInfoComponent,
            data: { breadcrumb: 'Senarai Maklumat Tempahan' },
          },
          {
            path: 'proforma/detail/:InvoiceId',
            component: ProformaInvoiceComponent,
            data: { breadcrumb: 'Maklumat Proforma' },
          },
          {
            path: 'proforma/next-page/:id',
            component: ProformaNextPageComponent,
            data: { breadcrumb: 'Maklumat Seterusnya' },
          },
          {
            path: 'proforma/contract/:id',
            component: ProformaInvoiceContractComponent,
            data: { breadcrumb: 'Senarai Maklumat Tempahan / Maklumat Kontrak' },
          },
          {
            path: 'invoice/contract/:id',
            component: InvoiceContractComponent,
            data: { breadcrumb: 'Maklumat Kontrak Invoice' },
          },
          {
            path: 'invoice/next-page/:id',
            component: InvoiceGenerationComponent,
            data: { breadcrumb: 'Pengiraan Invoice' },
            canActivate: [roleGuard(['admin', 'approver', 'provider','rtm'])], // Only admin, approver, and provider can access
          },
          {
            path: 'invoice-generation/:id',
            component: InvoiceGenerationComponent,
            data: { breadcrumb: 'Jana Invois' },
            canActivate: [roleGuard(['admin', 'approver', 'provider','rtm'])], // Only admin, approver, and provider can access
          },
        ],
      },
      {
        path: 'receipt',
        data: { breadcrumb: 'Resit' },
        children: [
          {
            path: 'manual',
            component: ReceiptManualComponent,
            data: { breadcrumb: 'Resit Manual' },
          },
          {
            path: 'online',
            component: ReceiptOnlineComponent,
            data: { breadcrumb: 'Resit Online' },
          },
        ],
      },
      {
        path: 'refund',
        component: RefundComponent,
        data: { breadcrumb: 'Bayaran (Refund)' },
      },
      {
        path: 'report',
        canActivate: [roleGuard(['admin', 'rtm'])], // Only admin and RTM staff can access
        data: { breadcrumb: 'Laporan' },
        children: [
          {
            path: 'financial',
            component: FinancialComponent,
            data: { breadcrumb: 'Laporan Kewangan' },
          },
          {
            path: 'audit',
            component: AuditComponent,
            data: { breadcrumb: 'Log Audit' },
          },
        ],
      },
      {
        path: 'user_management',
        canActivate: [roleGuard(['admin'])], // Only admin can access
        data: { breadcrumb: 'Pengurusan Pengguna' },
        children: [
          {
            path: 'users',
            component: UsersComponent,
            data: { breadcrumb: 'Senarai Pengguna' },
          },
          {
            path: 'users/:userId',
            component: UsersComponent,
            data: { breadcrumb: 'Senarai Pengguna' },
          },
          {
            path: 'access',
            component: AccessComponent,
            data: { breadcrumb: 'Tetapan Access' },
          },
          {
            path: 'access/:userId',
            component: AccessComponent,
            data: { breadcrumb: 'Tetapan Access' },
          },
        ],
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
        data: { breadcrumb: 'Papan Muka' },
      },
      {
        path: 'credit_adjustment',
        data: { breadcrumb: 'Pelarasan Kredit' },
        children: [
          {
            path: 'cancellation',
            component: ListCancelpackageComponent,
            data: { breadcrumb: 'Senarai Pakej Iklan' },
             children :[
              {
                path:'',
                component : ListCancelpackageComponent,
                data :{breadcrumb: 'Senarai Pakej Iklan'}
              },
              {
               path:'package_info/:userId',
                component : ViewPackageComponent,
                data :{breadcrumb: 'Maklumat Resit'}
              }
          ]
          },
          {
            path: 'refund',
            data: { breadcrumb: 'Senarai Resit' },
            children :[
              {
                path:'',
                component : RefundListComponent,
                data :{breadcrumb: 'Senarai Resit'}
              },
              {
               path:'receipt_infromation/:userId',
                component : RefundViewComponent,
                data :{breadcrumb: 'Maklumat Resit'}
              }
          ]
          },
          {
            path: 'new_cancellation',
            component: PackageCancellationComponent,
            data: { breadcrumb: 'Mohon Pembatalan Pakej' },
          },
          {
            path: 'cancellation/:packageId',
            component: PackageCancellationComponent,
            data: { breadcrumb: 'Mohon Pembatalan Pakej' },
          },
        ],
      },
    ],
  },
  {
    path: 'result',
    canActivate: [authGuard],
    component: ResultPageComponent,
    data: { breadcrumb: 'Keputusan' },
    children: [
      {
        path: 'commissioning',
        component: CommissioningComponent,
        data: { breadcrumb: 'Keputusan Pentauliahan' },
      },
      {
        path: 'proforma',
        component: ProformaResultComponent,
        data: { breadcrumb: 'Keputusan Proforma Invois' },
      },
    ]
  },
    {
    path: 'result',
    canActivate: [authGuard],
    component: ResultPageComponent,
    data: { breadcrumb: 'Keputusan' },
    children: [
      {
        path: 'advertisement_material',
        component: AdvertisementMaterialComponent,
        data: { breadcrumb: 'Keputusan Bahan Iklan' },
      },
    ]
  },
  // {
  //   path: 'approver-success',
  //   canActivate: [authGuard],
  //   component: ApproverSuccessComponent,
  //   data: { breadcrumb: 'Keputusan Pelulus' },
  // },

];
