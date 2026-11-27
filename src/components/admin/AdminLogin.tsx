import { FormEvent, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck, Zap } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackToSite: () => void;
}

export function AdminLogin({ onLoginSuccess, onBackToSite }: AdminLoginProps) {
  const [email, setEmail] = useState('admin@assistecquirinopolis.com.br');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Informe um e-mail administrativo válido.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Informe sua senha de acesso (mínimo 4 caracteres) ou use o Acesso Rápido Demo.');
      return;
    }
    setError('');
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o Site Público</span>
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-7 sm:p-8 shadow-xl space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#0F172A] text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#38BDF8]" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Painel Administrativo
            </h1>
            <p className="text-sm text-slate-500">
              Assistec Quirinópolis · Gestão de Vendas, Clientes e Estoque
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                E-mail de Acesso
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@assistecquirinopolis.com.br"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Digite sua senha"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Entrar no Painel</span>
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-slate-400">ou acesso imediato</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLoginSuccess}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors"
          >
            <Zap className="w-4 h-4" />
            <span>Acesso Rápido (Demo)</span>
          </button>

          <p className="text-xs text-slate-500 flex items-start gap-2 pt-1">
            <KeyRound className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Ambiente local pronto para demonstração e estruturado para autenticação via Firebase
              Auth.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
