import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-approver-success',
  standalone: true,
  imports: [CommonModule, RouterModule, NzButtonModule],
  templateUrl: './approver-success.component.html',
  styleUrls: ['./approver-success.component.scss']
})
export class ApproverSuccessComponent implements OnInit {
  successData: any = {
    heading: '',
    text: '',
    buttonText: '',
    noteType: '',
    action: '',
    noteId: ''
  };

  constructor(private router: Router) { }

  ngOnInit(): void {
    // Get success data from session storage
    const storedData = sessionStorage.getItem('approverSuccessData');
    if (storedData) {
      this.successData = JSON.parse(storedData);
      // Clear session storage after retrieving
      sessionStorage.removeItem('approverSuccessData');
    } else {
      // Fallback if no data found
      this.successData = {
        heading: 'Nota telah diproses!',
        text: 'Tindakan telah berjaya dilaksanakan.',
        buttonText: 'Papan Pemuka',
        noteType: 'credit',
        action: 'approve',
        noteId: ''
      };
    }
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  goBackToNotes() {
    this.router.navigate(['/dashboard/advertisement_revenue/note_credit_debit']);
  }
}
