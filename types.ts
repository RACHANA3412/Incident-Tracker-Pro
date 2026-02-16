
export enum Severity {
  SEV1 = 'SEV1',
  SEV2 = 'SEV2',
  SEV3 = 'SEV3',
  SEV4 = 'SEV4'
}

export enum Status {
  OPEN = 'OPEN',
  MITIGATED = 'MITIGATED',
  RESOLVED = 'RESOLVED'
}

export interface Incident {
  id: string;
  title: string;
  service: string;
  severity: Severity;
  status: Status;
  owner?: string;
  summary?: string;
  createdAt: string;
  updatedAt: string;
}

export type SortOrder = 'asc' | 'desc';

export interface GetIncidentsParams {
  page: number;
  limit: number;
  search?: string;
  service?: string;
  severity?: Severity;
  status?: Status;
  sortBy?: keyof Incident;
  sortOrder?: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}
