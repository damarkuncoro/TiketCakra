import React, { useState } from 'react';
import { Icon } from '../layout/Icon';

interface ReplyTemplate {
  id: string;
  title: string;
  content: string;
  category: string;
}

interface TicketReplyTemplatesProps {
  onSelectTemplate: (content: string) => void;
  isVisible: boolean;
  onClose: () => void;
}

/**
 * Komponen template balasan cepat untuk customer service
 * Menyediakan template balasan yang sering digunakan
 */
const TicketReplyTemplates: React.FC<TicketReplyTemplatesProps> = ({
  onSelectTemplate,
  isVisible,
  onClose
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Template balasan yang tersedia
   */
  const templates: ReplyTemplate[] = [
    {
      id: '1',
      title: 'Konfirmasi Penerimaan Keluhan',
      category: 'general',
      content: `Terima kasih telah menghubungi kami.

Kami telah menerima keluhan Anda dan akan segera menindaklanjutinya. Tim teknis kami akan melakukan pengecekan dalam 1x24 jam.

Jika ada informasi tambahan yang diperlukan, kami akan menghubungi Anda melalui nomor yang terdaftar.

Terima kasih atas kesabaran Anda.

Salam,
Customer Service Team`
    },
    {
      id: '2',
      title: 'Permintaan Informasi Tambahan',
      category: 'technical',
      content: `Terima kasih atas laporan Anda.

Untuk dapat membantu menyelesaikan masalah ini dengan lebih baik, mohon dapat memberikan informasi tambahan berikut:

1. Waktu terjadinya gangguan
2. Perangkat yang digunakan
3. Pesan error yang muncul (jika ada)
4. Screenshot atau foto kondisi (jika memungkinkan)

Informasi ini akan membantu tim teknis kami dalam melakukan diagnosa yang lebih akurat.

Terima kasih atas kerjasamanya.

Salam,
Tim Teknis`
    },
    {
      id: '3',
      title: 'Jadwal Kunjungan Teknisi',
      category: 'technical',
      content: `Berdasarkan keluhan yang Anda sampaikan, kami akan mengirimkan teknisi untuk melakukan pengecekan langsung.

Jadwal kunjungan:
- Tanggal: [Tanggal]
- Waktu: [Waktu]
- Teknisi: [Nama Teknisi]

Mohon pastikan ada yang dapat ditemui di lokasi pada waktu tersebut. Jika jadwal tidak sesuai, silakan hubungi kami untuk penjadwalan ulang.

Terima kasih.

Salam,
Customer Service Team`
    },
    {
      id: '4',
      title: 'Masalah Telah Diselesaikan',
      category: 'resolution',
      content: `Kami informasikan bahwa masalah yang Anda laporkan telah berhasil diselesaikan.

Detail penyelesaian:
- Tanggal penyelesaian: [Tanggal]
- Solusi yang diterapkan: [Deskripsi solusi]
- Status: Selesai

Silakan lakukan pengecekan dan konfirmasi apakah layanan sudah berjalan normal kembali.

Jika masih mengalami kendala, jangan ragu untuk menghubungi kami kembali.

Terima kasih atas kesabaran Anda.

Salam,
Customer Service Team`
    },
    {
      id: '5',
      title: 'Permintaan Maaf atas Keterlambatan',
      category: 'general',
      content: `Kami mohon maaf atas keterlambatan dalam menanggapi keluhan Anda.

Kami memahami bahwa hal ini dapat menimbulkan ketidaknyamanan. Tim kami sedang bekerja keras untuk menyelesaikan masalah ini sesegera mungkin.

Sebagai bentuk permohonan maaf, kami akan memberikan:
- [Kompensasi/benefit yang diberikan]

Kami akan terus memberikan update perkembangan penyelesaian masalah ini.

Terima kasih atas pengertian dan kesabaran Anda.

Salam,
Customer Service Team`
    },
    {
      id: '6',
      title: 'Informasi Maintenance Terjadwal',
      category: 'maintenance',
      content: `Kami informasikan bahwa akan ada maintenance terjadwal pada:

Tanggal: [Tanggal]
Waktu: [Waktu mulai] - [Waktu selesai]
Area yang terpengaruh: [Area]
Dampak: Gangguan layanan sementara

Selama periode maintenance, layanan mungkin akan mengalami gangguan atau tidak dapat diakses.

Kami mohon maaf atas ketidaknyamanan yang mungkin terjadi.

Terima kasih atas pengertian Anda.

Salam,
Tim Operasional`
    },
    {
      id: '7',
      title: 'Eskalasi ke Tim Spesialis',
      category: 'escalation',
      content: `Terima kasih atas laporan Anda.

Karena kompleksitas masalah yang dilaporkan, kami akan mengalihkan kasus ini ke tim spesialis kami untuk penanganan lebih lanjut.

Tim spesialis akan menghubungi Anda dalam 2x24 jam untuk:
- Analisis mendalam terhadap masalah
- Koordinasi solusi yang tepat
- Timeline penyelesaian yang lebih akurat

Kami akan memastikan masalah ini mendapat prioritas penanganan.

Terima kasih atas kesabaran Anda.

Salam,
Customer Service Team`
    }
  ];

  /**
   * Kategori template yang tersedia
   */
  const categories = [
    { id: 'all', name: 'Semua Template' },
    { id: 'general', name: 'Umum' },
    { id: 'technical', name: 'Teknis' },
    { id: 'resolution', name: 'Penyelesaian' },
    { id: 'maintenance', name: 'Maintenance' },
    { id: 'escalation', name: 'Eskalasi' }
  ];

  /**
   * Filter template berdasarkan kategori dan pencarian
   */
  const filteredTemplates = templates.filter(template => {
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesSearch = template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  /**
   * Handle pemilihan template
   */
  const handleSelectTemplate = (template: ReplyTemplate) => {
    onSelectTemplate(template.content);
    onClose();
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Icon name="fas fa-file-alt" className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Template Balasan
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <Icon name="fas fa-times" className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter dan Pencarian */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Kategori Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Kategori
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Pencarian */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cari Template
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari berdasarkan judul atau konten..."
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-md pl-10 pr-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
                />
                <Icon name="fas fa-search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Daftar Template */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8">
              <Icon name="fas fa-search" className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Tidak ada template yang ditemukan</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTemplates.map(template => (
                <div
                  key={template.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                  onClick={() => handleSelectTemplate(template)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {template.title}
                    </h4>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full">
                      {categories.find(cat => cat.id === template.category)?.name}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                    {template.content.substring(0, 200)}...
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Klik untuk menggunakan template
                    </span>
                    <Icon name="fas fa-arrow-right" className="w-4 h-4 text-blue-600" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {filteredTemplates.length} template tersedia
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketReplyTemplates;