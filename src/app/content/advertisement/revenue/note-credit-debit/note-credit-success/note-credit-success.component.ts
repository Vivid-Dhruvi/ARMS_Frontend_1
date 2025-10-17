import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NzImageService } from 'ng-zorro-antd/image';

@Component({
  selector: 'app-note-credit-success',
  standalone: true,
  imports: [],
  templateUrl: './note-credit-success.component.html',
  styleUrl: './note-credit-success.component.scss'
})
export class NoteCreditSuccessComponent {
 message: string = '';

  constructor(private router: Router) {}
ngOnInit() {
  this.message = history.state.message || 'Nota Kredit berjaya dihantar!';
}

  goDashboard() {
    this.router.navigate(['/dashboard']);     
  }
}
