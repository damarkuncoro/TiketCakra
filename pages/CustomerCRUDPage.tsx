import React, { useEffect } from 'react';
import CustomerManagement from '../components/customer/CustomerManagement';

/**
 * Halaman untuk manajemen CRUD customer
 */
const CustomerCRUDPage: React.FC = () => {
  useEffect(() => {
    console.log('🚀 CustomerCRUDPage: Component mounted');
    return () => {
      console.log('🔚 CustomerCRUDPage: Component unmounted');
    };
  }, []);

  console.log('🔄 CustomerCRUDPage: Rendering page');
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CustomerManagement />
      </div>
    </div>
  );
};

export default CustomerCRUDPage;