
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import useProductSearch from '../hooks/useProductSearch';

const LIMIT = 10;

export default function ProductList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc trạng thái bộ lọc từ URL.
  const keyword = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';

  const parsedPage = Number(searchParams.get('page'));
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0
      ? parsedPage
      : 1;

  // Dữ liệu danh mục.
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');

  // Trạng thái xóa sản phẩm.
  const [confirmProduct, setConfirmProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Thông báo.
  const [toast, setToast] = useState('');

  // Hook tìm kiếm và phân trang.
  const {
    data: products,
    total,
    loading,
    error,
    retry,
  } = useProductSearch({
    q: keyword,
    category,
    status,
    page,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Tải danh mục.
  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      try {
        const response = await api.get('/categories', {
          signal: controller.signal,
        });

        const result = response.data;

        setCategories(
          Array.isArray(result)
            ? result
            : Array.isArray(result.data)
              ? result.data
              : []
        );

        setCategoryError('');
      } catch (err) {
        if (
          err.code === 'ERR_CANCELED' ||
          err.name === 'CanceledError'
        ) {
          return;
        }

        setCategoryError(
          err.response?.data?.message ||
          'Không thể tải danh mục'
        );
      }
    };

    loadCategories();

    return () => controller.abort();
  }, []);

  // Tự xóa thông báo sau 3 giây.
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast('');
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // Cập nhật URL khi thay đổi bộ lọc.
  const updateSearchParams = (updates) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    setSearchParams(params);
  };

  // Xóa sản phẩm.
  const handleDelete = async () => {
    if (!confirmProduct || deleting) return;

    setDeleting(true);

    try {
      await api.delete(`/products/${confirmProduct.id}`);

      setConfirmProduct(null);
      setToast('Đã xóa sản phẩm');

      // Nếu xóa phần tử cuối cùng của trang,
      // quay lại trang trước nếu cần.
      const remainingOnPage = products.length - 1;

      if (remainingOnPage === 0 && page > 1) {
        updateSearchParams({ page: page - 1 });
      } else {
        retry();
      }
    } catch (err) {
      setToast(
        err.response?.data?.message ||
        'Không thể xóa sản phẩm'
      );
    } finally {
      setDeleting(false);
    }
  };

  // Điều hướng phân trang.
  const goToPage = (nextPage) => {
    const safePage = Math.min(
      Math.max(1, nextPage),
      totalPages
    );

    updateSearchParams({ page: safePage });
  };

  return (
    <main className="main-content">
      <div className="page-heading">
        <div>
          <h1>Sản phẩm</h1>
          <p>Quản lý danh sách sản phẩm</p>
        </div>

        <button
          type="button"
          className="add-button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* SEARCH VÀ FILTER */}
      <div className="product-toolbar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keyword}
          onChange={(event) => {
            updateSearchParams({
              q: event.target.value,
              page: 1,
            });
          }}
        />

        <select
          data-testid="category-filter"
          value={category}
          onChange={(event) => {
            updateSearchParams({
              category: event.target.value,
              page: 1,
            });
          }}
        >
          <option value="">Tất cả danh mục</option>

          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={status}
          onChange={(event) => {
            updateSearchParams({
              status: event.target.value,
              page: 1,
            });
          }}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {categoryError && (
        <p className="error-message" role="alert">
          {categoryError}
        </p>
      )}

      {/* KẾT QUẢ */}
      <div className="product-result-info">
        Tìm thấy {total} sản phẩm
      </div>

      {loading && (
        <p data-testid="loading">
          Đang tải sản phẩm...
        </p>
      )}

      {!loading && error && (
        <div
          data-testid="error-message"
          className="error-message"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            data-testid="retry-button"
            onClick={retry}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div
          data-testid="empty-state"
          className="empty-state"
        >
          Không có sản phẩm nào phù hợp
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={setConfirmProduct}
        />
      )}

      {/* PAGINATION */}
      {!loading && !error && total > 0 && (
        <div
          className="pagination"
          data-testid="pagination"
        >
          <button
            type="button"
            data-testid="page-prev"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            Trang trước
          </button>

          <span data-testid="page-current">
            {page} / {totalPages}
          </span>

          <button
            type="button"
            data-testid="page-next"
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Trang sau
          </button>
        </div>
      )}

      {/* CONFIRM DELETE */}
      {confirmProduct && (
        <div className="dialog-overlay">
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            data-testid="confirm-dialog"
          >
            <h3>Xác nhận xóa</h3>

            <p>
              Bạn có chắc muốn xóa sản phẩm{' '}
              <strong>{confirmProduct.name}</strong>?
            </p>

            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => setConfirmProduct(null)}
              >
                Hủy
              </button>

              <button
                type="button"
                data-testid="confirm-yes"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? 'Đang xóa...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
