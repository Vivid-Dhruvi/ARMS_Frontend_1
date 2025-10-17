import 'zone.js'; // Required for Angular's change detection

import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// NG-ZORRO i18n setup
import { NZ_I18N, en_US } from 'ng-zorro-antd/i18n';
import { DatePipe, registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';

registerLocaleData(en);

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])), // ⬅️ Use functional interceptor
    provideRouter(routes),
    importProvidersFrom(BrowserAnimationsModule),
    DatePipe,
    { provide: NZ_I18N, useValue: en_US }
  ]
}).catch(err => console.error(err));
