import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { employeeService } from '../../services/employeeService';
import { attendanceService } from '../../services/attendanceService';
import { leaveService } from '../../services/leaveService';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeDetails({ backTo = '/admin/employees' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      employeeService.get(id),
      attendanceService.list({ employee: id, page_size: 5 }),
      leaveService.list({ employee: id, page_size: 5 }),
    ]).then(([empRes, attRes, leaveRes]) => {
      setEmployee(empRes.data);
      setAttendance(attRes.data.results || attRes.data);
      setLeaves(leaveRes.data.results || leaveRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading employee profile..." />;
  if (!employee) return <EmptyState title="Employee not found" />;

  const canEdit = user.role === 'ADMIN';
  const presentCount = attendance.filter((a) => a.status === 'PRESENT' || a.status === 'HALF_DAY').length;

  return (
    <div>
      <PageHeader
        title={employee.full_name}
        subtitle={`${employee.designation_name} · ${employee.department_name}`}
        actions={
          <>
            <button className="btn btn-ws-outline" onClick={() => navigate(backTo)}><i className="bi bi-arrow-left me-1"></i>Back</button>
            {canEdit && <Link to={`/admin/employees/${id}/edit`} className="btn btn-ws-primary"><i className="bi bi-pencil me-1"></i>Edit</Link>}
          </>
        }
      />

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="ws-card ws-card-body text-center">
            {employee.profile_photo ? (
              <img src={employee.profile_photo} alt={employee.full_name} className="ws-avatar-lg mx-auto" />
            ) : (
              <div className="ws-avatar-lg mx-auto"><i className="bi bi-person-fill"></i></div>
            )}
            <h5 className="fw-bold mt-3 mb-0">{employee.full_name}</h5>
            <div className="text-muted small mb-2">{employee.employee_id}</div>
            <StatusBadge status={employee.status} />
            <hr />
            <div className="text-start small">
              <DetailRow icon="bi-envelope" label="Email" value={employee.email} />
              <DetailRow icon="bi-telephone" label="Phone" value={employee.phone || '—'} />
              <DetailRow icon="bi-geo-alt" label="City" value={employee.city || '—'} />
              <DetailRow icon="bi-calendar-event" label="Joined" value={employee.joining_date} />
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="ws-card ws-card-body mb-3">
            <h6 className="fw-semibold mb-3">Employment Information</h6>
            <div className="row g-3">
              <DetailCol label="Department" value={employee.department_name} />
              <DetailCol label="Designation" value={employee.designation_name} />
              <DetailCol label="Employment Type" value={employee.employment_type?.replaceAll('_', ' ')} />
              <DetailCol label="Manager" value={employee.manager_detail?.full_name || 'None'} />
              <DetailCol label="System Role" value={employee.role || '—'} />
              <DetailCol label="Address" value={employee.address || '—'} />
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <div className="ws-card ws-card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="fw-semibold mb-0">Attendance Summary</h6>
                  <span className="ws-badge ws-badge-success">{presentCount}/{attendance.length} present</span>
                </div>
                {attendance.length === 0 ? <EmptyState title="No attendance records" subtitle="" /> : attendance.map((a) => (
                  <div key={a.id} className="d-flex justify-content-between py-2 border-bottom small">
                    <span>{a.date}</span>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            </div>
            <div className="col-md-6">
              <div className="ws-card ws-card-body">
                <h6 className="fw-semibold mb-2">Leave Summary</h6>
                {leaves.length === 0 ? <EmptyState title="No leave records" subtitle="" /> : leaves.map((l) => (
                  <div key={l.id} className="d-flex justify-content-between py-2 border-bottom small">
                    <span>{l.leave_type_name} ({l.number_of_days}d)</span>
                    <StatusBadge status={l.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="d-flex align-items-center gap-2 py-1">
      <i className={`bi ${icon} text-muted`}></i>
      <span className="text-muted">{label}:</span>
      <span className="fw-medium">{value}</span>
    </div>
  );
}

function DetailCol({ label, value }) {
  return (
    <div className="col-md-4">
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{value}</div>
    </div>
  );
}
