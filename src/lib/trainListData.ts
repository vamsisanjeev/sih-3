import type { TrainListItem } from '../types/trainList';
import { mockTrains, mockCertificates, mockJobCards, mockBranding, mockCleaning } from './mockData';

export function generateTrainListData(): TrainListItem[] {
  return mockTrains.map(train => {
    const trainCerts = mockCertificates.filter(cert => cert.train_id === train.id);
    const hasCriticalExpired = trainCerts.some(cert => cert.status === 'expired' && ['Electrical', 'Safety'].includes(cert.department));
    const allValid = trainCerts.every(cert => cert.status === 'valid');

    const trainJobs = mockJobCards.filter(job => job.train_id === train.id);
    const hasOpenCritical = trainJobs.some(job => job.status !== 'closed' && job.priority === 'critical');
    const openJobCard = trainJobs.find(job => job.status === 'open');

    const branding = mockBranding.find(b => b.train_id === train.id);
    const brandingHours = branding ? branding.minimum_hours_required - branding.hours_completed : 0;

    const cleaning = mockCleaning.find(c => c.train_id === train.id);
    const cleaningStatus = cleaning?.status === 'completed' ? 'clean' : cleaning?.status === 'scheduled' ? 'pending' : 'dirty';

    let fitnessStatus: 'fit' | 'unfit' | 'pending';
    if (hasCriticalExpired) {
      fitnessStatus = 'unfit';
    } else if (allValid) {
      fitnessStatus = 'fit';
    } else {
      fitnessStatus = 'pending';
    }

    let finalDecision: 'selected' | 'not_selected' | 'review';
    const reasons: string[] = [];

    if (fitnessStatus === 'unfit') {
      reasons.push('critical fitness certificate expired');
    }
    if (hasOpenCritical) {
      reasons.push('critical job card pending');
    }
    if (brandingHours > 0 && branding) {
      reasons.push(`branding hours not met (${brandingHours}h remaining)`);
    }
    if (cleaningStatus === 'dirty') {
      reasons.push('cleaning overdue');
    }
    if (train.total_mileage > 45000) {
      reasons.push('high mileage requiring inspection');
    }

    if (reasons.length === 0 && fitnessStatus === 'fit' && cleaningStatus === 'clean') {
      finalDecision = 'selected';
    } else if (reasons.length >= 2 || fitnessStatus === 'unfit' || hasOpenCritical) {
      finalDecision = 'not_selected';
    } else {
      finalDecision = 'review';
    }

    let justification = '';
    if (finalDecision === 'selected') {
      justification = `${train.train_number} selected for service. All fitness certificates valid, no critical job cards pending, cleaning completed, and branding commitments met.`;
    } else if (finalDecision === 'not_selected') {
      justification = `${train.train_number} not selected for service due to: ${reasons.join(', ')}.`;
    } else {
      justification = `${train.train_number} requires review. Issues identified: ${reasons.join(', ')}.`;
    }

    return {
      id: train.id,
      trainId: train.train_number,
      fitnessStatus,
      jobCard: openJobCard?.job_number || trainJobs[0]?.job_number || 'N/A',
      brandingHours,
      mileage: train.total_mileage,
      cleaningStatus,
      finalDecision,
      justification,
    };
  });
}

export function exportToCSV(data: TrainListItem[]): void {
  const headers = ['Train ID', 'Fitness Status', 'Job Card', 'Branding Hours', 'Mileage', 'Cleaning', 'Final Decision', 'Justification'];
  const csvContent = [
    headers.join(','),
    ...data.map(item => [
      item.trainId,
      item.fitnessStatus,
      item.jobCard,
      item.brandingHours,
      item.mileage,
      item.cleaningStatus,
      item.finalDecision,
      `"${item.justification.replace(/"/g, '""')}"`,
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `train_list_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}