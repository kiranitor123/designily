import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <h1 className="text-5xl font-extrabold text-blue-600 mb-4">
        Booking App 📅
      </h1>
      <p className="text-xl text-gray-600 mb-8 max-w-md">
        Manage your bookings and sync them with Google Calendar easily.
      </p>
      
      <div className="flex gap-4">
        <Link 
          href="/login" 
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Sign In
        </Link>
        <Link 
          href="/dashboard" 
          className="px-8 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}