import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzSpinModule } from 'ng-zorro-antd/spin';

@Component({
  selector: 'app-note-detail-view',
  standalone: true,
  imports: [CommonModule, RouterModule, NzButtonModule, NzDescriptionsModule, NzSpinModule],
  templateUrl: './note-detail-view.component.html',
  styleUrls: ['./note-detail-view.component.scss']
})
export class NoteDetailViewComponent implements OnInit {
  formData: any = {};
  FormData: any = {};
  currentNoteType: 'credit' | 'debit' = 'credit';
  currentNoteId = '';
  userId = '';
  roleId = '';
  loadingState = false;

  constructor(
    private router: Router,
    private modal: NzModalService
  ) { }

  ngOnInit(): void {
    console.log('🔍 NoteDetailViewComponent initialized');
    
    // Get detail data from session storage
    const storedData = sessionStorage.getItem('noteDetailData');
    console.log('🔍 Stored data from session:', storedData);
    
    if (storedData) {
      const detailData = JSON.parse(storedData);
      console.log('🔍 Parsed detail data:', detailData);
      
      this.userId = detailData.noteId;
      this.currentNoteId = detailData.currentNoteId;
      this.currentNoteType = detailData.noteType;
      this.roleId = detailData.roleId;
      
      // Load the note details
      this.loadNoteDetails(this.userId, detailData.rowData);
    } else {
      console.warn('⚠️ No stored data found, using fallback data');
      // Use fallback data for testing
      this.formData = {
        code: 'CN-2025-000001',
        agencycode: 'A-1234',
        agencyName: 'Admin RTM',
        saluran: 'N/A',
        bulansiaran: '07/10/2025',
        noKlien: 'N/A',
        noKontrak: 'N/A',
        barangan: 'Iklan',
        catatan: 'Nota dikembalikan untuk semakan'
      };
      
      this.FormData = {
        jumlah: 910.00,
        komisenAmount: 0.00,
        sstAmount: 0.00,
        totalAmount: 910.00
      };
      
      this.currentNoteType = 'credit';
      this.userId = 'CN-2025-000001';
      this.currentNoteId = 'CN-2025-000001';
      this.roleId = 'approver';
    }
  }

  // Load Real Note Details from API
  loadNoteDetails(noteId: string, rowData?: any) {
    console.log('🔍 Loading note details for ID:', noteId);
    
    this.loadingState = true;
    
    // For now, use the row data directly since we removed API calls for video recording
    if (rowData) {
      this.populateFormFromRow(rowData);
    }
    
    this.loadingState = false;
  }

  // Populate form from table row data
  populateFormFromRow(row: any) {
    console.log('📋 Using fallback data from row:', row);
    
    this.formData = {
      // Basic info from row
      code: row.No_Nota_Kredit || row.NoInvois || row.id,
      agencycode: row.KodKlienAgensi || row.agency_code || '-',
      agencyName: row.NamaKlienAgensi || row.agency_name || '-',
      noinvois: row.NoInvois || row.invoice_no || '-',
      TarikhInvois: row.TarikhInvois || row.Tarikh_Invois_client || row.invoice_date || new Date().toISOString().split('T')[0],
      jennismedia: row.Mediatype || row.media_type || 'Radio',
      saluran: row.Channel || row.channel || '-',
      bulansiaran: row.Bulansiaran || row.Bulan_Siaran_client || row.broadcast_month || '-',
      noKlien: row.KodKlienAgensi || row.client_code || '-',
      noKontrak: row.NoKontrak || '-',
      barangan: row.Barangan || 'Iklan',
      catatan: row.Catatan || '-',
      // Amounts from row
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      // Media type checkboxes
      mediaTv: (row.Mediatype || row.media_type || '').toLowerCase() === 'tv',
      mediaRadio: (row.Mediatype || row.media_type || '').toLowerCase() === 'radio',
      mediaBillboard: (row.Mediatype || row.media_type || '').toLowerCase() === 'billboard',
      mediaDigital: (row.Mediatype || row.media_type || '').toLowerCase() === 'media digital',
      // Keep original IDs
      invoiceId: row.invoice_id || row.id || 1,
      client_id: row.client_id || 1
    };

    // Update calculation data
    this.FormData = {
      jumlah: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisenAmount: 0,
      sstAmount: 0,
      totalAmount: parseFloat(row.JumlahInvois?.replace(/[^\d.-]/g, '')) || row.Jumlah_Invois_Client || row.total_amount || 0,
      komisen15: false
    };
  }

  // Approver Actions
  approveNote() {
    console.log('🔍 Approving note:', this.userId);
    
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin lulus nota ini?',
      nzOkText: 'Ya, Lulus',
      nzOkType: 'primary',
      nzOnOk: () => {
        this.performApproverAction('approve');
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Approval cancelled');
      }
    });
  }

  queryNote() {
    console.log('🔍 Querying note:', this.userId);
    
    this.modal.confirm({
      nzTitle: 'Adakah anda pasti?',
      nzContent: 'Adakah anda pasti ingin kuiri nota ini?',
      nzOkText: 'Ya, Kuiri',
      nzOkType: 'default',
      nzOnOk: () => {
        this.performApproverAction('query');
      },
      nzCancelText: 'Tidak',
      nzOnCancel: () => {
        console.log('Query cancelled');
      }
    });
  }

  performApproverAction(action: 'approve' | 'query') {
    const noteId = this.currentNoteId || this.userId;
    const noteType = this.currentNoteType;
    
    console.log(`🔍 Performing ${action} action on ${noteType} note:`, noteId);
    
    // Navigate to separate success page
    const actionText = action === 'approve' ? 'Lulus' : 'Kuiri';
    const clientMessage = action === 'approve' ? 'dan pengguna dimaklumkan' : 'dan pengguna dimaklumkan untuk semakan semula';
    
    // Store success data in session storage for the success page
    const successData = {
      heading: `Nota ${noteType === 'debit' ? 'debit' : 'kredit'} telah ${actionText.toLowerCase()}!`,
      text: `Nota ${noteType === 'debit' ? 'debit' : 'kredit'} telah ${actionText.toLowerCase()} ${clientMessage}`,
      buttonText: 'Papan Pemuka',
      noteType: noteType,
      action: action,
      noteId: noteId
    };
    
    sessionStorage.setItem('approverSuccessData', JSON.stringify(successData));
    
    // Navigate to success page
    this.router.navigate(['/result/commissioning']);
    
    console.log('✅ Navigated to separate success page');
  }

  returnToTable() {
    this.router.navigate(['/dashboard/advertisement_revenue/note_credit_debit']);
  }
}
