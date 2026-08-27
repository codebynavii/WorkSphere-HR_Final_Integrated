import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../context/ToastContext';

const STORAGE_KEY = 'ws_org_settings';
const DEFAULTS = { orgName: 'WorkSphere HR', orgEmail: 'hr@worksphere.com', workingHours: 8, weekStart: 'Monday' };

export default function AdminSettings() {
  const toast = useToast();
  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setForm(JSON.parse(saved));
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    toast.success('Settings saved successfully.');
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Configure basic organization preferences" />

      <div className="ws-card ws-card-body" style={{ maxWidth: 560 }}>
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="ws-form-label">Organization Name</label>
            <input className="form-control" value={form.orgName} onChange={(e) => setForm((f) => ({ ...f, orgName: e.target.value }))} />
          </div>
          <div className="mb-3">
            <label className="ws-form-label">Organization Email</label>
            <input type="email" className="form-control" value={form.orgEmail} onChange={(e) => setForm((f) => ({ ...f, orgEmail: e.target.value }))} />
          </div>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="ws-form-label">Default Working Hours / Day</label>
              <input type="number" min="1" max="24" className="form-control" value={form.workingHours} onChange={(e) => setForm((f) => ({ ...f, workingHours: e.target.value }))} />
            </div>
            <div className="col-md-6">
              <label className="ws-form-label">Week Starts On</label>
              <select className="form-select" value={form.weekStart} onChange={(e) => setForm((f) => ({ ...f, weekStart: e.target.value }))}>
                <option>Sunday</option>
                <option>Monday</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-ws-primary px-4">Save Settings</button>
        </form>
      </div>
    </div>
  );
}
