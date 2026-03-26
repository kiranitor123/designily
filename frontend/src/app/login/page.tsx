'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (res.ok) {
      const data = await res.json();
      Cookies.set('token', data.access_token, { expires: 1 }); 
      
      localStorage.setItem('token', data.access_token);
      router.push('/dashboard');
      router.refresh();
    } else {
      alert('Incorrect credentials');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900"> {/* Fondo azul muy oscuro */}
      <form onSubmit={handleLogin} className="p-10 bg-white shadow-2xl rounded-2xl w-full max-w-md border-t-4 border-blue-500">
        <h1 className="text-3xl font-extrabold mb-2 text-slate-800 text-center">Welcome</h1>
        <p className="text-slate-500 text-center mb-8">Enter your credentials to continue</p>
        
        <div className="space-y-4">
          <input 
            type="email" placeholder="Email" 
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
            onChange={(e) => setEmail(e.target.value)} 
          />
          <input 
            type="password" placeholder="Password" 
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
            onChange={(e) => setPassword(e.target.value)} 
          />
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg transform hover:-translate-y-1 transition-all">
            Sign In
          </button>
        </div>
      </form>
    </div>
  );
}