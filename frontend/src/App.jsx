import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./Pages/Home";
import SignUp from "./components/SignUp";

import CartPage from "./Pages/CartPage";
import AboutPage from "./Pages/AboutPage";
import BookPage from "./Pages/BookPage";
import ContactPage from "./Pages/ContactPage";
import Login from "./components/Login";
import Checkout from "./components/Checkout";
import MyOrders from './components/MyOrders';
import ProtectedRoute from "./Pages/ProtectedRoute";
import VerifyPaymentPage from "./Pages/VerifyPaymentPage"

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/books" element={<BookPage />} />
      <Route path="/contact" element={<ContactPage />} />

      <Route path="/checkout" element={<ProtectedRoute>
        <Checkout/>
      </ProtectedRoute>} />
      <Route path="/orders/verify" element={<VerifyPaymentPage/>}/>
      <Route path="/orders" element={<MyOrders/>}/>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
    </Routes>
  );
};

export default App;
