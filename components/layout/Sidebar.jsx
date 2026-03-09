// Main application sidebar with navigation
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import {
  HomeIcon,
  UsersIcon,
  MegaphoneIcon,
  DocumentTextIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  BoltIcon,
  FolderIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { label: 'Contacts', href: '/dashboard/contacts', icon: UsersIcon },
  { label: 'Campaigns', href: '/dashboard/campaigns', icon: MegaphoneIcon },
  { label: 'Templates', href: '/dashboard/templates', icon: DocumentTextIcon },
  { label: 'Files', href: '/dashboard/files', icon: FolderIcon },
  { label: 'Analytics', href: '/dashboard/analytics', icon: ChartBarIcon },
  { label: 'Settings', href: '/dashboard/settings', icon: Cog6ToothIcon },
];

export default function Sidebar({ mobile = false, onClose }) {
  const router = useRouter();
  const { user, logOut } = useAuth();

  const handleLogout = async () => {
    await logOut();
    router.push('/');
  };

  return (
    <aside
      className={`
        flex flex-col h-full bg-gray-950 text-white
        ${mobile ? 'w-72' : 'w-64'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800">
        <span className="flex items-center justify-center w-8 h-8 bg-violet-600 rounded-lg">
          <BoltIcon className="w-5 h-5 text-white" />
        </span>
        <span className="text-lg font-bold tracking-tight">ReachFlow</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = router.pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                transition-all duration-150
                ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User area */}
      <div className="px-3 py-4 border-t border-gray-800 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-violet-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
            {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">
              {user?.displayName || 'User'}
            </p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-all duration-150"
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          Log out
        </button>
      </div>
    </aside>
  );
}
