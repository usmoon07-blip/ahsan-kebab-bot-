import { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';
import { api, auth } from '../api';

export default function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await api.login(password);
      auth.set(token);
      onLogin();
    } catch (err) {
      setError(err.code === 'wrong_password' ? "Parol noto'g'ri" : "Server bilan aloqa yo'q. Backend ishga tushganini tekshiring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <div className="login-brand">AHSAN <span>KEBAB</span></div>
        <div className="login-tag">ADMIN PANEL</div>
        <label className="login-field">
          <Lock size={18} />
          <input type="password" placeholder="Parol" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </label>
        {error && <div className="form-error">{error}</div>}
        <button type="submit" className="btn btn-dark btn-wide" disabled={loading || !password}>
          {loading ? 'Tekshirilmoqda…' : 'Kirish'} <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}
