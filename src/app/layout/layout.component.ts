import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzFlexModule } from 'ng-zorro-antd/flex';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { HeaderComponent } from './header/header.component';
import { NavComponent } from './nav/nav.component';
import { FooterComponent } from './footer/footer.component';
import { BreadcrumbService, Breadcrumb } from '../services/breadcrumb/breadcrumb.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzLayoutModule,
    NzFlexModule,
    NzBreadCrumbModule,
    HeaderComponent,
    NavComponent,
    FooterComponent
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {
  breadcrumbs: Breadcrumb[] = [];
  parentModule: string = ''
  currentPath: string = '';

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private breadcrumbService: BreadcrumbService
  ) {}

  ngOnInit(): void {
    this.breadcrumbs = this.breadcrumbService.getBreadcrumbs(this.activatedRoute.snapshot);
    this.parentModule = this.breadcrumbs[1]?.label || '';
    this.currentPath = this.router.url;

    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      this.breadcrumbs = this.breadcrumbService.getBreadcrumbs(this.activatedRoute.snapshot);
      this.parentModule = this.breadcrumbs[1]?.label || '';
      this.currentPath = this.router.url;
    });
  }
}
