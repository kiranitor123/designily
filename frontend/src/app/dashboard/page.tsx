"use client";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Calendar, Plus, Link2, LogOut, Trash2, ShieldCheck } from "lucide-react";
import BookingModal from "../components/BookingModal";
import Cookies from "js-cookie";

export default function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchBookings = async () => {
    const res = await apiFetch("/bookings");
    if (res.ok) setBookings(await res.json());
    setLoading(false);
  };

  const deleteBooking = async (id: string) => {
    if (confirm("Delete this booking?")) {
      await apiFetch(`/bookings/${id}`, { method: "DELETE" });
      fetchBookings();
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b p-4 mb-8">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-600">BookingApp</h1>
          <button
            onClick={() => {
              Cookies.remove("token");
              localStorage.clear();
              window.location.href = "/login";
            }}
            className="text-gray-500 hover:text-red-500"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div className="p-4 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900">
              My Bookings
            </h2>
            <p className="text-gray-500">
              Manage your time and sync with Google
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={async () => {
                const res = await apiFetch("/google/connect");
                const data = await res.json();
                if (data.url) window.location.href = data.url;
              }}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 shadow-sm"
            >
              <Link2 className="mr-2 h-4 w-4 text-green-600" /> Google Calendar
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-md transition-all"
            >
              <Plus className="mr-2 h-4 w-4" /> New Booking
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid gap-4">
            {bookings.map((b: any) => {
              const isGoogle = b.source === "google";

              return (
                <div
                  key={b.id}
                  className={`p-5 border rounded-xl shadow-sm flex justify-between items-center transition-all ${
                    isGoogle
                      ? "bg-blue-50/50 border-blue-100"
                      : "bg-white border-gray-100"
                  }`}
                >
                  <div className="flex items-center">
                    <div
                      className={`p-3 rounded-lg mr-4 ${isGoogle ? "bg-white text-blue-600 shadow-sm" : "bg-blue-50 text-blue-600"}`}
                    >
                      {isGoogle ? (
                        // Google Calendar Icon (Representation with Google colors)
                        <div className="relative w-6 h-6 flex items-center justify-center font-bold text-xs border-2 border-blue-500 rounded text-blue-500">
                          G
                        </div>
                      ) : (
                        <Calendar size={24} />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg text-gray-800">
                          {b.title}
                        </h3>
                        {isGoogle && (
                          <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                            Google
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm">
                        {new Date(b.start).toLocaleDateString()} •{" "}
                        {new Date(b.start).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Lógica de eliminación */}
                  {!isGoogle ? (
                    <button
                      onClick={() => deleteBooking(b.id)}
                      className="text-gray-400 hover:text-red-500 p-2 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  ) : (
                    <div
                      className="text-gray-300 p-2"
                      title="Google events can only be edited in Google Calendar"
                    >
                      <ShieldCheck size={18} />
                    </div>
                  )}
                </div>
              );
            })}
            {bookings.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                <p className="text-gray-400 font-medium">
                  You have no active bookings. Create the first one!
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchBookings}
      />
    </div>
  );
}
