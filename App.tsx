
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Incident, 
  Severity, 
  Status, 
  GetIncidentsParams, 
  SortOrder 
} from './types';
import { incidentService } from './services/incidentService';
import { IncidentTable } from './components/IncidentTable';
import { IncidentDetail } from './components/IncidentDetail';
import { CreateIncident } from './components/CreateIncident';
import { Search, Filter, Plus, LayoutGrid, ShieldAlert, Activity, Zap, CheckCircle } from 'lucide-react';

const App: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [params, setParams] = useState<GetIncidentsParams>({
    page: 1,
    limit: 10,
    search: '',
    service: 'All',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await incidentService.getIncidents(params);
      setIncidents(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  // Derived stats for the dashboard
  const stats = useMemo(() => {
    const sev1Count = incidents.filter(i => i.severity === Severity.SEV1 && i.status !== Status.RESOLVED).length;
    const openCount = incidents.filter(i => i.status === Status.OPEN).length;
    return { sev1Count, openCount, total };
  }, [incidents, total]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    searchTimeoutRef.current = setTimeout(() => {
      setParams(prev => ({ ...prev, search: value, page: 1 }));
    }, 500);
  };

  const handleFilterChange = (field: keyof GetIncidentsParams, value: any) => {
    setParams(prev => ({ ...prev, [field]: value, page: 1 }));
  };

  const handleSortChange = (field: keyof Incident) => {
    setParams(prev => {
      const isSameField = prev.sortBy === field;
      const newOrder: SortOrder = isSameField && prev.sortOrder === 'asc' ? 'desc' : 'asc';
      return { ...prev, sortBy: field, sortOrder: newOrder };
    });
  };

  const services = ['All', 'Auth', 'Payments', 'Backend', 'Frontend', 'Database', 'Search', 'Notifications'];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Incident Tracker Pro</h1>
            <p className="text-xs text-gray-500 font-medium">Engineering Production Monitoring</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4 mr-2" /> New Incident
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-6 py-8">
        {/* Dashboard Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Active</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${stats.sev1Count > 0 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-green-50 text-green-600'}`}>
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Critical (SEV1)</p>
              <p className={`text-2xl font-bold ${stats.sev1Count > 0 ? 'text-red-600' : 'text-gray-900'}`}>{stats.sev1Count}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Open Status</p>
              <p className="text-2xl font-bold text-gray-900">{stats.openCount}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
              placeholder="Search by title, service or owner..."
              onChange={handleSearchChange}
            />
          </div>

          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center px-3 py-2 border rounded-lg text-sm font-medium transition-all ${
                showFilters ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4 mr-2" /> Filters
            </button>
            <div className="h-8 w-px bg-gray-200 mx-2" />
            <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
               <button className="p-1.5 rounded-md bg-white shadow-sm text-indigo-600"><LayoutGrid className="w-4 h-4" /></button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Service</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-indigo-500"
                value={params.service}
                onChange={(e) => handleFilterChange('service', e.target.value)}
              >
                {services.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Severity</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-indigo-500"
                value={params.severity || ''}
                onChange={(e) => handleFilterChange('severity', e.target.value || undefined)}
              >
                <option value="">All Severities</option>
                {Object.values(Severity).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-indigo-500"
                value={params.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              >
                <option value="">All Statuses</option>
                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        <IncidentTable
          incidents={incidents}
          total={total}
          page={params.page}
          totalPages={totalPages}
          limit={params.limit}
          isLoading={isLoading}
          onPageChange={(page) => setParams(prev => ({ ...prev, page }))}
          onSortChange={handleSortChange}
          sortField={params.sortBy}
          sortOrder={params.sortOrder}
          onSelectIncident={setSelectedIncidentId}
        />
      </main>

      {selectedIncidentId && (
        <IncidentDetail
          incidentId={selectedIncidentId}
          onClose={() => setSelectedIncidentId(null)}
          onUpdate={fetchIncidents}
        />
      )}

      {isCreating && (
        <CreateIncident
          onClose={() => setIsCreating(false)}
          onCreated={fetchIncidents}
        />
      )}

      <footer className="bg-white border-t border-gray-200 py-6 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
          <p>© 2024 Incident Tracker Pro. Engineering Operations Hub.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">API Reference</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
