import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Send,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
  GraduationCap,
} from 'lucide-react';
import { usePlatform } from '@/store/platformStore';

export function AppShell({ children }: { children: ReactNode }) {
  const {
    currentUser,
    activeCollege,
    myNotifications,
    scopedConversations,
    switchDemoUser,
    logout,
    authMode,
  } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const unreadNotifs = myNotifications.filter((n) => !n.isRead).length;
  const unreadMessages = currentUser
    ? scopedConversations.filter((c) => c.unreadBy.includes(currentUser.id)).length
    : 0;

  const dashboardPath =
    currentUser?.role === 'ALUMNI'
      ? '/dashboard/alumni'
      : currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN'
        ? '/dashboard/admin'
        : '/dashboard/student';

  const navItems = [
    { to: dashboardPath, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/alumni', label: 'Alumni', icon: Users },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/matcher', label: 'AI Matcher', icon: Sparkles },
    { to: '/referrals', label: 'Referrals', icon: Send },
    { to: '/mentorship', label: 'Mentorship', icon: Compass },
    { to: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Institutional & Demo Mode Context Ribbon */}
      <div className="border-b border-slate-800 bg-slate-950 px-4 py-1.5 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 font-medium text-violet-200">
              <GraduationCap className="h-3.5 w-3.5" />
              {activeCollege?.name || 'Nexalum Institute of Technology'}
            </span>
            <span className="hidden text-slate-400 sm:inline">
              · Tenant-Isolated Network ·{' '}
              {authMode === 'firebase' ? 'Firebase Live Session' : 'Sample Demo Mode'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Preview role:</span>
            {[
              { id: 'user-student-1', label: 'Student' },
              { id: 'user-alumni-1', label: 'Alumni' },
              { id: 'user-admin-1', label: 'College Admin' },
              { id: 'user-superadmin-1', label: 'Super Admin' },
            ].map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  switchDemoUser(demo.id);
                  if (demo.id === 'user-student-1') navigate('/dashboard/student');
                  if (demo.id === 'user-alumni-1') navigate('/dashboard/alumni');
                  if (demo.id === 'user-admin-1' || demo.id === 'user-superadmin-1') {
                    navigate('/dashboard/admin');
                  }
                }}
                className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                  currentUser?.id === demo.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-violet-700 to-blue-600 text-sm font-extrabold text-white shadow-xs">
                AB
              </div>
              <div className="leading-tight">
                <span className="font-display text-base font-extrabold tracking-tight text-slate-900">
                  AlumniBridge
                </span>
                <span className="block text-[10px] font-semibold tracking-wider text-violet-600 uppercase">
                  NEXALUM Network
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-violet-50 text-violet-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="ml-0.5 rounded-full bg-violet-600 px-1.5 py-0.2 text-[11px] font-bold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {(currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN') && (
              <Link
                to="/dashboard/admin"
                className="hidden items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 sm:inline-flex"
              >
                <Shield className="h-3.5 w-3.5" />
                {currentUser.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
              </Link>
            )}

            <Link
              to="/notifications"
              className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifs > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadNotifs}
                </span>
              )}
            </Link>

            <Link
              to="/settings"
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="User Settings"
            >
              <Settings className="h-5 w-5" />
            </Link>

            {currentUser ? (
              <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  {currentUser.avatarInitials}
                </div>
                <div className="max-w-[140px] leading-tight">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {currentUser.fullName.replace(/\s*\(.*?\)/, '')}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500">{currentUser.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-violet-50 text-violet-700' : 'text-slate-700 hover:bg-slate-50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} AlumniBridge (NEXALUM) · Connecting Alumni. Unlocking
            Opportunities.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-900">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-slate-900">
              Terms of Service
            </Link>
            <Link to="/settings" className="hover:text-slate-900">
              Consent & Telemetry
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
