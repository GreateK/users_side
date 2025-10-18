import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from "./pages/blocks/Header";
import { CartPage, CartProvider } from './pages/CartPage'; 
import AboutUs from './pages/AboutUsPage';
import CatalogPage from './pages/CatalogPage';
import ProductDetail from './pages/ProductDetail';
import PaymentResult from './pages/PaymentResult';
import CheckoutSuccess from "./pages/CheckoutSuccess";
import CheckoutFail from "./pages/CheckoutFail";

function App() {
  return (
    <CartProvider>
      <Router>
        <Header/>
        <Routes>
          <Route path="/" element={<AboutUs />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/payment/success" element={<PaymentResult type="success" />} />
          <Route path="/payment/fail" element={<PaymentResult type="fail" />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/fail" element={<CheckoutFail />} />
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;
