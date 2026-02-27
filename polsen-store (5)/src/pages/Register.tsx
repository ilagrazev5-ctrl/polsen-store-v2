import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setError(data.error);
    }
  };

  return (
    <div className="pt-40 pb-20 max-w-md mx-auto px-6">
      <h1 className="text-3xl font-display font-bold uppercase mb-8 text-center">Регистрация</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm">{error}</div>}
        {success && <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl text-sm">Регистрация прошла успешно! Перенаправление на страницу входа...</div>}
        <div>
          <label className="block text-[11px] uppercase font-bold mb-2">Электронная почта</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            required 
            className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" 
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase font-bold mb-2">Пароль</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            required 
            className="w-full border border-black/10 rounded-xl px-4 py-3 focus:border-black outline-none" 
          />
        </div>
        <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-black/90 transition-all">
          Создать аккаунт
        </button>
      </form>
      <p className="mt-8 text-center text-brand-grey text-sm">
        Уже есть аккаунт? <Link to="/login" className="text-black font-bold underline">Войти</Link>
      </p>
    </div>
  );
};
