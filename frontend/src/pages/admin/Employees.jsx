import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useApiList } from '../../hooks/useApiList';
import { employeeService } from '../../services/employeeService';
import { departmentService, designationService } from '../../services/departmentService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

const EMPLOYMENT_TYPES = [
  { value: '', label: 'All types' },
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERN', label: 'Intern' },
];

export default function Employees() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [status, setStatus] = useState('');
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    departmentService.list({ page_size: 100 }).then(({ data }) => setDepartments(data.results || data));
    designationService.list({ page_size: 100 }).then(({ data }) => setDesignations(data.results || data));
  }, []);

  const params = {
    search, department: department || undefined, designation: designation || undefined,
    employment_type: employmentType || undefined, status: status || undefined,
  };

  const { rows, page, setPage, totalPages, loading, reload } = useApiList(employeeService.list, params);

  useEffect(() => {
    setSearchParams(search ? { search } : {}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleDeactivate = async () => {
    setActionLoading(true);
    try {
      if (confirmTarget.status === 'ACTIVE') {
        await employeeService.deactivate(confirmTarget.id);
        toast.success('Employee deactivated successfully.');
      } else {
        await employeeService.activate(confirmTarget.id);
        toast.success('Employee activated successfully.');
      }
      setConfirmTarget(null);
      reload();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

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
    { key: 'department_name', label: 'Department' },
    { key: 'designation_name', label: 'Designation' },
    { key: 'employment_type', label: 'Type', render: (row) => row.employment_type?.replaceAll('_', ' ') },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions', label: 'Actions', render: (row) => (
        <div className="ws-row-actions">
          <Link className="ws-icon-action" to={`/admin/employees/${row.id}`} title="View"><i className="bi bi-eye"></i></Link>
          <Link className="ws-icon-action" to={`/admin/employees/${row.id}/edit`} title="Edit"><i className="bi bi-pencil"></i></Link>
          <button
            className={`ws-icon-action ${row.status === 'ACTIVE' ? 'danger' : ''}`}
            title={row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
            onClick={() => setConfirmTarget(row)}
          >
            <i className={`bi ${row.status === 'ACTIVE' ? 'bi-person-dash' : 'bi-person-check'}`}></i>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Manage employee records across your organization"
        actions={<button className="btn btn-ws-primary" onClick={() => navigate('/admin/employees/new')}><i className="bi bi-plus-lg me-1"></i>Add Employee</button>}
      />

      <div className="ws-card ws-card-body mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-3"><SearchBar value={search} onChange={setSearch} placeholder="Search by name, ID, email..." /></div>
          <div className="col-md-2">
            <select className="form-select" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={designation} onChange={(e) => setDesignation(e.target.value)}>
              <option value="">All designations</option>
              {designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
              {EMPLOYMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        emptyTitle="No employees found."
        emptySubtitle="Try changing your search or filter, or add a new employee."
      />

      <ConfirmDialog
        show={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDeactivate}
        loading={actionLoading}
        title={confirmTarget?.status === 'ACTIVE' ? 'Deactivate employee' : 'Activate employee'}
        message={`Are you sure you want to ${confirmTarget?.status === 'ACTIVE' ? 'deactivate' : 'activate'} ${confirmTarget?.full_name}?`}
        confirmLabel={confirmTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        confirmVariant={confirmTarget?.status === 'ACTIVE' ? 'danger' : 'success'}
      />
    </div>
  );
}
