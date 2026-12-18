import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  CircleHelp,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Send,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '@/store/platformStore';

type SearchResult = { label: string; detail: string; to: string; icon: typeof Briefcase };

export function AppShell({ children }: { children: ReactNode }) {
  const {
    currentUser,
    activeCollege,
    companies,
    myNotifications,
    scopedAlumni,
    scopedConversations,
    scopedJobs,
    switchDemoUser,
    logout,
    authMode,
  } = usePlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath =
    currentUser?.role === 'ALUMNI'
      ? '/dashboard/alumni'
      : currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPER_ADMIN'
        ? '/dashboard/admin'
        : '/dashboard/student';
  const unreadNotifs = myNotifications.filter((notification) => !notification.isRead).length;
  const unreadMessages = currentUser
    ? scopedConversations.filter((conversation) => conversation.unreadBy.includes(currentUser.id))
        .length
    : 0;
  const cleanName = currentUser?.fullName.replace(/\s*\(.*?\)/, '') || 'Your account';

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
    setMobileSearchOpen(false);
  }, [location.pathname, location.hash]);

  const searchResults = useMemo<SearchResult[]>(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const results: SearchResult[] = [];
    scopedJobs.forEach((job) => {
      const company = companies.find((item) => item.id === job.companyId);
      if (`${job.title} ${company?.name ?? ''} ${job.location}`.toLowerCase().includes(term)) {
        results.push({
          label: job.title,
          detail: `${company?.name ?? 'Company'} · ${job.location}`,
          to: `/jobs/${job.id}`,
          icon: Briefcase,
        });
      }
    });
    companies.forEach((company) => {
      if (`${company.name} ${company.industry}`.toLowerCase().includes(term)) {
        results.push({
          label: company.name,
          detail: company.industry,
          to: `/companies/${company.id}`,
          icon: Building2,
        });
      }
    });
    scopedAlumni.forEach((alumni) => {
      if (`${alumni.fullName} ${alumni.headline ?? ''} ${alumni.currentDesignation ?? ''}`.toLowerCase().includes(term)) {
        results.push({
          label: alumni.fullName.replace(/\s*\(.*?\)/, ''),
          detail: alumni.headline || alumni.currentDesignation || 'Alumni profile',
          to: `/alumni/${alumni.id}`,
          icon: Users,
        });
      }
    });
    return results.slice(0, 5);
  }, [companies, query, scopedAlumni, scopedJobs]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const headerTitle = (() => {
    if (location.pathname.startsWith('/dashboard')) return 'Dashboard';
    if (location.pathname.startsWith('/settings')) return 'Account settings';
    if (location.pathname.startsWith('/notifications')) return 'Notifications';
    if (location.pathname.startsWith('/messages')) return 'Messages';
    if (location.pathname.startsWith('/jobs')) return 'Opportunities';
    if (location.pathname.startsWith('/alumni')) return 'Alumni network';
    if (location.pathname.startsWith('/companies')) return 'Companies';
    if (location.pathname.startsWith('/mentorship')) return 'Mentorship';
    if (location.pathname.startsWith('/referrals')) return 'Referrals';
    if (location.pathname.startsWith('/matcher')) return 'Opportunity matcher';
    return 'Nexalum workspace';
  })();

  const sidebarWidth = collapsed ? 'lg:w-[84px]' : 'lg:w-[264px]';
  const navClass = (active: boolean) =>
    `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
      active
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`;

  const linkItem = (
    to: string,
    label: string,
    Icon: typeof Briefcase,
    active: boolean,
    badge?: number
  ) => (
    <NavLink
      key={`${to}-${label}`}
      to={to}
      end={to === dashboardPath}
      title={collapsed ? label : undefined}
      className={navClass(active)}
      aria-current={active ? 'page' : undefined}
    >
      <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-indigo-600' : ''}`} />
      <span className={collapsed ? 'lg:hidden' : ''}>{label}</span>
      {badge ? (
        <span
          className={`ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white ${
            collapsed ? 'lg:hidden' : ''
          }`}
        >
          {badge}
        </span>
      ) : null}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px] lg:hidden"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-slate-200/80 bg-white transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarWidth} ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div
            className={`flex h-[76px] shrink-0 items-center border-b border-slate-100 px-5 ${
              collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'
            }`}
          >
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-200">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className={collapsed ? 'lg:hidden' : 'min-w-0'}>
                <span className="block font-display text-[17px] font-extrabold tracking-tight text-slate-900">
                  nexalum
                </span>
                <span className="block text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  alumni network
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav aria-label="Main navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
            <div className="space-y-1">
              <p
                className={`mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Workspace
              </p>
              {linkItem(
                dashboardPath,
                'Dashboard',
                LayoutDashboard,
                location.pathname === dashboardPath && location.hash !== '#analytics'
              )}
              {linkItem('/settings#profile', 'My profile', Users, location.hash === '#profile')}
              <Link
                to={`${dashboardPath}#analytics`}
                title={collapsed ? 'Analytics' : undefined}
                className={navClass(
                  location.pathname === dashboardPath && location.hash === '#analytics'
                )}
              >
                <Sparkles
                  className={`h-[18px] w-[18px] shrink-0 ${
                    location.hash === '#analytics' ? 'text-indigo-600' : ''
                  }`}
                />
                <span className={collapsed ? 'lg:hidden' : ''}>Analytics</span>
              </Link>
              {linkItem('/notifications', 'Notifications', Bell, location.pathname === '/notifications', unreadNotifs)}
              {linkItem('/messages', 'Messages', MessageSquare, location.pathname === '/messages', unreadMessages)}
            </div>

            <div className="space-y-1">
              <p
                className={`mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Explore
              </p>
              {linkItem('/jobs', 'Opportunities', Briefcase, location.pathname.startsWith('/jobs'))}
              {linkItem('/alumni', 'Alumni directory', Users, location.pathname.startsWith('/alumni'))}
              {linkItem('/companies', 'Companies', Building2, location.pathname.startsWith('/companies'))}
              {linkItem('/referrals', 'Referrals', Send, location.pathname === '/referrals')}
              {linkItem('/mentorship', 'Mentorship', Compass, location.pathname === '/mentorship')}
            </div>

            <div className="space-y-1">
              <p
                className={`mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400 uppercase ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                Account
              </p>
              {linkItem('/settings#preferences', 'Settings', Settings, location.hash === '#preferences' || (location.pathname === '/settings' && !location.hash))}
              {linkItem('/settings#support', 'Help & support', CircleHelp, location.hash === '#support')}
              <button
                type="button"
                onClick={handleLogout}
                title={collapsed ? 'Log out' : undefined}
                className={`${navClass(false)} w-full text-left`}
              >
                <LogOut className="h-[18px] w-[18px] shrink-0" />
                <span className={collapsed ? 'lg:hidden' : ''}>Log out</span>
              </button>
            </div>
          </nav>

          {authMode === 'demo' && (
            <div className={`border-t border-slate-100 p-3 ${collapsed ? 'lg:px-2' : ''}`}>
              <div className={collapsed ? 'lg:hidden' : ''}>
                <p className="mb-2 px-2 text-[10px] font-bold tracking-[0.13em] text-slate-400 uppercase">
                  Preview role
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'user-student-1', label: 'Student', path: '/dashboard/student' },
                    { id: 'user-alumni-1', label: 'Alumni', path: '/dashboard/alumni' },
                    { id: 'user-admin-1', label: 'College Admin', path: '/dashboard/admin' },
                    { id: 'user-superadmin-1', label: 'Super Admin', path: '/dashboard/admin' },
                  ].map((demo) => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => {
                        switchDemoUser(demo.id);
                        navigate(demo.path);
                      }}
                      className={`truncate rounded-lg px-2 py-1.5 text-[10px] font-semibold transition-colors ${
                        currentUser?.id === demo.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCollapsed((value) => !value)}
                className="mt-3 hidden w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 lg:flex"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <Menu className="h-4 w-4" />
                {!collapsed && <span>Collapse menu</span>}
              </button>
            </div>
          )}
          {authMode !== 'demo' && (
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className="hidden items-center justify-center gap-2 border-t border-slate-100 py-4 text-xs font-medium text-slate-500 hover:bg-slate-50 lg:flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <Menu className="h-4 w-4" />
              {!collapsed && <span>Collapse menu</span>}
            </button>
          )}
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
            <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="hidden min-w-0 sm:block">
                  <p className="text-[11px] font-medium text-slate-400">
                    {activeCollege?.name || 'Nexalum Network'}
                  </p>
                  <h1 className="truncate text-sm font-bold text-slate-900">{headerTitle}</h1>
                </div>
                <Link to="/" className="flex items-center gap-2 sm:hidden">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <span className="font-display text-base font-extrabold">nexalum</span>
                </Link>
              </div>

              <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen((value) => !value)}
                  className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 md:hidden"
                  aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
                >
                  {mobileSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
                </button>
                <form
                  role="search"
                  className={`relative w-full max-w-[360px] ${
                    mobileSearchOpen
                      ? 'absolute top-[66px] right-4 left-4 z-50 block max-w-none'
                      : 'hidden'
                  } md:relative md:top-auto md:right-auto md:left-auto md:z-auto md:block`}
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (searchResults.length === 1) navigate(searchResults[0].to);
                    else if (query.trim()) navigate(`${dashboardPath}?q=${encodeURIComponent(query.trim())}`);
                    setSearchOpen(false);
                  }}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
                  }}
                >
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    placeholder="Search opportunities, people..."
                    aria-label="Search opportunities, companies, and alumni"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-12 pl-10 text-xs text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                  <kbd className="absolute top-1/2 right-3 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-400">
                    Enter
                  </kbd>
                  {searchOpen && query.trim() && (
                    <div className="absolute top-12 right-0 left-0 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
                      {searchResults.length ? (
                        searchResults.map((result) => {
                          const Icon = result.icon;
                          return (
                            <Link
                              key={result.to}
                              to={result.to}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-indigo-50"
                            >
                              <Icon className="h-4 w-4 shrink-0 text-indigo-600" />
                              <span className="min-w-0">
                                <span className="block truncate text-xs font-semibold text-slate-800">
                                  {result.label}
                                </span>
                                <span className="block truncate text-[10px] text-slate-500">
                                  {result.detail}
                                </span>
                              </span>
                            </Link>
                          );
                        })
                      ) : (
                        <p className="px-3 py-3 text-xs text-slate-500">
                          No direct matches. Press Enter to search dashboard activity.
                        </p>
                      )}
                    </div>
                  )}
                </form>

                <Link
                  to="/notifications"
                  className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label={`Notifications${unreadNotifs ? `, ${unreadNotifs} unread` : ''}`}
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {unreadNotifs > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
                  )}
                </Link>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((value) => !value)}
                    aria-expanded={profileOpen}
                    aria-label="Open profile menu"
                    className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-xs font-bold text-white ring-2 ring-indigo-100">
                      {currentUser?.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt=""
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        currentUser?.avatarInitials || 'NX'
                      )}
                    </span>
                    <span className="hidden max-w-[130px] text-left leading-tight sm:block">
                      <span className="block truncate text-xs font-semibold text-slate-800">
                        {cleanName}
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {currentUser?.role || 'Guest'}
                      </span>
                    </span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
                  </button>
                  {profileOpen && (
                    <div className="absolute top-12 right-0 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
                      <div className="border-b border-slate-100 px-3 py-2">
                        <p className="truncate text-xs font-semibold text-slate-800">{cleanName}</p>
                        <p className="truncate text-[10px] text-slate-500">{currentUser?.email}</p>
                      </div>
                      <Link
                        to="/settings#profile"
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        My profile
                      </Link>
                      <Link
                        to="/settings#preferences"
                        className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      >
                        Account settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </main>

          <footer className="mt-8 border-t border-slate-200/80 bg-white/70 px-4 py-5 text-[11px] text-slate-400 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p>© {new Date().getFullYear()} Nexalum · Connecting alumni. Unlocking opportunities.</p>
              <div className="flex gap-4">
                <Link to="/privacy" className="hover:text-slate-700">Privacy</Link>
                <Link to="/terms" className="hover:text-slate-700">Terms</Link>
                <Link to="/settings#support" className="hover:text-slate-700">Support</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
