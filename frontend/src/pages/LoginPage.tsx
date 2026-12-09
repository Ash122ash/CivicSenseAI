import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Mail,
  ArrowRight,
  User,
  HardHat,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

type AuthViewMode = 'signin' | 'register-citizen' | 'register-worker';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  // Mode: 'signin' | 'register-citizen' | 'register-worker'
  const [mode, setMode] = useState<AuthViewMode>('signin');

  // Sign In State
  const [email, setEmail] = useState('admin@civicsense.gov');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Profile Selector State
  const [selectedRole, setSelectedRole] = useState<'admin' | 'worker' | 'citizen'>('admin');
  const [workerIndex, setWorkerIndex] = useState<number>(0);
  const [citizenIndex, setCitizenIndex] = useState<number>(0);

  const WORKER_PROFILES = [
    { email: 'worker.rahul@civicsense.gov', name: 'Rahul Kumar (Crew Alpha)' },
    { email: 'worker.priya@civicsense.gov', name: 'Priya Sharma (Crew Beta)' },
  ];

  const CITIZEN_PROFILES = [
    { email: 'citizen@example.com', name: 'Alex Mercer (Ward 12)' },
    { email: 'citizen.ananya@example.com', name: 'Ananya Sen (Ward 04)' },
  ];

  const handleSelectRole = (role: 'admin' | 'worker' | 'citizen') => {
    setSelectedRole(role);
    setErrorMessage(null);
    if (role === 'admin') {
      setEmail('admin@civicsense.gov');
      setPassword('Password123!');
    } else if (role === 'worker') {
      const targetIdx = selectedRole === 'worker' ? (workerIndex === 0 ? 1 : 0) : workerIndex;
      setWorkerIndex(targetIdx);
      setEmail(WORKER_PROFILES[targetIdx].email);
      setPassword('Password123!');
    } else if (role === 'citizen') {
      const targetIdx = selectedRole === 'citizen' ? (citizenIndex === 0 ? 1 : 0) : citizenIndex;
      setCitizenIndex(targetIdx);
      setEmail(CITIZEN_PROFILES[targetIdx].email);
      setPassword('Password123!');
    }
  };

  // Registration State
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('Password123!');
  const [regWardId, setRegWardId] = useState('WARD-12');
  const [regPhone, setRegPhone] = useState('+91 98450 11223');
  const [regDepartment, setRegDepartment] = useState('Road Maintenance & Asphalt Rapid Dispatch');
  const [regLoading, setRegLoading] = useState(false);
  const [regSuccessMessage, setRegSuccessMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    try {
      const user = await login(email, password);
      if (user.role === 'MUNICIPAL_ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'FIELD_WORKER') {
        navigate('/workers');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName.trim() || !regEmail.trim()) {
      setErrorMessage('Please provide your full name and email address.');
      return;
    }

    setRegLoading(true);
    setErrorMessage(null);
    const isWorker = mode === 'register-worker';
    try {
      const newUser = await register({
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        role: isWorker ? 'FIELD_WORKER' : 'CITIZEN',
        wardId: regWardId,
        department: isWorker ? regDepartment : 'Resident Citizen',
        phone: regPhone.trim(),
      });

      setRegSuccessMessage(`Account created for ${newUser.fullName}! Redirecting...`);
      setTimeout(() => {
        if (isWorker) {
          navigate('/workers');
        } else {
          navigate('/dashboard');
        }
      }, 500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Email may already be in use.');
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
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
          
          {/* Feedback Messages */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {regSuccessMessage && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{regSuccessMessage}</span>
            </div>
          )}

          {/* VIEW 1: SIGN IN */}
          {mode === 'signin' && (
            <form className="space-y-4" onSubmit={handleSignIn}>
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
                  className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-civic-navy-800 hover:bg-civic-navy-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-civic-navy-700 transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {/* Registration Options */}
              <div className="pt-3 text-center text-xs text-slate-500">
                <span>Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register-citizen');
                    setErrorMessage(null);
                    setRegEmail('');
                    setRegFullName('');
                  }}
                  className="font-semibold text-civic-navy-700 hover:underline cursor-pointer"
                >
                  Sign Up as Citizen
                </button>
                <span className="mx-1.5 text-slate-300">•</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register-worker');
                    setErrorMessage(null);
                    setRegEmail('');
                    setRegFullName('');
                  }}
                  className="font-semibold text-civic-navy-700 hover:underline cursor-pointer"
                >
                  Register Field Crew
                </button>
              </div>

              {/* Profile Selector Buttons (Exact match to screenshot) */}
              <div className="pt-5 mt-2 border-t border-slate-200">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectRole('admin')}
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer ${
                      selectedRole === 'admin'
                        ? 'bg-slate-100 border-slate-400 text-slate-950 font-bold'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    Admin
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRole('worker')}
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer ${
                      selectedRole === 'worker'
                        ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    Field Crew
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectRole('citizen')}
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-colors text-center cursor-pointer ${
                      selectedRole === 'citizen'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                        : 'bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    Citizen
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* VIEW 2: CITIZEN REGISTRATION */}
          {mode === 'register-citizen' && (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-emerald-50 text-emerald-700">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Create Citizen Account</h3>
                    <p className="text-[11px] text-slate-500">Sign up to report and track municipal issues</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="e.g. Arun Sharma"
                  className="mt-1 block w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="mt-1 relative rounded-md shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="citizen@example.com"
                    className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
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
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Ward / Residence
                  </label>
                  <select
                    value={regWardId}
                    onChange={(e) => setRegWardId(e.target.value)}
                    className="mt-1 block w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  >
                    <option value="WARD-12">Ward 12 (Central)</option>
                    <option value="WARD-01">Ward 01 (North Civic)</option>
                    <option value="WARD-04">Ward 04 (South Lake)</option>
                    <option value="WARD-07">Ward 07 (East Transit)</option>
                    <option value="WARD-09">Ward 09 (West Zone)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mobile Phone
                  </label>
                  <input
                    type="text"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="mt-1 block w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors cursor-pointer"
                >
                  {regLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Citizen Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 text-center text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-civic-navy-700 hover:underline cursor-pointer"
                >
                  ← Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

          {/* VIEW 3: FIELD CREW REGISTRATION */}
          {mode === 'register-worker' && (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-amber-50 text-amber-700">
                    <HardHat className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Register Field Crew Account</h3>
                    <p className="text-[11px] text-slate-500">Sign up field technician or maintenance crew</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name & Crew Tag
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra (Crew Gamma)"
                  className="mt-1 block w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                />
              </div>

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
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="worker.name@civicsense.gov"
                    className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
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
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="block w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Assigned Ward
                  </label>
                  <select
                    value={regWardId}
                    onChange={(e) => setRegWardId(e.target.value)}
                    className="mt-1 block w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  >
                    <option value="WARD-12">Ward 12 (Central)</option>
                    <option value="WARD-01">Ward 01 (North Civic)</option>
                    <option value="WARD-04">Ward 04 (South Lake)</option>
                    <option value="WARD-07">Ward 07 (East Transit)</option>
                    <option value="WARD-09">Ward 09 (West Zone)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Trade Specialization
                  </label>
                  <select
                    value={regDepartment}
                    onChange={(e) => setRegDepartment(e.target.value)}
                    className="mt-1 block w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-navy-700 text-slate-900 bg-white"
                  >
                    <option value="Road Maintenance & Asphalt Rapid Dispatch">Road Maintenance</option>
                    <option value="Electrical & Street Lighting Repairs">Electrical & Lights</option>
                    <option value="Drainage & Stormwater Culvert Services">Drainage & Culverts</option>
                    <option value="Sanitation & Solid Waste Clearance">Sanitation & Waste</option>
                    <option value="Water Supply & Pipeline Repairs">Water Pipeline</option>
                  </select>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-colors cursor-pointer"
                >
                  {regLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Registering Crew...</span>
                    </>
                  ) : (
                    <>
                      <span>Register Field Crew Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 text-center text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage(null);
                  }}
                  className="font-semibold text-civic-navy-700 hover:underline cursor-pointer"
                >
                  ← Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

        </div>

        {/* Back Link */}
        <div className="mt-6 text-center">
          <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors">
            ← Back to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
};
