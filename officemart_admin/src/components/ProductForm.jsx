
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState('');

  // Chặn gửi nhiều request liên tiếp
  const submittingRef = useRef(false);

  useEffect(() => {
    async function initialize() {
      try {
        setLoading(true);
        setPageError('');

        const categoryRequest = api.get('/categories');

        if (isEdit) {
          const [categoryResponse, productResponse] =
            await Promise.all([
              categoryRequest,
              api.get(`/products/${id}`),
            ]);

          setCategories(categoryResponse.data);

          const product = productResponse.data;

          setForm({
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: String(product.price),
            stock: String(product.stock),
            status: product.status,
          });
        } else {
          const categoryResponse = await categoryRequest;
          setCategories(categoryResponse.data);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setPageError('Không tìm thấy sản phẩm');
        } else {
          setPageError(
            err.response?.data?.message ||
            'Không thể tải dữ liệu biểu mẫu'
          );
        }
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [id, isEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    // Xoá lỗi của trường khi người dùng sửa
    setErrors((current) => ({
      ...current,
      [name]: '',
    }));
  };

  const validate = () => {
    const newErrors = {};

    const name = form.name.trim();

    if (name.length < 3 || name.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    if (!form.sku.trim()) {
      newErrors.sku = 'Vui lòng nhập SKU';
    } else if (!/^[A-Z]{3}-\d{4}$/.test(form.sku.trim())) {
      newErrors.sku = 'SKU phải có dạng ABC-1234';
    }

    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    if (
      form.price.trim() === '' ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }

    if (
      form.stock.trim() === '' ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    if (!validate()) return;

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});

    const payload = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post('/products', payload);
      }

      navigate('/products', {
        state: {
          toast: isEdit
            ? 'Đã cập nhật sản phẩm'
            : 'Đã thêm sản phẩm',
        },
      });
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message ||
        'Không thể lưu sản phẩm';

      if (status === 409) {
        setErrors({
          sku: message,
        });
      } else if (status === 404 && isEdit) {
        setPageError('Không tìm thấy sản phẩm');
      } else {
        setPageError(message);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p data-testid="loading">Đang tải...</p>;
  }

  if (pageError) {
    return (
      <div data-testid="error-message" className="error-message">
        {pageError}
      </div>
    );
  }

  return (
    <main className="main-content">
      <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>

          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
          />

          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>

          <input
            id="sku"
            name="sku"
            value={form.sku}
            onChange={handleChange}
          />

          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>

          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>

          <input
            id="price"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
          />

          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>

          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
          />

          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>

          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>

          <button
            type="submit"
            className="submit-button"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </main>
  );
}
