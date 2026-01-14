// BEFORE (likely):
// import React from 'react';

// AFTER:
import React, { useEffect } from 'react';
// or simply:
// import { useEffect } from 'react';
import Navbar from '../components/Navbar'
import Books from '../components/Books'   // ✅ Import Books
import Footer from '../components/Footer' // ✅ Import Footer

const BookPage = () => {

  useEffect(() => {
      window.scrollTo(0,0);
    }, []);
  return (
    <>
      <Navbar />
      <Books />
      <Footer />
    </>
  )
}

export default BookPage
