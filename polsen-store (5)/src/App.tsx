import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { CartProvider } from './CartContext';
import { AuthProvider } from './AuthContext';
import { NewsletterModal } from './components/NewsletterModal';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { HelmetProvider } from 'react-helmet-async';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { OrderSuccess } from './pages/OrderSuccess';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/order-success" element={<OrderSuccess />} />
                  {/* Fallback for collections */}
                  <Route path="/collection/:category" element={<Home />} />
                  <Route path="/new-arrivals" element={<Home />} />
                  <Route path="/sales" element={<Home />} />
                </Routes>
              </main>
              <Footer />
              <NewsletterModal />
              <ScrollToTopButton />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}
