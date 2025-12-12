import React from 'react';
import { Customer, Ticket } from '../../types';
import EmptyState from './EmptyState';

interface CustomersTableProps {
  customers: Customer[];
  allTickets?: Ticket[];
  onViewDetails: (customer: Customer) => void;
}

/**
 * Komponen tabel pelanggan untuk tampilan desktop
 * Bertanggung jawab untuk menampilkan daftar pelanggan dalam format tabel
 */
const CustomersTable: React.FC<CustomersTableProps> = ({ customers, allTickets = [], onViewDetails }) => {
  console.log("customers", customers);
  console.log("allTickets", allTickets);
  return (
    <div className="hidden md:block bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
            <tr>
              <th scope="col" className="px-6 py-3">Nomor Pelanggan</th>
              <th scope="col" className="px-6 py-3">Nama</th>
              <th scope="col" className="px-6 py-3">Speed</th>
              <th scope="col" className="px-6 py-3 text-center">Total Tiket</th>
              <th scope="col" className="px-6 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {customers.length > 0 ? (
              customers.map(customer => (
                <tr key={customer.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{customer.customerNumber}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                    {customer.name}
                  </td>
                  <td className="px-6 py-4">{customer.speed}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {console.log("allTickets", allTickets)}
                        {allTickets.filter(t => t.customerNumber === customer.customerNumber).length} tiket
                      </span>
                      {allTickets.filter(t => t.customerNumber === customer.customerNumber && (t.status === 'OPEN' || t.status === 'IN_PROGRESS')).length > 0 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                          {allTickets.filter(t => t.customerNumber === customer.customerNumber && (t.status === 'OPEN' || t.status === 'IN_PROGRESS')).length} terbuka
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => onViewDetails(customer)} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                      Lihat Detail
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>
                  <EmptyState />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomersTable;