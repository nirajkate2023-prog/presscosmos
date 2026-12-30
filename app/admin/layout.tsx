import { AdminTabs } from '@/components/admin-tabs';
import { LogoutButton } from '@/components/auth-forms';
import { requireAdmin } from '@/lib/auth';
export const metadata = { title: 'Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <main className="wrap app"><div className="row between"><h1>Admin panel</h1><LogoutButton /></div><AdminTabs />{children}</main>;
}
