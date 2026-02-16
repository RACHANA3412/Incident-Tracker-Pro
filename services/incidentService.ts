
import { 
  Incident, 
  Severity, 
  Status, 
  GetIncidentsParams, 
  PaginatedResponse 
} from '../types';

// In-memory "database"
let incidents: Incident[] = [];

// Seed function to generate ~200 records
const seedData = () => {
  const services = ['Auth', 'Payments', 'Backend', 'Frontend', 'Database', 'Search', 'Notifications'];
  const owners = ['jason@team', 'amy@team', 'dev@team', 'ops@team', 'security@team', 'infra@team'];
  const titles = [
    'Login Failure', 'Payment Delay', 'API Timeout', 'UI Bug on Dashboard', 'Database Issue',
    'Cache Miss Spike', 'High Error Rate in Checkout', 'Slow Response Times', 'Memory Leak in Worker',
    'Deadlock in Transactions', 'DNS Resolution Failed', 'SSL Certificate Expired'
  ];

  const data: Incident[] = [];
  const now = new Date();

  for (let i = 1; i <= 200; i++) {
    const createdAt = new Date(now.getTime() - Math.random() * 10000000000).toISOString();
    data.push({
      id: `inc-${i.toString().padStart(3, '0')}`,
      title: `${titles[Math.floor(Math.random() * titles.length)]} - ${i}`,
      service: services[Math.floor(Math.random() * services.length)],
      severity: Object.values(Severity)[Math.floor(Math.random() * 4)],
      status: Object.values(Status)[Math.floor(Math.random() * 3)],
      owner: Math.random() > 0.3 ? owners[Math.floor(Math.random() * owners.length)] : undefined,
      summary: `Detailed analysis of incident ${i}. This occurred due to unexpected traffic spike in the ${services[Math.floor(Math.random() * services.length)]} module.`,
      createdAt,
      updatedAt: createdAt
    });
  }
  incidents = data;
};

// Initialize seed
seedData();

export const incidentService = {
  getIncidents: async (params: GetIncidentsParams): Promise<PaginatedResponse<Incident>> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...incidents];

    // Search
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(i => 
        i.title.toLowerCase().includes(q) || 
        i.service.toLowerCase().includes(q) ||
        (i.owner && i.owner.toLowerCase().includes(q))
      );
    }

    // Filters
    if (params.service && params.service !== 'All') {
      filtered = filtered.filter(i => i.service === params.service);
    }
    if (params.severity) {
      filtered = filtered.filter(i => i.severity === params.severity);
    }
    if (params.status) {
      filtered = filtered.filter(i => i.status === params.status);
    }

    // Sort
    if (params.sortBy) {
      filtered.sort((a, b) => {
        const valA = a[params.sortBy!] || '';
        const valB = b[params.sortBy!] || '';
        if (valA < valB) return params.sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return params.sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    } else {
      // Default sort by createdAt desc
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / params.limit);
    const offset = (params.page - 1) * params.limit;
    const paginatedData = filtered.slice(offset, offset + params.limit);

    return {
      data: paginatedData,
      total,
      page: params.page,
      totalPages
    };
  },

  getIncidentById: async (id: string): Promise<Incident | null> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return incidents.find(i => i.id === id) || null;
  },

  createIncident: async (data: Omit<Incident, 'id' | 'createdAt' | 'updatedAt'>): Promise<Incident> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    const newIncident: Incident = {
      ...data,
      id: `inc-${(incidents.length + 1).toString().padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    incidents.unshift(newIncident); // Add to front for immediate visibility
    return newIncident;
  },

  updateIncident: async (id: string, data: Partial<Incident>): Promise<Incident | null> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = incidents.findIndex(i => i.id === id);
    if (index === -1) return null;

    incidents[index] = {
      ...incidents[index],
      ...data,
      updatedAt: new Date().toISOString()
    };
    return incidents[index];
  }
};
