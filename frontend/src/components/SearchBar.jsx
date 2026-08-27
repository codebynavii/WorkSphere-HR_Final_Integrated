export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="position-relative" style={{ maxWidth: 320 }}>
      <i className="bi bi-search position-absolute" style={{ left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ws-text-muted)' }}></i>
      <input
        type="text"
        className="form-control ps-5"
        style={{ borderRadius: 999 }}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
