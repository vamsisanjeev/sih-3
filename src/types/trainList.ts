export interface TrainListItem {
  id: string;
  trainId: string;
  fitnessStatus: 'fit' | 'unfit' | 'pending';
  jobCard: string;
  brandingHours: number;
  mileage: number;
  cleaningStatus: 'clean' | 'dirty' | 'pending';
  finalDecision: 'selected' | 'not_selected' | 'review';
  justification: string;
}

export interface TrainListFilters {
  searchQuery: string;
  decisionFilter: 'all' | 'selected' | 'not_selected' | 'review';
  mileageMin: number;
  mileageMax: number;
  brandingCompliance: 'all' | 'compliant' | 'non_compliant';
}