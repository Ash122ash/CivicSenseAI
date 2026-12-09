import React, { useState, useEffect } from 'react';
import { userApi } from '../api/userApi';
import { User, UserRole } from '../types/user';
import { LoadingState } from '../components/common/EmptyState';
import {
  Users,
  Shield,
  HardHat,
  UserCheck,
  Search,
  Filter,
  Plus,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
  Edit2,
  Clock,
} from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [filterWard, setFilterWard] = useState<string>('ALL');

  // Add User Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('+91 ');
  const [newRole, setNewRole] = useState<UserRole>('FIELD_WORKER');
  const [newWard, setNewWard] = useState('WARD-12');
  const [newDepartment, setNewDepartment] = useState('Road Maintenance & Asphalt Rapid Dispatch');

  // Edit Ward Modal State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editWard, setEditWard] = useState('');
  const [editDept, setEditDept] = useState('');

  const loadUsers = async () => {
    try {
      const data = await userApi.getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const query = search.toLowerCase();
    const matchSearch =
      u.fullName.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.department && u.department.toLowerCase().includes(query));
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    const matchWard = filterWard === 'ALL' || u.wardId === filterWard;
    return matchSearch && matchRole && matchWard;
  });

  const totalWorkers = users.filter((u) => u.role === 'FIELD_WORKER').length;
  const totalAdmins = users.filter((u) => u.role === 'MUNICIPAL_ADMIN').length;
  const activeDispatches = users.reduce((acc, curr) => acc + (curr.activeTasksCount || 0), 0);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName || !newEmail) return;

    try {
      await userApi.addUser({
        fullName: newFullName,
        email: newEmail,
        phone: newPhone,
        role: newRole,
        wardId: newWard,
        department: newDepartment,
        status: 'ACTIVE',
      });
      setShowAddModal(false);
      setNewFullName('');
      setNewEmail('');
      await loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await userApi.updateUserWard(editingUser.id, editWard, editDept);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const nextStatus = user.status === 'ACTIVE' ? 'ON_LEAVE' : 'ACTIVE';
    try {
      await userApi.updateUserStatus(user.id, nextStatus);
      await loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading municipal workforce registry..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
              Workforce Governance
            </span>
            <span className="text-xs text-slate-400 font-mono">Least-Privilege RBAC</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Municipal User & Workforce Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Administer municipal engineers, field crew leads, and dispatchers across jurisdictional zones.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 self-start sm:self-auto transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Personnel Account</span>
        </button>
      </div>

      {/* 4 Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Accounts
          </span>
          <p className="text-2xl font-black text-slate-900 mt-1">{users.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Municipal registry</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            Field Crew Leads
          </span>
          <p className="text-2xl font-black text-amber-600 mt-1">{totalWorkers}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Rapid dispatch active</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
            Operations Admins
          </span>
          <p className="text-2xl font-black text-blue-600 mt-1">{totalAdmins}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Zonal engineers</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Active Dispatches
          </span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{activeDispatches}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Live work orders</p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Role:</span>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="ALL">All Roles</option>
              <option value="FIELD_WORKER">Field Worker</option>
              <option value="MUNICIPAL_ADMIN">Municipal Admin</option>
              <option value="CITIZEN">Citizen</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Ward:</span>
            <select
              value={filterWard}
              onChange={(e) => setFilterWard(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            >
              <option value="ALL">All Wards</option>
              <option value="WARD-01">Ward 01</option>
              <option value="WARD-12">Ward 12</option>
              <option value="WARD-04">Ward 04</option>
            </select>
          </div>
        </div>
      </div>

      {/* Personnel Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200 text-[11px]">
              <tr>
                <th className="px-5 py-3">Team Member</th>
                <th className="px-5 py-3">Role & Permissions</th>
                <th className="px-5 py-3">Assigned Ward & Department</th>
                <th className="px-5 py-3">Workload</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                  {/* Name & Contact */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-civic-navy-100 text-civic-navy-800 font-bold flex items-center justify-center shrink-0">
                        {user.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.fullName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{user.email}</p>
                        {user.phone && (
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{user.phone}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        user.role === 'MUNICIPAL_ADMIN'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : user.role === 'FIELD_WORKER'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {user.role === 'MUNICIPAL_ADMIN' && <Shield className="w-3 h-3 text-blue-600" />}
                      {user.role === 'FIELD_WORKER' && <HardHat className="w-3 h-3 text-amber-600" />}
                      {user.role === 'CITIZEN' && <Users className="w-3 h-3 text-slate-500" />}
                      <span>{user.role.replace(/_/g, ' ')}</span>
                    </span>
                  </td>

                  {/* Ward & Dept */}
                  <td className="px-5 py-3.5 max-w-xs">
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                      {user.wardId || 'Unassigned'}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{user.department}</p>
                  </td>

                  {/* Workload */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold font-mono text-slate-900">
                        {user.activeTasksCount || 0}
                      </span>
                      <span className="text-[11px] text-slate-400">tasks active</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        user.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      ></span>
                      <span>{user.status || 'ACTIVE'}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingUser(user);
                          setEditWard(user.wardId || 'WARD-12');
                          setEditDept(user.department || '');
                        }}
                        title="Edit Ward or Department Assignment"
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(user)}
                        title="Toggle Active / Leave Status"
                        className="px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                      >
                        {user.status === 'ACTIVE' ? 'Set Leave' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: Add Personnel Member */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Add Municipal Personnel</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Municipal Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="name@civicsense.gov"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">System Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
                  >
                    <option value="FIELD_WORKER">Field Worker</option>
                    <option value="MUNICIPAL_ADMIN">Municipal Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Ward</label>
                  <select
                    value={newWard}
                    onChange={(e) => setNewWard(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
                  >
                    <option value="WARD-01">Ward 01</option>
                    <option value="WARD-12">Ward 12</option>
                    <option value="WARD-04">Ward 04</option>
                    <option value="WARD-07">Ward 07</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-civic-navy-800 text-white font-bold rounded-lg"
                >
                  Create Personnel Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Ward / Department */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Reassign Ward Assignment</h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateWard} className="space-y-3">
              <p className="text-slate-500">
                Reassigning jurisdiction for <strong>{editingUser.fullName}</strong> ({editingUser.email}).
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Ward Zone</label>
                <select
                  value={editWard}
                  onChange={(e) => setEditWard(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
                >
                  <option value="WARD-01">Ward 01 - Central District</option>
                  <option value="WARD-12">Ward 12 - Tech Corridor</option>
                  <option value="WARD-04">Ward 04 - Northern Industrial</option>
                  <option value="WARD-07">Ward 07 - Southern Transit</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Department Mapping</label>
                <input
                  type="text"
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-3 py-1.5 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-civic-navy-800 text-white font-bold rounded-lg"
                >
                  Save Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
