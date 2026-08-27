export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="ws-page-header">
      <div>
        <h1 className="ws-page-title">{title}</h1>
        {subtitle && <div className="ws-page-subtitle">{subtitle}</div>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}
