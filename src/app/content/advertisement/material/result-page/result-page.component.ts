import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
// import { HeaderComponent } from '../../layout/header/header.component';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
// import { FooterComponent } from '../../layout/footer/footer.component';
// import { NavComponent } from '../../layout/nav/nav.component';
import { HeaderComponent } from '../../../../layout/header/header.component';
import { FooterComponent } from '../../../../layout/footer/footer.component';

@Component({
  selector: 'app-result-page',
  standalone: true,
  imports: [
      CommonModule,
      RouterModule,
      NzLayoutModule,
      NzFlexModule,
      NzBreadCrumbModule,
      HeaderComponent,
      FooterComponent
  ],
  templateUrl: './result-page.component.html',
  styleUrl: './result-page.component.scss'
})
export class ResultPageComponent {

}
