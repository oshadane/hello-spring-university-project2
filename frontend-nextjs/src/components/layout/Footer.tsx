'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { Send, Leaf, Globe, AtSign, Share2 } from 'lucide-react';

const SHOP_LINKS = [
  { label: 'All Products', href: ROUTES.PRODUCTS },
  { label: 'New Arrivals', href: '#' },
  { label: 'Trending Now', href: '#' },
  { label: 'Collections', href: '#' },
];

const SUPPORT_LINKS = [
  { label: 'Contact Us', href: '#' },
  { label: 'FAQs', href: '#' },
  { label: 'Shipping & Returns', href: '#' },
  { label: 'Size Guide', href: '#' },
];

const ACCOUNT_LINKS = [
  { label: 'Sign In', href: ROUTES.LOGIN },
  { label: 'Register', href: ROUTES.REGISTER },
  { label: 'Customer Portal', href: ROUTES.CUSTOMER_PORTAL },
  { label: 'My Appointments', href: ROUTES.APPOINTMENTS },
];

export const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-white border-t border-base-200/70">
      {/* Main footer content */}
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">

          {/* Brand column — spans 2 on lg */}
          <div className="lg:col-span-2 space-y-5">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2 group"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--spring-green)]/15 group-hover:bg-[var(--spring-green)]/25 transition-colors">
                <Leaf className="w-4 h-4 text-[var(--spring-olive)]" strokeWidth={1.5} />
              </span>
              <span className="text-xl font-bold tracking-tight text-base-content group-hover:opacity-80 transition-opacity">
                Hello Spring
              </span>
            </Link>

            <p className="text-sm text-base-content/60 leading-relaxed max-w-xs">
              Your destination for fresh, vibrant, and modern fashion. Step into a new season of style with our AI-curated collections.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-3 pt-1">
              {[
                { Icon: AtSign, label: 'Instagram' },
                { Icon: Globe, label: 'Twitter' },
                { Icon: Share2, label: 'Facebook' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-base-200 flex items-center justify-center text-base-content/40 hover:text-[var(--spring-olive)] hover:border-[var(--spring-green)] transition-all duration-200"
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop column */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.12em] uppercase text-base-content/40 mb-5">
              Shop
            </h4>
            <ul className="space-y-3">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-base-content/65 hover:text-[var(--spring-olive)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support column */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.12em] uppercase text-base-content/40 mb-5">
              Support
            </h4>
            <ul className="space-y-3">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-base-content/65 hover:text-[var(--spring-olive)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account column */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.12em] uppercase text-base-content/40 mb-5">
              Account
            </h4>
            <ul className="space-y-3">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-base-content/65 hover:text-[var(--spring-olive)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter strip */}
        <div className="mt-14 pt-10 border-t border-base-200/70">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-base-content/40 mb-1">
                Newsletter
              </p>
              <p className="text-sm text-base-content/60">
                Get early access to new arrivals and exclusive deals.
              </p>
            </div>

            {subscribed ? (
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--spring-olive)]">
                <span className="w-5 h-5 rounded-full bg-[var(--spring-green)]/20 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </span>
                You&apos;re subscribed — thanks!
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center gap-0 w-full md:w-auto"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="h-10 flex-1 md:w-64 pl-4 pr-3 bg-base-200/40 border border-base-200 border-r-0 rounded-l-full text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:bg-white focus:border-[var(--spring-green)]/60 focus:ring-1 focus:ring-[var(--spring-green)]/20 transition-all"
                />
                <button
                  type="submit"
                  className="h-10 px-5 flex items-center gap-1.5 bg-[var(--spring-green-dark)] text-white text-[11px] font-bold tracking-[0.1em] uppercase rounded-r-full hover:bg-[var(--spring-olive)] transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" strokeWidth={2} />
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-base-200/70 bg-base-50">
        <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-base-content/40">
            © {new Date().getFullYear()} Hello Spring. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-base-content/40">
            <Link href="#" className="hover:text-base-content/70 transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-base-content/70 transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-base-content/70 transition-colors">Cookie Preferences</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
