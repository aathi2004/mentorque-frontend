import { useAuth } from "../context/AuthContext";

export default function AdminSettings() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-xl font-semibold text-white">Admin Settings</h1>

      <div className="bg-navy-900 border border-navy-700 rounded-xl p-6 space-y-3">
        <h2 className="text-lg font-medium text-white mb-2">Account</h2>
        <div className="text-sm text-slate-300">
          <div>
            <span className="text-slate-500">Name:</span> {user?.name}
          </div>
          <div>
            <span className="text-slate-500">Email:</span> {user?.email}
          </div>
          <div>
            <span className="text-slate-500">Role:</span> {user?.role}
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="px-4 py-2 rounded-lg bg-navy-700 text-slate-300 hover:bg-navy-600"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
