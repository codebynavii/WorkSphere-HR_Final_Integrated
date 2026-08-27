import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

export default function DataTable({
  columns, rows, loading, emptyTitle, emptySubtitle,
  page = 1, totalPages = 1, onPageChange,
}) {
  if (loading) return <LoadingSpinner label="Loading records..." />;

  if (!rows || rows.length === 0) {
    return (
      <div className="ws-table-wrap">
        <EmptyState title={emptyTitle} subtitle={emptySubtitle} />
      </div>
    );
  }

  return (
    <div>
      <div className="ws-table-wrap">
        <table className="ws-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <span className="small text-muted">Page {page} of {totalPages}</span>
          <div className="d-flex gap-2">
            <button
              className="btn btn-sm btn-ws-outline"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <i className="bi bi-chevron-left"></i> Prev
            </button>
            <button
              className="btn btn-sm btn-ws-outline"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
