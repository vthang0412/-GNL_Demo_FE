// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.


import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { useEffect, useState } from 'react';

import ProductList from './pages/ProductList';
import ProductForm from './components/ProductForm';

export default function App() {
  const location = useLocation();
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + window.location.search
      );

      const timer = window.setTimeout(() => {
        setToast('');
      }, 3000);

      return () => window.clearTimeout(timer);
    }
  }, [location]);

  return (
    <div className="app">
      <header className="header">
        <div className="header-container">
          <h2>OfficeMart Admin</h2>
        </div>
      </header>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/products" replace />}
        />

        <Route
          path="/products"
          element={<ProductList />}
        />

        <Route
          path="/products/new"
          element={<ProductForm />}
        />

        <Route
          path="/products/:id/edit"
          element={<ProductForm />}
        />
      </Routes>
    </div>
  );
}
