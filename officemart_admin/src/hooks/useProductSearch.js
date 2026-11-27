
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient';

const DEBOUNCE_MS = 400;
const DEFAULT_LIMIT = 10;

export default function useProductSearch({
  q = '',
  category = '',
  status = '',
  page = 1,
  limit = DEFAULT_LIMIT,
}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [debouncedQuery, setDebouncedQuery] = useState(q);
  const [retryCount, setRetryCount] = useState(0);

  // Debounce từ khóa tìm kiếm 400ms.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(q.trim());
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [q]);

  // Gọi API và hủy request cũ khi tham số thay đổi.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/products', {
          params: {
            q: debouncedQuery,
            category,
            status,
            page,
            limit,
          },
          signal: controller.signal,
        });

        if (!active) return;

        const result = response.data;

        setData(Array.isArray(result.data) ? result.data : []);
        setTotal(Number(result.total) || 0);
      } catch (err) {
        if (
          err.code === 'ERR_CANCELED' ||
          err.name === 'CanceledError' ||
          controller.signal.aborted
        ) {
          return;
        }

        if (!active) return;

        setError(
          err.response?.data?.message ||
          err.message ||
          'Không thể tải danh sách sản phẩm'
        );
        setData([]);
        setTotal(0);
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    debouncedQuery,
    category,
    status,
    page,
    limit,
    retryCount,
  ]);

  const retry = useCallback(() => {
    setRetryCount((current) => current + 1);
  }, []);

  return {
    data,
    total,
    loading,
    error,
    retry,
  };
}
