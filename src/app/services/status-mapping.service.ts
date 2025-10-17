import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StatusMappingService {

  // Map English database status to Malay display labels
  private statusMap: { [key: string]: { label: string; color: string; description: string } } = {
    'draft': { label: 'Draf', color: 'default', description: 'Permohonan dalam draf' },
    'hantar': { label: 'Hantar', color: 'pink', description: 'Permohonan telah dihantar untuk semakan' },
    'semak': { label: 'Semak', color: 'orange', description: 'Permohonan sedang dalam semakan' },
    'kuiri': { label: 'Kuiri', color: 'yellow', description: 'Permohonan memerlukan kemaskini' },
    'tidak_diluluskan': { label: 'Tidak Diluluskan', color: 'red', description: 'Permohonan tidak diluluskan' },
    'lulus': { label: 'Lulus', color: 'green', description: 'Permohonan telah diluluskan' },
    'ready_to_broadcast': { label: 'Sedia Siar', color: 'blue', description: 'Permohonan sedia untuk siaran' }
  };

  // Map old English statuses to new Malay statuses for backward compatibility
  private legacyStatusMap: { [key: string]: string } = {
    'submitted': 'hantar',
    'under_review': 'semak',
    'needs_update': 'kuiri',
    'approved': 'lulus',
    'rejected': 'tidak_diluluskan'
  };

  /**
   * Get Malay status label from English database value
   */
  getStatusLabel(status: string): string {
    // Handle legacy statuses
    const normalizedStatus = this.legacyStatusMap[status] || status;
    return this.statusMap[normalizedStatus]?.label || status;
  }

  /**
   * Get status color for UI display
   */
  getStatusColor(status: string): string {
    const normalizedStatus = this.legacyStatusMap[status] || status;
    return this.statusMap[normalizedStatus]?.color || 'default';
  }

  /**
   * Get status description
   */
  getStatusDescription(status: string): string {
    const normalizedStatus = this.legacyStatusMap[status] || status;
    return this.statusMap[normalizedStatus]?.description || '';
  }

  /**
   * Get all available statuses for dropdowns
   */
  getAvailableStatuses(): Array<{ value: string; label: string; color: string }> {
    return Object.entries(this.statusMap).map(([value, data]) => ({
      value,
      label: data.label,
      color: data.color
    }));
  }

  /**
   * Check if status requires client action
   */
  requiresClientAction(status: string): boolean {
    const normalizedStatus = this.legacyStatusMap[status] || status;
    return ['kuiri', 'tidak_diluluskan'].includes(normalizedStatus);
  }

  /**
   * Check if status allows resubmission
   */
  allowsResubmission(status: string): boolean {
    const normalizedStatus = this.legacyStatusMap[status] || status;
    return ['kuiri', 'tidak_diluluskan'].includes(normalizedStatus);
  }

  /**
   * Get next possible statuses based on current status
   */
  getNextPossibleStatuses(currentStatus: string): string[] {
    const normalizedStatus = this.legacyStatusMap[currentStatus] || currentStatus;
    
    switch (normalizedStatus) {
      case 'hantar':
        return ['semak', 'kuiri', 'tidak_diluluskan'];
      case 'semak':
        return ['kuiri', 'tidak_diluluskan', 'lulus'];
      case 'kuiri':
        return ['hantar', 'semak'];
      case 'tidak_diluluskan':
        return ['hantar'];
      case 'lulus':
        return []; // Final status
      default:
        return [];
    }
  }
}
