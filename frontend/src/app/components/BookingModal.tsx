'use client';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { X } from 'lucide-react';

export default function BookingModal({ isOpen, onClose, onSuccess }: any) {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await apiFetch('/bookings', {
      method: 'POST',
      body: JSON.stringify({ title, start: new Date(start).toISOString(), end: new Date(end).toISOString() }),
    });

    const data = await res.json();

    if (res.ok) {
      onSuccess();
      onClose();  
      setTitle(''); setStart(''); setEnd('');
    } else {
      setError(data.message || 'Error creating booking');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-gray-800">New Booking</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input 
              required type="text" className="w-full p-2 border rounded-md mt-1 text-black"
              value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g.: Project meeting"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Start</label>
            <input 
              required type="datetime-local" className="w-full p-2 border rounded-md mt-1 text-black"
              value={start} onChange={(e) => setStart(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">End</label>
            <input 
              required type="datetime-local" className="w-full p-2 border rounded-md mt-1 text-black"
              value={end} onChange={(e) => setEnd(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          <button 
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            {loading ? 'Validating availability...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}