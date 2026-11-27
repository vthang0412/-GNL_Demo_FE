
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import useProducts from '../hooks/useProducts';
import ProductTable from '../components/ProductTable';
import api from '../api/axiosClient';

export default function ProductList() {
  const navigate = useNavigate();

  const {
    products,
    setProducts,
    loading,
    error,
    fetchProducts,
  } = useProducts();

  const [confirmProduct, setConfirmProduct] = useState(null);
  const [toast, setToast] = useState('');

  const handleDelete = async () => {
    if (!confirmProduct) return;

    try {
      await api.delete(`/products/${confirmProduct.id}`);

      setProducts((current) =>
        current.filter((p) => p.id !== confirmProduct.id)
      );

      setToast('Đã xoá sản phẩm');
      setConfirmProduct(null);

      window.setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setToast(
        err.response?.data?.message ||
        'Không thể xoá sản phẩm'
      );
      setConfirmProduct(null);
      window.setTimeout(() => setToast(''), 3000);
    }
  };

  return (
    <main className="main-content">
      <div className="page-heading">
        <h1>Sản phẩm</h1>

        <button
          type="button"
          className="add-button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <p data-testid="loading">Đang tải sản phẩm...</p>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="error-message">
          <p>{error}</p>

          <button
            type="button"
            data-testid="retry-button"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="empty-state">
          Không có sản phẩm nào
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={(id) => navigate(`/products/${id}/edit`)}
          onDelete={setConfirmProduct}
        />
      )}

      {confirmProduct && (
        <div className="dialog-overlay">
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            data-testid="confirm-dialog"
          >
            <h3>Xác nhận xoá</h3>

            <p>
              Bạn có chắc muốn xoá sản phẩm
              {' '}<strong>{confirmProduct.name}</strong>?
            </p>

            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                onClick={() => setConfirmProduct(null)}
              >
                Huỷ
              </button>

              <button
                type="button"
                data-testid="confirm-yes"
                onClick={handleDelete}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
