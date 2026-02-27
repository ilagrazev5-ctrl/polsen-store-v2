import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      login(data.token, data.user);
      navigate('/profile');
    } else {
      setError(data.error);
    }
  };

  return (
    <div className="pt-40 pb-20 max-w-md mx-auto px-6">
      <h1 className="text-3xl font-display font-bold uppercase mb-8 text-center">Вход</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm">{error}</div>}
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
          Войти
        </button>
      </form>
      <p className="mt-8 text-center text-brand-grey text-sm">
        Нет аккаунта? <Link to="/register" className="text-black font-bold underline">Зарегистрироваться</Link>
      </p>
    </div>
  );
};
