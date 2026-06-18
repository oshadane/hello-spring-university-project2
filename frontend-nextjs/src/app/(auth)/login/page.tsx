import { AuthLayout } from '@/components/layout/AuthLayout';
import { LoginForm } from '@/components/forms/LoginForm';
import { GuestOnlyWrapper } from '@/components/auth/GuestOnlyWrapper';

export const metadata = {
  title: 'Sign In | Hello Spring',
  description: 'Sign in to your Hello Spring account to access your favorites and manage appointments.',
};

export default function LoginPage() {
  return (
    <GuestOnlyWrapper>
      <AuthLayout imageSrc="/images/sign_in-image.png" imageAlt="Fashion model in sage green suit">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-[2rem] leading-snug font-[family-name:var(--font-playfair)] italic font-semibold text-[#4c5c44] mb-3">
            Welcome back to your style!
          </h1>
          <h2 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-gray-900 mb-4">
            Sign In
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            Access your favorites and manage your appointments.
          </p>
        </div>
        
        <LoginForm />
      </AuthLayout>
    </GuestOnlyWrapper>
  );
}
