
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient';

export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/products', {
        params: {
          page: 1,
          limit: 10,
        },
      });

      setProducts(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách sản phẩm'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    setProducts,
    loading,
    error,
    fetchProducts,
  };
}
