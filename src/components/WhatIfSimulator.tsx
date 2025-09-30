import { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, TrendingDown, TrendingUp, Minus, RotateCcw, Play } from 'lucide-react';
import type { TrainWithDetails } from '../types';
import { mockTrains, mockCertificates, mockJobCards, mockBranding, mockCleaning, mockMileageLogs } from '../lib/mockData';
import { calculateWhatIfMetrics, compareMetrics, generateImpactSummary } from '../lib/whatIfCalculations';
import type { ImpactComparison } from '../lib/whatIfCalculations';

export default function WhatIfSimulator() {
  const [trains, setTrains] = useState<TrainWithDetails[]>([]);
  const [excludedTrainIds, setExcludedTrainIds] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [comparison, setComparison] = useState<ImpactComparison | null>(null);

  useEffect(() => {
    loadTrainData();
  }, []);

  const loadTrainData = () => {
    const trainsWithDetails: TrainWithDetails[] = mockTrains.map(train => ({
      ...train,
      certificates: mockCertificates.filter(c => c.train_id === train.id),
      job_cards: mockJobCards.filter(j => j.train_id === train.id),
      branding: mockBranding.filter(b => b.train_id === train.id),
      cleaning: mockCleaning.filter(c => c.train_id === train.id),
      mileage_logs: mockMileageLogs.filter(m => m.train_id === train.id),
    }));
    setTrains(trainsWithDetails);
  };

  const handleSimulate = () => {
    setIsSimulating(true);

    setTimeout(() => {
      const baselineMetrics = calculateWhatIfMetrics(trains, []);
      const simulatedMetrics = calculateWhatIfMetrics(trains, excludedTrainIds);
      const comparisonResult = compareMetrics(baselineMetrics, simulatedMetrics);
      setComparison(comparisonResult);
      setIsSimulating(false);
    }, 800);
  };

  const handleReset = () => {
    setExcludedTrainIds([]);
    setComparison(null);
  };

  const toggleTrain = (trainId: string) => {
    setExcludedTrainIds(prev =>
      prev.includes(trainId)
        ? prev.filter(id => id !== trainId)
        : [...prev, trainId]
    );
  };

  const impactSummary = useMemo(() => {
    if (!comparison) return '';
    return generateImpactSummary(excludedTrainIds, comparison);
  }, [excludedTrainIds, comparison]);

  const getChangeIndicator = (change: number, invert: boolean = false) => {
    if (change === 0) return { icon: Minus, color: 'text-gray-400', bg: 'bg-gray-100' };
    const isNegative = invert ? change > 0 : change < 0;
    return isNegative
      ? { icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50' }
      : { icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' };
  };

  const formatChange = (change: number, suffix: string = '', decimals: number = 0) => {
    const abs = Math.abs(change);
    const formatted = decimals > 0 ? abs.toFixed(decimals) : abs.toString();
    const sign = change > 0 ? '+' : '-';
    return `${sign}${formatted}${suffix}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">What-If Simulator</h1>
              <p className="text-sm text-gray-600 mt-1">
                Select trains to remove and see the impact on operations
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={handleSimulate}
                disabled={excludedTrainIds.length === 0 || isSimulating}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4" />
                {isSimulating ? 'Simulating...' : 'Run Simulation'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {trains.map(train => (
              <button
                key={train.id}
                onClick={() => toggleTrain(train.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  excludedTrainIds.includes(train.id)
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
              >
                <div className="font-semibold text-gray-900">{train.train_number}</div>
                <div className="text-xs text-gray-500 mt-1">{train.depot_location}</div>
                <div className={`text-xs mt-2 font-medium ${
                  excludedTrainIds.includes(train.id) ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {excludedTrainIds.includes(train.id) ? 'Excluded' : train.current_status}
                </div>
              </button>
            ))}
          </div>

          {excludedTrainIds.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                <span className="font-semibold">{excludedTrainIds.length}</span> train
                {excludedTrainIds.length !== 1 ? 's' : ''} selected for removal
              </p>
            </div>
          )}
        </div>

        {comparison && (
          <>
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white animate-fadeIn">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">Impact Summary</h3>
                  <p className="text-blue-50 leading-relaxed">{impactSummary}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Service Availability"
                baseline={comparison.baseline.service_ready}
                simulated={comparison.simulated.service_ready}
                change={comparison.changes.service_ready}
                suffix=""
                invert={false}
              />
              <MetricCard
                title="Branding Compliance"
                baseline={comparison.baseline.branding_compliance}
                simulated={comparison.simulated.branding_compliance}
                change={comparison.changes.branding_compliance}
                suffix="%"
                decimals={1}
                invert={false}
              />
              <MetricCard
                title="Average Mileage"
                baseline={comparison.baseline.avg_mileage}
                simulated={comparison.simulated.avg_mileage}
                change={comparison.changes.avg_mileage}
                suffix=" km"
                decimals={0}
                invert={true}
              />
              <MetricCard
                title="Total Trains"
                baseline={comparison.baseline.total_trains}
                simulated={comparison.simulated.total_trains}
                change={comparison.changes.total_trains}
                suffix=""
                invert={false}
              />
              <MetricCard
                title="Maintenance Required"
                baseline={comparison.baseline.maintenance_required}
                simulated={comparison.simulated.maintenance_required}
                change={comparison.changes.maintenance_required}
                suffix=""
                invert={true}
              />
              <MetricCard
                title="Open Job Cards"
                baseline={comparison.baseline.open_job_cards}
                simulated={comparison.simulated.open_job_cards}
                change={comparison.changes.open_job_cards}
                suffix=""
                invert={true}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Service Availability Impact
                </h3>
                <div className="space-y-4">
                  <ComparisonBar
                    label="Service Ready"
                    baseline={comparison.baseline.service_ready}
                    simulated={comparison.simulated.service_ready}
                    max={comparison.baseline.total_trains}
                  />
                  <ComparisonBar
                    label="Standby"
                    baseline={comparison.baseline.standby}
                    simulated={comparison.simulated.standby}
                    max={comparison.baseline.total_trains}
                  />
                  <ComparisonBar
                    label="Maintenance"
                    baseline={comparison.baseline.maintenance_required}
                    simulated={comparison.simulated.maintenance_required}
                    max={comparison.baseline.total_trains}
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Mileage Distribution
                </h3>
                <div className="h-48 flex items-end justify-around gap-4">
                  <div className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-gray-200 rounded-t-lg overflow-hidden relative h-40">
                      <div
                        className="absolute bottom-0 w-full bg-blue-500 transition-all duration-700 ease-out"
                        style={{
                          height: `${(comparison.baseline.avg_mileage / 50000) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="text-center mt-2">
                      <div className="text-xs text-gray-500">Baseline</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {comparison.baseline.avg_mileage.toFixed(0)} km
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-gray-200 rounded-t-lg overflow-hidden relative h-40">
                      <div
                        className="absolute bottom-0 w-full bg-red-500 transition-all duration-700 ease-out"
                        style={{
                          height: `${(comparison.simulated.avg_mileage / 50000) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="text-center mt-2">
                      <div className="text-xs text-gray-500">Simulated</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {comparison.simulated.avg_mileage.toFixed(0)} km
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  baseline: number;
  simulated: number;
  change: number;
  suffix?: string;
  decimals?: number;
  invert?: boolean;
}

function MetricCard({ title, baseline, simulated, change, suffix = '', decimals = 0, invert = false }: MetricCardProps) {
  const indicator = change !== 0 ? (invert ? change > 0 : change < 0) ? 'negative' : 'positive' : 'neutral';
  const Icon = change === 0 ? Minus : change < 0 ? TrendingDown : TrendingUp;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-slideUp">
      <h3 className="text-sm font-medium text-gray-600 mb-3">{title}</h3>
      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="text-3xl font-bold text-gray-900">
            {decimals > 0 ? simulated.toFixed(decimals) : Math.round(simulated)}
            <span className="text-lg text-gray-500">{suffix}</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            from {decimals > 0 ? baseline.toFixed(decimals) : Math.round(baseline)}
            {suffix}
          </div>
        </div>
        <div
          className={`flex items-center gap-1 px-3 py-1 rounded-full ${
            indicator === 'negative'
              ? 'bg-red-100 text-red-700'
              : indicator === 'positive'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          <Icon className="w-4 h-4" />
          <span className="text-sm font-semibold">
            {change === 0 ? '0' : (change > 0 ? '+' : '') + (decimals > 0 ? change.toFixed(decimals) : Math.round(change))}
            {suffix}
          </span>
        </div>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ease-out ${
            indicator === 'negative' ? 'bg-red-500' : indicator === 'positive' ? 'bg-green-500' : 'bg-gray-400'
          }`}
          style={{
            width: `${Math.abs(change / baseline) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}

interface ComparisonBarProps {
  label: string;
  baseline: number;
  simulated: number;
  max: number;
}

function ComparisonBar({ label, baseline, simulated, max }: ComparisonBarProps) {
  const baselinePercent = (baseline / max) * 100;
  const simulatedPercent = (simulated / max) * 100;

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-xs text-gray-500">
          {baseline} → {simulated}
        </span>
      </div>
      <div className="space-y-1">
        <div className="w-full h-6 bg-gray-100 rounded-lg overflow-hidden relative">
          <div
            className="absolute h-full bg-blue-500 transition-all duration-700 ease-out opacity-50"
            style={{ width: `${baselinePercent}%` }}
          />
          <div
            className="absolute h-full bg-red-500 transition-all duration-700 ease-out"
            style={{ width: `${simulatedPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-blue-600">Baseline</span>
          <span className="text-red-600">Simulated</span>
        </div>
      </div>
    </div>
  );
}