import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  Shield,
  Lock,
  Bell,
  LogOut,
  X,
  Check,
  AlertCircle,
  Mail,
  MapPin,
  Calendar,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

interface CitizenAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CitizenAccountModal: React.FC<CitizenAccountModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security'>('profile');

  // Form states
  const [fullName, setFullName] = useState(user?.fullName || 'Alex Mercer');
  const [phoneNumber, setPhoneNumber] = useState('+91 98765 43210');
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);

  // Notification Preferences
  const [prefStatusUpdates, setPrefStatusUpdates] = useState(true);
  const [prefSmsAlerts, setPrefSmsAlerts] = useState(true);
  const [prefHazardWarnings, setPrefHazardWarnings] = useState(true);
  const [prefWeeklyDigest, setPrefWeeklyDigest] = useState(false);

  // Security Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess('Profile details updated successfully.');
    setTimeout(() => setSavedSuccess(null), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match. Please verify.');
      return;
    }

    setPasswordSuccess('Password successfully changed. Your session remains authenticated.');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordSuccess(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-civic-navy-800 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Citizen Account & Settings</h3>
              <p className="text-[11px] text-slate-500 font-mono">{user?.email || 'citizen@example.com'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs px-6">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'border-civic-navy-800 text-civic-navy-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile Details</span>
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'preferences'
                ? 'border-civic-navy-800 text-civic-navy-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Notification Preferences</span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'security'
                ? 'border-civic-navy-800 text-civic-navy-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Password & Security</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 text-xs space-y-4">
          {/* TAB 1: Profile Details */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {savedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{savedSuccess}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Registered Email</label>
                  <div className="flex items-center px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed">
                    <Mail className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    <span>{user?.email || 'citizen@example.com'}</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone (SMS Updates)</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Resident Municipal Ward</label>
                  <div className="flex items-center px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 mr-2 text-civic-teal-600" />
                    <span>Ward 12 - Tech Corridor West</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-slate-600">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-800">Account Type:</span>
                  <span className="font-bold text-civic-navy-800 bg-civic-navy-50 px-2 py-0.5 rounded border border-civic-navy-200">
                    Verified Citizen Member
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-800">Registration Date:</span>
                  <span>February 14, 2025</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-800">Community Trust Rating:</span>
                  <span className="text-emerald-700 font-bold">100% (High Quality Reports)</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg shadow-sm"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Notification Preferences */}
          {activeTab === 'preferences' && (
            <div className="space-y-4">
              <p className="text-slate-500 text-[11px]">
                Choose how you want CivicSense AI to notify you regarding ticket milestones and civic hazards.
              </p>

              <div className="space-y-3">
                <label className="flex items-start justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="pr-4">
                    <p className="font-bold text-slate-900">Incident Status Transitions</p>
                    <p className="text-[11px] text-slate-500">
                      Receive alerts when your reports are verified by AI, assigned to work crews, or resolved.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefStatusUpdates}
                    onChange={(e) => setPrefStatusUpdates(e.target.checked)}
                    className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
                  />
                </label>

                <label className="flex items-start justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="pr-4">
                    <p className="font-bold text-slate-900">SMS Milestone Notifications</p>
                    <p className="text-[11px] text-slate-500">
                      Send urgent SMS dispatch and resolution updates to your mobile phone.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefSmsAlerts}
                    onChange={(e) => setPrefSmsAlerts(e.target.checked)}
                    className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
                  />
                </label>

                <label className="flex items-start justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="pr-4">
                    <p className="font-bold text-slate-900">Critical Ward Safety Warnings</p>
                    <p className="text-[11px] text-slate-500">
                      Receive immediate warnings for flash waterlogging or severe road cave-ins near Ward 12.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefHazardWarnings}
                    onChange={(e) => setPrefHazardWarnings(e.target.checked)}
                    className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
                  />
                </label>

                <label className="flex items-start justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="pr-4">
                    <p className="font-bold text-slate-900">Weekly Municipal Digest</p>
                    <p className="text-[11px] text-slate-500">
                      Summary of resolved infrastructure repairs across your municipal ward.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefWeeklyDigest}
                    onChange={(e) => setPrefWeeklyDigest(e.target.checked)}
                    className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSavedSuccess('Preferences saved.');
                    setTimeout(() => setSavedSuccess(null), 2500);
                  }}
                  className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg shadow-sm"
                >
                  Update Preferences
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Password & Security */}
          {activeTab === 'security' && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <p className="text-slate-500 text-[11px]">
                Manage your citizen authentication credentials. Passwords must be at least 8 characters.
              </p>

              {passwordError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter existing password"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg shadow-sm"
                >
                  Update Password
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer with Logout */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">CivicSense AI Citizen Portal v1.4</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              logout();
              navigate('/login');
            }}
            className="px-3.5 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-red-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
