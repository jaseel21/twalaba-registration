'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uniqueZones, setUniqueZones] = useState(['All']);
  const [filters, setFilters] = useState({ search: '', zone: 'All' });
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingRegistration, setEditingRegistration] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '', institutionName: '', institutionPlace: '', institutionZone: '' });
  const router = useRouter();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    if (!isAdmin || !storedUser || storedUser.role !== 'admin') {
      router.push('/admin-login');
      return;
    }
    fetchRegistrations();
  }, [router]);

  useEffect(() => {
    if (registrations.length > 0) {
      const zones = [...new Set(registrations.map((reg) => reg.institutionZone))].sort();
      setUniqueZones(['All', ...zones]);
    }
  }, [registrations]);

  const fetchRegistrations = async () => {
    try {
      const res = await fetch('/api/registrations');
      const data = await res.json();
      setRegistrations(data);
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    router.push('/admin-login');
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setFilters({ search: '', zone: 'All' });
  };

  const exportToPDF = async () => {
    if (filteredRegistrations.length === 0) {
      alert('No data to export. Please apply filters to get registrations.');
      return;
    }

    try {
      // Dynamic import for Next.js client components
      const { default: jsPDF } = await import('jspdf');
      await import('jspdf-autotable');

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Title - Centered
      doc.setFontSize(18);
      doc.setTextColor(0, 0, 0); // Black color
      doc.text('Twalaba Conference - Registration Report', pageWidth / 2, 20, { align: 'center' });
      
      // Filter information - Centered
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0); // Black color
      const filterInfo = [];
      if (filters.zone !== 'All') {
        filterInfo.push(`Zone: ${filters.zone}`);
      }
      if (filters.search) {
        filterInfo.push(`Search: ${filters.search}`);
      }
      if (filterInfo.length > 0) {
        doc.text(`Filters Applied: ${filterInfo.join(' | ')}`, pageWidth / 2, 28, { align: 'center' });
      }
      
      // Report metadata - Centered
      const reportDate = new Date().toLocaleString();
      doc.text(`Generated on: ${reportDate}`, pageWidth / 2, 33, { align: 'center' });
      doc.text(`Total Records: ${filteredRegistrations.length}`, pageWidth / 2, 38, { align: 'center' });
      
      // Table data
      const tableData = filteredRegistrations.map((reg, index) => [
        index + 1,
        reg.fullName || 'N/A',
        reg.phone || 'N/A',
        reg.institutionName || 'N/A',
        reg.institutionPlace || 'N/A',
        reg.institutionZone || 'N/A',
        new Date(reg.createdAt).toLocaleDateString() || 'N/A'
      ]);

      // Auto table (v3+ API)
      const autoTableModule = await import('jspdf-autotable');
      const autoTableFn = autoTableModule.default || autoTableModule.autoTable;
      
      // Calculate optimal table width (use 95% of page width for better fit)
      const tableWidth = pageWidth * 0.95;
      const tableMargin = (pageWidth - tableWidth) / 2; // Center the table
      
      autoTableFn(doc, {
        startY: 45,
        head: [['#', 'Full Name', 'Phone', 'Institution', 'Place', 'Zone', 'Date']],
        body: tableData,
        theme: 'striped',
        showHead: 'firstPage', // Show header only on first page
        tableWidth: tableWidth, // Use calculated width
        headStyles: {
          fillColor: [0, 0, 0], // Black header background
          textColor: [255, 255, 255], // White text
          fontStyle: 'bold',
          fontSize: 10,
          halign: 'center' // Center align header text
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [0, 0, 0] // Black text
        },
        alternateRowStyles: {
          fillColor: [240, 240, 240] // Light gray for alternate rows
        },
        columnStyles: {
          0: { cellWidth: 'auto', halign: 'center' }, // # column - auto width, centered
          1: { cellWidth: 'auto', halign: 'left' }, // Full Name - auto width
          2: { cellWidth: 'auto', halign: 'left' }, // Phone - auto width
          3: { cellWidth: 'auto', halign: 'left' }, // Institution - auto width
          4: { cellWidth: 'auto', halign: 'left' }, // Place - auto width
          5: { cellWidth: 'auto', halign: 'center' }, // Zone - auto width, centered
          6: { cellWidth: 'auto', halign: 'center' }  // Date - auto width, centered
        },
        margin: { top: 45, left: tableMargin, right: tableMargin },
        styles: {
          overflow: 'linebreak',
          cellPadding: 3
        }
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(0, 0, 0); // Black color
        doc.text(
          `Page ${i} of ${pageCount} - Twalaba Conference Registration System`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      // Generate filename
      let filename = 'registrations';
      if (filters.zone !== 'All') {
        filename += `_${filters.zone.replace(/\s+/g, '_')}`;
      }
      if (filters.search) {
        filename += `_search_${filters.search.substring(0, 10).replace(/\s+/g, '_')}`;
      }
      filename += `_${new Date().toISOString().split('T')[0]}.pdf`;

      // Save PDF
      doc.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const exportToCSV = () => {
    if (filteredRegistrations.length === 0) {
      alert('No data to export. Please apply filters to get registrations.');
      return;
    }

    try {
      // CSV Headers
      const headers = ['#', 'Full Name', 'Phone', 'Institution', 'Place', 'Zone', 'Date'];
      
      // Convert data to CSV rows
      const csvRows = [
        headers.join(','),
        ...filteredRegistrations.map((reg, index) => {
          const row = [
            index + 1,
            `"${(reg.fullName || 'N/A').replace(/"/g, '""')}"`,
            `"${(reg.phone || 'N/A').replace(/"/g, '""')}"`,
            `"${(reg.institutionName || 'N/A').replace(/"/g, '""')}"`,
            `"${(reg.institutionPlace || 'N/A').replace(/"/g, '""')}"`,
            `"${(reg.institutionZone || 'N/A').replace(/"/g, '""')}"`,
            `"${new Date(reg.createdAt).toLocaleDateString() || 'N/A'}"`
          ];
          return row.join(',');
        })
      ];

      // Combine all rows
      const csvContent = csvRows.join('\n');

      // Generate filename
      let filename = 'registrations';
      if (filters.zone !== 'All') {
        filename += `_${filters.zone.replace(/\s+/g, '_')}`;
      }
      if (filters.search) {
        filename += `_search_${filters.search.substring(0, 10).replace(/\s+/g, '_')}`;
      }
      filename += `_${new Date().toISOString().split('T')[0]}.csv`;

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error generating CSV:', error);
      alert('Failed to generate CSV. Please try again.');
    }
  };

  

  const openEdit = (reg) => {
    setEditingRegistration(reg);
    setEditForm({
      fullName: reg.fullName || '',
      phone: reg.phone || '',
      institutionName: reg.institutionName || '',
      institutionPlace: reg.institutionPlace || '',
      institutionZone: reg.institutionZone || '',
    });
    setIsEditOpen(true);
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    setEditingRegistration(null);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editingRegistration?._id) return;
    try {
      const res = await fetch(`/api/registrations/${editingRegistration._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error('Failed to update');
      const updated = await res.json();
      setRegistrations((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      closeEdit();
    } catch (err) {
      console.error('Update failed:', err);
      alert('Failed to update registration');
    }
  };

  const deleteRegistration = async (reg) => {
    if (!reg?._id) return;
    const confirmed = window.confirm(`Delete registration for ${reg.fullName}?`);
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/registrations/${reg._id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setRegistrations((prev) => prev.filter((r) => r._id !== reg._id));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete registration');
    }
  };

  const filteredRegistrations = useMemo(() => {
    const list = Array.isArray(registrations) ? registrations : [];
    return list.filter((reg) => {
      // Search filter: if search is empty, match all; otherwise check all fields
      const searchTerm = filters.search.trim().toLowerCase();
      const matchesSearch = searchTerm === '' ||
        (reg.fullName?.toLowerCase().includes(searchTerm) ||
         reg.phone?.includes(filters.search) ||
         reg.institutionName?.toLowerCase().includes(searchTerm) ||
         reg.institutionPlace?.toLowerCase().includes(searchTerm));
      
      // Zone filter: if 'All' is selected, match all; otherwise match exact zone
      const matchesZone = filters.zone === 'All' || reg.institutionZone === filters.zone;
      
      return matchesSearch && matchesZone;
    });
  }, [registrations, filters]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-pink-50 to-rose-50">
        <div className="text-center">
          <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-red-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-2 text-gray-600">Loading registrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-72 h-72 bg-red-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">
              <svg className="inline w-8 h-8 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Admin Panel - All Registrations
            </h1>
            <p className="text-gray-600">Manage and view all user registrations</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-2 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            Logout
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex-1 relative">
              <label htmlFor="search" className="block text-sm font-semibold text-gray-700 mb-2">
                <svg className="inline w-4 h-4 mr-1 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search (Name, Phone, Institution, Place)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  id="search"
                  name="search"
                  type="text"
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="block w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all duration-200"
                  placeholder="Search registrations..."
                />
              </div>
            </div>
            <div className="flex-1 relative">
              <label htmlFor="zone" className="block text-sm font-semibold text-gray-700 mb-2">
                <svg className="inline w-4 h-4 mr-1 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Filter by Zone
              </label>
              <div className="relative">
                <select
                  id="zone"
                  name="zone"
                  value={filters.zone}
                  onChange={handleFilterChange}
                  className="block w-full pl-4 pr-10 py-3 border-2 border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all duration-200 appearance-none bg-white"
                >
                  {uniqueZones.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
            <button
              onClick={handleClearFilters}
              className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 whitespace-nowrap"
            >
              Clear Filters
            </button>
            <div className="flex flex-col gap-2">
              <button
                onClick={exportToPDF}
                disabled={filteredRegistrations.length === 0}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 whitespace-nowrap flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </button>
              <button
                onClick={exportToCSV}
                disabled={filteredRegistrations.length === 0}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 whitespace-nowrap flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export CSV
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Showing {filteredRegistrations.length} of {registrations.length} registrations
            {filteredRegistrations.length > 0 && (
              <span className="ml-2 text-green-600 font-semibold">• Ready to export</span>
            )}
          </p>
        </div>

        {/* Quick Links */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => router.push('/admin/limits')}
            className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-black text-white font-semibold py-2 px-4 rounded-xl shadow-lg"
          >
            Open Zone Limits
          </button>
        </div>

        {/* Registrations Table */}
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Full Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Institution</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Place</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Zone</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRegistrations.length > 0 ? (
                  filteredRegistrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{reg.fullName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{reg.phone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{reg.institutionName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{reg.institutionPlace}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">{reg.institutionZone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(reg.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(reg)}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-1.5 px-3 rounded-lg shadow-sm transition-all"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteRegistration(reg)}
                            className="bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-semibold py-1.5 px-3 rounded-lg shadow-sm transition-all"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No registrations found matching the filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Limits moved to dedicated page */}

        {/* Refresh Button */}
        <div className="text-center mt-6">
          <button
            onClick={fetchRegistrations}
            className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-2 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            Refresh Data
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-gray-500">
            © 2025 Twalaba conference Registration System. All rights reserved.
          </p>
        </div>
      </div>

      {/* Custom Animation Styles */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Edit Registration</h2>
              <button onClick={closeEdit} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <form onSubmit={submitEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input name="fullName" value={editForm.fullName} onChange={handleEditChange} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input name="phone" value={editForm.phone} onChange={handleEditChange} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                <input name="institutionName" value={editForm.institutionName} onChange={handleEditChange} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Place</label>
                <input name="institutionPlace" value={editForm.institutionPlace} onChange={handleEditChange} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500" required />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                <select name="institutionZone" value={editForm.institutionZone} onChange={handleEditChange} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500" required>
                  {uniqueZones.filter((z) => z !== 'All').map((zone) => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
                <button type="button" onClick={closeEdit} className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-pink-600 text-white font-semibold hover:from-red-700 hover:to-pink-700">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}