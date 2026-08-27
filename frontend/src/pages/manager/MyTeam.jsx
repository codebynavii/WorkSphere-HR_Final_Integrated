import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { useApiList } from '../../hooks/useApiList';
import { employeeService } from '../../services/employeeService';

export default function MyTeam() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const { rows, page, setPage, totalPages, loading } = useApiList(employeeService.list, { search });

  const columns = [
    {
      key: 'full_name', label: 'Employee', render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <div className="ws-avatar">{(row.first_name?.[0] || '') + (row.last_name?.[0] || '')}</div>
          <div>
            <div className="fw-semibold">{row.full_name}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{row.employee_id}</div>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'designation_name', label: 'Designation' },
    { key: 'employment_type', label: 'Type', render: (row) => row.employment_type?.replaceAll('_', ' ') },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', label: 'Actions', render: (row) => <Link className="ws-icon-action" to={`/manager/team/${row.id}`} title="View"><i className="bi bi-eye"></i></Link> },
  ];

  return (
    <div>
      <PageHeader title="My Team" subtitle="Employees reporting to you" />
      <div className="mb-3"><SearchBar value={search} onChange={setSearch} placeholder="Search team members..." /></div>
      <DataTable columns={columns} rows={rows} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
        emptyTitle="No team members found." emptySubtitle="You don't have any direct reports yet." />
    </div>
  );
}
