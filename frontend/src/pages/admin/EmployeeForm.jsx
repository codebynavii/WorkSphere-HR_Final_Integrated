import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import LoadingSpinner from '../../components/LoadingSpinner';
import { employeeService } from '../../services/employeeService';
import { departmentService, designationService } from '../../services/departmentService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  employee_id: '', first_name: '', last_name: '', email: '', phone: '',
  gender: 'OTHER', date_of_birth: '', joining_date: '', department: '', designation: '',
  employment_type: 'FULL_TIME', manager: '', address: '', city: '', status: 'ACTIVE',
  role: 'EMPLOYEE', password: '',
};

export default function EmployeeForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    departmentService.list({ page_size: 100, is_active: true }).then(({ data }) => setDepartments(data.results || data));
    designationService.list({ page_size: 100, is_active: true }).then(({ data }) => setDesignations(data.results || data));
    employeeService.list({ page_size: 200, status: 'ACTIVE' }).then(({ data }) => setManagers(data.results || data));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    employeeService.get(id).then(({ data }) => {
      setForm({
        employee_id: data.employee_id, first_name: data.first_name, last_name: data.last_name,
        email: data.email, phone: data.phone || '', gender: data.gender, date_of_birth: data.date_of_birth || '',
        joining_date: data.joining_date, department: data.department, designation: data.designation,
        employment_type: data.employment_type, manager: data.manager || '', address: data.address || '',
        city: data.city || '', status: data.status, role: data.role || 'EMPLOYEE', password: '',
      });
      if (data.profile_photo) setPhotoPreview(data.profile_photo);
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Image must be smaller than 3MB.');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!form.employee_id.trim()) next.employee_id = 'Employee ID is required.';
    if (!form.first_name.trim()) next.first_name = 'First name is required.';
    if (!form.last_name.trim()) next.last_name = 'Last name is required.';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.joining_date) next.joining_date = 'Joining date is required.';
    if (!form.department) next.department = 'Department is required.';
    if (!form.designation) next.designation = 'Designation is required.';
    if (form.manager && String(form.manager) === String(id)) next.manager = 'An employee cannot be their own manager.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'password' && !value) return;
      if (value !== '' && value !== null && value !== undefined) payload.append(key, value);
    });
    if (photoFile) payload.append('profile_photo', photoFile);

    setSubmitting(true);
    try {
      if (isEdit) {
        await employeeService.update(id, payload);
        toast.success('Employee updated successfully.');
      } else {
        await employeeService.create(payload);
        toast.success('Employee added successfully.');
      }
      navigate('/admin/employees');
    } catch (err) {
      const data = err?.response?.data?.errors;
      if (data && typeof data === 'object') setErrors(data);
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading employee..." />;

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit Employee' : 'Add Employee'} subtitle="Fill in the employee's details below" />

      <form onSubmit={handleSubmit}>
        <div className="ws-card ws-card-body mb-3">
          <div className="d-flex align-items-center gap-3 mb-4">
            {photoPreview ? (
              <img src={photoPreview} alt="Profile preview" className="ws-avatar-lg" />
            ) : (
              <div className="ws-avatar-lg"><i className="bi bi-person-fill"></i></div>
            )}
            <div>
              <label className="btn btn-ws-outline btn-sm mb-0">
                <i className="bi bi-upload me-1"></i>Upload photo
                <input type="file" accept="image/*" hidden onChange={handlePhotoChange} />
              </label>
              <div className="text-muted small mt-1">JPG or PNG, up to 3MB.</div>
            </div>
          </div>

          <h6 className="fw-semibold mb-3">Personal Information</h6>
          <div className="row g-3 mb-4">
            <Field label="Employee ID" error={errors.employee_id}>
              <input className={inputClass(errors.employee_id)} value={form.employee_id} onChange={handleChange('employee_id')} disabled={isEdit} />
            </Field>
            <Field label="First Name" error={errors.first_name}>
              <input className={inputClass(errors.first_name)} value={form.first_name} onChange={handleChange('first_name')} />
            </Field>
            <Field label="Last Name" error={errors.last_name}>
              <input className={inputClass(errors.last_name)} value={form.last_name} onChange={handleChange('last_name')} />
            </Field>
            <Field label="Gender">
              <select className="form-select" value={form.gender} onChange={handleChange('gender')}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </Field>
            <Field label="Date of Birth">
              <input type="date" className="form-control" value={form.date_of_birth} onChange={handleChange('date_of_birth')} />
            </Field>
          </div>

          <h6 className="fw-semibold mb-3">Contact Information</h6>
          <div className="row g-3 mb-4">
            <Field label="Email" error={errors.email}>
              <input type="email" className={inputClass(errors.email)} value={form.email} onChange={handleChange('email')} />
            </Field>
            <Field label="Phone">
              <input className="form-control" value={form.phone} onChange={handleChange('phone')} />
            </Field>
            <Field label="City">
              <input className="form-control" value={form.city} onChange={handleChange('city')} />
            </Field>
            <Field label="Address" full>
              <input className="form-control" value={form.address} onChange={handleChange('address')} />
            </Field>
          </div>

          <h6 className="fw-semibold mb-3">Employment Information</h6>
          <div className="row g-3 mb-4">
            <Field label="Joining Date" error={errors.joining_date}>
              <input type="date" className={inputClass(errors.joining_date)} value={form.joining_date} onChange={handleChange('joining_date')} />
            </Field>
            <Field label="Department" error={errors.department}>
              <select className={inputClass(errors.department, 'form-select')} value={form.department} onChange={handleChange('department')}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Designation" error={errors.designation}>
              <select className={inputClass(errors.designation, 'form-select')} value={form.designation} onChange={handleChange('designation')}>
                <option value="">Select designation</option>
                {designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Employment Type">
              <select className="form-select" value={form.employment_type} onChange={handleChange('employment_type')}>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERN">Intern</option>
              </select>
            </Field>
            <Field label="Manager" error={errors.manager}>
              <select className={inputClass(errors.manager, 'form-select')} value={form.manager} onChange={handleChange('manager')}>
                <option value="">No manager</option>
                {managers.filter((m) => String(m.id) !== String(id)).map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className="form-select" value={form.status} onChange={handleChange('status')}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </Field>
          </div>

          <h6 className="fw-semibold mb-3">Login & Access</h6>
          <div className="row g-3">
            <Field label="System Role">
              <select className="form-select" value={form.role} onChange={handleChange('role')}>
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
              </select>
            </Field>
            <Field label={isEdit ? 'Reset Password (optional)' : 'Initial Password (optional)'}>
              <input type="text" className="form-control" value={form.password} onChange={handleChange('password')} placeholder={isEdit ? 'Leave blank to keep current password' : 'Leave blank to auto-generate'} />
            </Field>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-ws-primary px-4" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Employee'}
          </button>
          <button type="button" className="btn btn-ws-outline px-4" onClick={() => navigate('/admin/employees')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

function inputClass(error, base = 'form-control') {
  return `${base} ${error ? 'is-invalid' : ''}`;
}

function Field({ label, error, full, children }) {
  return (
    <div className={full ? 'col-12' : 'col-md-4'}>
      <label className="ws-form-label">{label}</label>
      {children}
      {error && <div className="invalid-feedback">{Array.isArray(error) ? error[0] : error}</div>}
    </div>
  );
}
