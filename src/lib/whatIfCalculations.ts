import type { TrainWithDetails } from '../types';

export interface WhatIfMetrics {
  total_trains: number;
  service_ready: number;
  maintenance_required: number;
  standby: number;
  branding_compliance: number;
  avg_mileage: number;
  open_job_cards: number;
}

export interface ImpactComparison {
  baseline: WhatIfMetrics;
  simulated: WhatIfMetrics;
  changes: {
    total_trains: number;
    service_ready: number;
    maintenance_required: number;
    standby: number;
    branding_compliance: number;
    avg_mileage: number;
    open_job_cards: number;
  };
}

export function calculateWhatIfMetrics(trains: TrainWithDetails[], excludedTrainIds: string[]): WhatIfMetrics {
  const activeTrains = trains.filter(t => !excludedTrainIds.includes(t.id));

  const totalTrains = activeTrains.length;
  const serviceReady = activeTrains.filter(t => t.current_status === 'service').length;
  const maintenanceRequired = activeTrains.filter(t => t.current_status === 'maintenance').length;
  const standby = activeTrains.filter(t => t.current_status === 'standby').length;

  const totalBranding = activeTrains.flatMap(t => t.branding).length;
  const completedBranding = activeTrains
    .flatMap(t => t.branding)
    .filter(b => b.hours_completed >= b.minimum_hours_required).length;
  const brandingCompliance = totalBranding > 0 ? (completedBranding / totalBranding) * 100 : 100;

  const openJobCards = activeTrains.flatMap(t => t.job_cards).filter(j => j.status === 'open').length;

  const avgMileage = totalTrains > 0
    ? activeTrains.reduce((sum, t) => sum + t.total_mileage, 0) / totalTrains
    : 0;

  return {
    total_trains: totalTrains,
    service_ready: serviceReady,
    maintenance_required: maintenanceRequired,
    standby,
    branding_compliance: brandingCompliance,
    avg_mileage: avgMileage,
    open_job_cards: openJobCards,
  };
}

export function compareMetrics(baseline: WhatIfMetrics, simulated: WhatIfMetrics): ImpactComparison {
  return {
    baseline,
    simulated,
    changes: {
      total_trains: simulated.total_trains - baseline.total_trains,
      service_ready: simulated.service_ready - baseline.service_ready,
      maintenance_required: simulated.maintenance_required - baseline.maintenance_required,
      standby: simulated.standby - baseline.standby,
      branding_compliance: simulated.branding_compliance - baseline.branding_compliance,
      avg_mileage: simulated.avg_mileage - baseline.avg_mileage,
      open_job_cards: simulated.open_job_cards - baseline.open_job_cards,
    },
  };
}

export function generateImpactSummary(
  excludedTrains: string[],
  comparison: ImpactComparison
): string {
  if (excludedTrains.length === 0) {
    return 'Select trains to simulate their removal and see the impact on operations.';
  }

  const trainText = excludedTrains.length === 1 ? '1 train' : `${excludedTrains.length} trains`;
  const parts: string[] = [];

  if (comparison.changes.service_ready !== 0) {
    const change = Math.abs(comparison.changes.service_ready);
    parts.push(`${change} fewer train${change !== 1 ? 's' : ''} available for service`);
  }

  if (Math.abs(comparison.changes.branding_compliance) >= 1) {
    const direction = comparison.changes.branding_compliance < 0 ? 'drops to' : 'increases to';
    parts.push(`branding compliance ${direction} ${comparison.simulated.branding_compliance.toFixed(1)}%`);
  }

  if (Math.abs(comparison.changes.avg_mileage) >= 100) {
    const direction = comparison.changes.avg_mileage < 0 ? 'decreases' : 'increases';
    parts.push(`average mileage ${direction} by ${Math.abs(comparison.changes.avg_mileage).toFixed(0)} km`);
  }

  if (parts.length === 0) {
    return `Removing ${trainText} from service has minimal impact on operations.`;
  }

  return `If ${trainText} removed from service: ${parts.join(', ')}.`;
}