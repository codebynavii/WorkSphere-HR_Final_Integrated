import { useCallback, useEffect, useState } from 'react';

const PAGE_SIZE = 10;

export function useApiList(fetchFn, params, deps = []) {
  const [rows, setRows] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const paramsKey = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await fetchFn({ ...params, page });
      if (Array.isArray(data)) {
        setRows(data);
        setCount(data.length);
      } else {
        setRows(data.results || []);
        setCount(data.count || 0);
      }
    } catch (err) {
      setError(err);
      setRows([]);
      setCount(0);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, paramsKey, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [paramsKey]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return { rows, count, page, setPage, totalPages, loading, error, reload: load };
}
