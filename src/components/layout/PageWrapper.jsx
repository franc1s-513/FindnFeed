import React from 'react';
import Navbar from './Navbar';
import { motion } from 'framer-motion';

export default function PageWrapper({ children }) {
  return (
    <>
      <Navbar />
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.3 }}
        className="page-container"
      >
        {children}
      </motion.div>
    </>
  );
}
