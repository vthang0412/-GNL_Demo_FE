
export default function ProductRow({
  product,
  onEdit,
  onDelete,
}) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'decimal',
      maximumFractionDigits: 0,
    }).format(price) + ' ₫';
  };

  const isActive = product.status === 'active';

  const isOutOfStock = Number(product.stock) === 0;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">
        {product.name}
      </td>

      <td data-label="SKU">
        {product.sku}
      </td>

      <td data-label="Danh mục">
        {product.categoryName || product.category}
      </td>

      <td data-label="Giá">
        {formatPrice(product.price)}
      </td>

      <td data-label="Tồn kho">
        {isOutOfStock ? (
          <span className="out-of-stock">
            Hết hàng
          </span>
        ) : (
          product.stock
        )}
      </td>

      <td data-label="Trạng thái">
        <span
          className={`status-badge ${
            isActive ? 'active' : 'inactive'
          }`}
        >
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>

      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            className="edit-button"
            data-testid="edit-button"
            onClick={() => onEdit(product.id)}
          >
            Sửa
          </button>

          <button
            type="button"
            className="delete-button"
            data-testid="delete-button"
            onClick={() => onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
