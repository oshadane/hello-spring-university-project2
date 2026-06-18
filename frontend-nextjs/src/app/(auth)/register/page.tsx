import { AuthLayout } from '@/components/layout/AuthLayout';
import { RegisterForm } from '@/components/forms/RegisterForm';
import { GuestOnlyWrapper } from '@/components/auth/GuestOnlyWrapper';

export const metadata = {
  title: 'Create Account | Hello Spring',
  description: 'Join Hello Spring to save your favorite looks and book in-store appointments.',
};

export default function RegisterPage() {
  return (
    <GuestOnlyWrapper>
      <AuthLayout imageSrc="/images/sign_up-image.png" imageAlt="Fashion model in sage green suit">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-[2rem] leading-snug font-[family-name:var(--font-playfair)] italic font-semibold text-[#4c5c44] mb-3">
            Join the Spring Collection
          </h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            Create an account to save your favorite looks.
          </p>
        </div>
        
        <RegisterForm />
      </AuthLayout>
    </GuestOnlyWrapper>
  );
}
