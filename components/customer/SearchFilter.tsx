import React from 'react';
import { SearchInput } from './components';

interface SearchFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

/**
 * Komponen pencarian dan filter pelanggan
 * Bertanggung jawab untuk menangani input pencarian
 */
const SearchFilter: React.FC<SearchFilterProps> = ({ searchTerm, onSearchChange }) => {
  return (
    <SearchInput
      value={searchTerm}
      onChange={onSearchChange}
      placeholder="Cari customer berdasarkan nama, nomor, telepon, atau alamat..."
    />
  );
};

export default SearchFilter;