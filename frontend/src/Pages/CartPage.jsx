import React, { useEffect } from 'react';
import Navbar from '../components/Navbar'   // adjust path if different
import Cart from '../components/Cart'       // adjust path if different

const CartPage = () => {

  useEffect(() => {
      window.scrollTo(0,0);
    }, []);
  return (
    <>
      <Navbar />
      <Cart />
    </>
  )
}

export default CartPage