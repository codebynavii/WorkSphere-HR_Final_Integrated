import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useApiList } from './useApiList';

describe('useApiList', () => {
  it('loads paginated results and exposes count/totalPages', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ data: { count: 25, results: [{ id: 1 }, { id: 2 }] } });

    const { result } = renderHook(() => useApiList(fetchFn, {}));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.rows).toHaveLength(2);
    expect(result.current.count).toBe(25);
    expect(result.current.totalPages).toBe(3); // 25 items / 10 per page, rounded up
    expect(fetchFn).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }));
  });

  it('handles a plain array response (non-paginated) by treating it as one full page', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ data: [{ id: 1 }, { id: 2 }, { id: 3 }] });

    const { result } = renderHook(() => useApiList(fetchFn, {}));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.rows).toHaveLength(3);
    expect(result.current.count).toBe(3);
  });

  it('clears rows and surfaces the error when the fetch fails', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() => useApiList(fetchFn, {}));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.rows).toEqual([]);
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('re-fetches page 1 when params change', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ data: { count: 1, results: [{ id: 1 }] } });

    const { result, rerender } = renderHook(({ params }) => useApiList(fetchFn, params), {
      initialProps: { params: { search: 'a' } },
    });
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => result.current.setPage(1));
    fetchFn.mockClear();

    rerender({ params: { search: 'b' } });
    await waitFor(() => expect(fetchFn).toHaveBeenCalledWith(expect.objectContaining({ search: 'b', page: 1 })));
  });
});
