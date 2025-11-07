'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LimitsPage() {
  const [zoneRows, setZoneRows] = useState([]);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [editingLimits, setEditingLimits] = useState({});
  const router = useRouter();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    if (!isAdmin || !storedUser || storedUser.role !== 'admin') {
      router.push('/admin-login');
      return;
    }
    fetchZones();
  }, [router]);

  const fetchZones = async () => {
    setZonesLoading(true);
    try {
      const res = await fetch('/api/zones');
      const data = await res.json();
      setZoneRows(data);
      // Initialize editing limits with current limits
      const initialLimits = {};
      data.forEach((z) => {
        initialLimits[z.zone] = z.limit;
      });
      setEditingLimits(initialLimits);
    } catch (e) {
      console.error('Failed to fetch zones', e);
    } finally {
      setZonesLoading(false);
    }
  };

  const updateZoneLimit = async (zone, newLimit) => {
    const limitValue = Number(newLimit);
    if (isNaN(limitValue) || limitValue < 0) {
      alert('Please enter a valid number (0 or greater)');
      return;
    }

    try {
      const res = await fetch(`/api/zones/${encodeURIComponent(zone)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit: limitValue }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update limit');
      }
      const updated = await res.json();
      setZoneRows((prev) => prev.map((z) => (z.zone === updated.zone ? { ...z, limit: updated.limit, remaining: Math.max(0, updated.limit - (z.count || 0)) } : z)));
      setEditingLimits((prev) => ({ ...prev, [zone]: updated.limit }));
      alert(`Successfully updated limit for ${zone} to ${updated.limit}`);
    } catch (e) {
      console.error('Update limit failed', e);
      alert(`Failed to update limit: ${e.message}`);
    }
  };

  const handleLimitChange = (zone, value) => {
    setEditingLimits((prev) => ({ ...prev, [zone]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-rose-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">Zone Limits Management</h1>
            <p className="text-gray-600">View current counts and edit max limits per zone.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => router.push('/admin')} className="bg-white border border-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-xl hover:bg-gray-50">Back to Dashboard</button>
            <button onClick={fetchZones} className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold py-2 px-4 rounded-xl">Refresh</button>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Zone</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Registered</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Limit</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Remaining</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Update</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {zonesLoading ? (
                  <tr><td colSpan={5} className="px-6 py-6 text-center text-gray-500">Loading zones...</td></tr>
                ) : zoneRows.length > 0 ? (
                  zoneRows.map((z) => {
                    const currentEditValue = editingLimits[z.zone] !== undefined ? editingLimits[z.zone] : z.limit;
                    const hasChanged = currentEditValue !== z.limit;
                    return (
                      <tr key={z.zone} className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-sm font-medium text-gray-900">{z.zone}</td>
                        <td className="px-6 py-3 text-sm text-gray-900">{z.count}</td>
                        <td className="px-6 py-3 text-sm text-gray-900">
                          <input
                            type="number"
                            min={0}
                            value={currentEditValue}
                            onChange={(e) => handleLimitChange(z.zone, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateZoneLimit(z.zone, e.target.value);
                              }
                            }}
                            className="w-28 border-2 border-gray-200 rounded-xl px-3 py-1 focus:outline-none focus:border-red-500"
                          />
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-900">{Math.max(0, currentEditValue - (z.count || 0))}</td>
                        <td className="px-6 py-3 text-sm">
                          <button
                            onClick={() => updateZoneLimit(z.zone, currentEditValue)}
                            disabled={!hasChanged}
                            className={`font-semibold py-1.5 px-3 rounded-lg shadow-sm transition-all ${
                              hasChanged
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white cursor-pointer'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={5} className="px-6 py-6 text-center text-gray-500">No zones found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


