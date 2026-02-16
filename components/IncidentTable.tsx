
import React from 'react';
import { Incident, Severity, Status, SortOrder } from '../types';
import { Badge } from './ui/Badge';
import { ChevronUp, ChevronDown, MoreHorizontal, ArrowLeft, ArrowRight } from 'lucide-react';

interface IncidentTableProps {
  incidents: Incident[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  onPageChange: (page: number) => void;
  onSortChange: (field: keyof Incident) => void;
  sortField?: keyof Incident;
  sortOrder?: SortOrder;
  onSelectIncident: (id: string) => void;
  isLoading: boolean;
}

export const IncidentTable: React.FC<IncidentTableProps> = ({
  incidents,
  total,
  page,
  totalPages,
  limit,
  onPageChange,
  onSortChange,
  sortField,
  sortOrder,
  onSelectIncident,
  isLoading
}) => {
  const renderSortIcon = (field: keyof Incident) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />;
  };

  const columns: { label: string; field: keyof Incident }[] = [
    { label: 'Title', field: 'title' },
    { label: 'Service', field: 'service' },
    { label: 'Severity', field: 'severity' },
    { label: 'Status', field: 'status' },
    { label: 'Created At', field: 'createdAt' },
    { label: 'Owner', field: 'owner' }
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map(col => (
                <th
                  key={col.field}
                  className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => onSortChange(col.field)}
                >
                  <div className="flex items-center">
                    {col.label}
                    {renderSortIcon(col.field)}
                  </div>
                </th>
              ))}
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              [...Array(limit)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                    </td>
                  ))}
                </tr>
              ))
            ) : incidents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                  No incidents found matching your criteria.
                </td>
              </tr>
            ) : (
              incidents.map((incident) => (
                <tr
                  key={incident.id}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => onSelectIncident(incident.id)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{incident.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{incident.service}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge type={incident.severity}>{incident.severity}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge type={incident.status}>{incident.status}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Date(incident.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{incident.owner || '--'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-indigo-600 hover:text-indigo-900">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="py-4 flex items-center justify-between px-2">
        <div className="text-sm text-gray-700">
          Showing <span className="font-semibold">{(page - 1) * limit + 1}</span> to{' '}
          <span className="font-semibold">{Math.min(page * limit, total)}</span> of{' '}
          <span className="font-semibold">{total}</span> results
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1 || isLoading}
            className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-all"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Previous
          </button>
          <div className="flex items-center space-x-1">
             {[...Array(Math.min(5, totalPages))].map((_, i) => {
               // Showing pages around current page
               let pageNum = i + 1;
               if (totalPages > 5) {
                 if (page > 3) pageNum = page - 3 + i;
                 if (pageNum > totalPages) pageNum = totalPages - (4 - i);
               }
               if (pageNum < 1) pageNum = i + 1;
               if (pageNum > totalPages) return null;

               return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                    page === pageNum
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
               );
             })}
          </div>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages || isLoading}
            className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-all"
          >
            Next <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
