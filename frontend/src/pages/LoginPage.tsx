import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, ArrowRight, UserCheck } from 'lucide-react';
import { UserRole } from '../types/user';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@civicsense.gov');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login(email);
      setLoading(false);
      navigate('/dashboard');
    }, 400);
  };

  const handleQuickFill = (roleEmail: string, roleType: UserRole) => {
    setEmail(roleEmail);
    setPassword('Password123!');
    login(roleEmail, roleType);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-civic-navy-900 text-white font-black text-xl shadow-md mb-3">
          CS
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          CivicSense AI
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Urban Problem Detection, Risk Analysis & Predictive Maintenance
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-subtle rounded-xl border border-slate-200 sm:px-10">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Official Email Address
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 focus:border-civic-navy-700 text-slate-900 bg-white"
                  placeholder="name@civicsense.gov"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 focus:border-civic-navy-700 text-slate-900 bg-white"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center text-slate-600">
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-3.5 w-3.5 text-civic-navy-800 rounded border-slate-300"
                />
                <span className="ml-2">Remember credentials</span>
              </label>
              <a href="#" className="font-semibold text-civic-navy-700 hover:underline">
                Forgot password?
              </a>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-civic-navy-800 hover:bg-civic-navy-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-civic-navy-700 transition-colors"
              >
                {loading ? 'Authenticating...' : 'Sign In to Portal'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center mb-3">
              One-Click Role Demonstration
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('admin@civicsense.gov', 'MUNICIPAL_ADMIN')}
                className="py-1.5 px-2 text-[11px] font-semibold rounded bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('worker.rahul@civicsense.gov', 'FIELD_WORKER')}
                className="py-1.5 px-2 text-[11px] font-semibold rounded bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Field Crew
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('citizen@example.com', 'CITIZEN')}
                className="py-1.5 px-2 text-[11px] font-semibold rounded bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors"
              >
                Citizen
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-800">
            ← Back to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
};
