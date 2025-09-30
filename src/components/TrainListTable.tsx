import { useState, useMemo } from 'react';
import { Search, Download, ChevronDown, ChevronUp, Filter } from 'lucide-react';
import type { TrainListItem, TrainListFilters } from '../types/trainList';
import { generateTrainListData, exportToCSV } from '../lib/trainListData';

export default function TrainListTable() {
  const allTrains = useMemo(() => generateTrainListData(), []);

  const [filters, setFilters] = useState<TrainListFilters>({
    searchQuery: '',
    decisionFilter: 'all',
    mileageMin: 0,
    mileageMax: 100000,
    brandingCompliance: 'all',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const rowsPerPage = 10;

  const filteredTrains = useMemo(() => {
    return allTrains.filter(train => {
      const matchesSearch = train.trainId.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
                           train.jobCard.toLowerCase().includes(filters.searchQuery.toLowerCase());

      const matchesDecision = filters.decisionFilter === 'all' || train.finalDecision === filters.decisionFilter;

      const matchesMileage = train.mileage >= filters.mileageMin && train.mileage <= filters.mileageMax;

      const matchesBranding = filters.brandingCompliance === 'all' ||
                             (filters.brandingCompliance === 'compliant' && train.brandingHours <= 0) ||
                             (filters.brandingCompliance === 'non_compliant' && train.brandingHours > 0);

      return matchesSearch && matchesDecision && matchesMileage && matchesBranding;
    });
  }, [allTrains, filters]);

  const paginatedTrains = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredTrains.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredTrains, currentPage]);

  const totalPages = Math.ceil(filteredTrains.length / rowsPerPage);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'fit':
      case 'clean':
      case 'selected':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'unfit':
      case 'dirty':
      case 'not_selected':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'pending':
      case 'review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const handleExport = () => {
    exportToCSV(filteredTrains);
  };

  const toggleRow = (id: string) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Train List</h2>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by Train ID or Job Card..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
              <select
                value={filters.decisionFilter}
                onChange={(e) => setFilters({ ...filters, decisionFilter: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Decisions</option>
                <option value="selected">Selected</option>
                <option value="not_selected">Not Selected</option>
                <option value="review">Review</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mileage Range</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.mileageMin}
                  onChange={(e) => setFilters({ ...filters, mileageMin: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.mileageMax}
                  onChange={(e) => setFilters({ ...filters, mileageMax: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Branding Compliance</label>
              <select
                value={filters.brandingCompliance}
                onChange={(e) => setFilters({ ...filters, brandingCompliance: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                <option value="compliant">Compliant</option>
                <option value="non_compliant">Non-Compliant</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Train ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fitness Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Card</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branding Hours</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mileage</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cleaning</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Final Decision</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedTrains.map((train, index) => (
              <>
                <tr
                  key={train.id}
                  className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors cursor-pointer`}
                  onClick={() => toggleRow(train.id)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{train.trainId}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(train.fitnessStatus)}`}>
                      {train.fitnessStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{train.jobCard}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {train.brandingHours > 0 ? (
                      <span className="text-red-600 font-medium">{train.brandingHours}h</span>
                    ) : (
                      <span className="text-green-600 font-medium">Met</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{train.mileage.toLocaleString()} km</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(train.cleaningStatus)}`}>
                      {train.cleaningStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(train.finalDecision)}`}>
                      {train.finalDecision.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRow(train.id);
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                      {expandedRow === train.id ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Hide
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Explain
                        </>
                      )}
                    </button>
                  </td>
                </tr>
                {expandedRow === train.id && (
                  <tr className="bg-blue-50">
                    <td colSpan={8} className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 text-sm font-semibold">AI</span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-gray-900 mb-1">Decision Explanation</h4>
                          <p className="text-sm text-gray-700 leading-relaxed">{train.justification}</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {filteredTrains.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No trains found matching your filters.</p>
        </div>
      )}

      <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
        <div className="text-sm text-gray-700">
          Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, filteredTrains.length)} of {filteredTrains.length} trains
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}