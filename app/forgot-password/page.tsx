import { ForgotForm } from '@/components/auth-forms';
import { AuthShell } from '@/components/auth-shell';
export const metadata = { title: 'Reset your password', robots: { index: false } };
export default () => <AuthShell><ForgotForm /></AuthShell>;
