import React, { useEffect } from 'react'
import Navbar from '../components/Navbar'   // adjust path if needed
import About from '../components/About'     // adjust path if needed
import Footer from '../components/Footer'   // adjust path if needed

const AboutPage = () => {

  useEffect(() => {
    window.scrollTo(0,0);
  }, []);
  return (
    <>
      <Navbar />
      <About />
      <Footer />
    </>
  )
}

export default AboutPage
