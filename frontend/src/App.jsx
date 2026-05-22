import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FloorView from './pages/FloorView';
import OrderScreen from './pages/OrderScreen';
import Kitchen from './pages/Kitchen';
import Reports from './pages/Reports';
import Terminal from './pages/Terminal';
import CustomerOrder from './pages/CustomerOrder';
import QRCodes from './pages/QRCodes';
import TableOrders from './pages/TableOrders';
import ProductsManagement from './pages/ProductsManagement';
import Layout from './components/Layout';
import ProductList from './ProductList';

function App() {
  const { token } = useAuthStore();

  return (
    <>
      <Router>
        <Routes>
          <Route path="/login" element={!token ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!token ? <Register /> : <Navigate to="/dashboard" />} />
          
          {/* Customer Order Route - No Auth Required */}
          <Route path="/customer-order/:qrCode" element={<CustomerOrder />} />
          
          <Route path="/" element={token ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<Navigate to="/terminal" />} />
            <Route path="terminal" element={<Terminal />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="floor" element={<FloorView />} />
            <Route path="order/:tableId" element={<OrderScreen />} />
            <Route path="table-orders/:tableId" element={<TableOrders />} />
            <Route path="kitchen" element={<Kitchen />} />
            <Route path="reports" element={<Reports />} />
            <Route path="products" element={<ProductList />} />
            <Route path="products-management" element={<ProductsManagement />} />
            <Route path="qr-codes" element={<QRCodes />} />
          </Route>
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </>
  );
}

export default App;
