'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BriefcaseIcon, ExternalLinkIcon, FileTextIcon, GlobeIcon, HelpCircleIcon, InboxIcon, LayersIcon, LayoutDashboardIcon,
  LogOutIcon, MenuIcon, MessageSquareQuoteIcon, NewspaperIcon, ScaleIcon, SettingsIcon, ShieldIcon, TagIcon,
  UserCircleIcon, UsersIcon, XIcon, BuildingIcon, type LucideIcon
} from 'lucide-react';
import { logout } from '@/app/actions/admin/auth';
import { cn } from '@/lib/cn';

type NavItem = { href: string; label: string; icon: LucideIcon; badge?: number };

const CONTENT: NavItem[] = [
  { href: '/admin-dashboard/services', label: 'Services', icon: LayersIcon },
  { href: '/admin-dashboard/projects', label: 'Projects', icon: BriefcaseIcon },
  { href: '/admin-dashboard/team', label: 'Team', icon: UsersIcon },
  { href: '/admin-dashboard/pricing', label: 'Pricing', icon: TagIcon },
  { href: '/admin-dashboard/testimonials', label: 'Testimonials', icon: MessageSquareQuoteIcon },
  { href: '/admin-dashboard/faqs', label: 'FAQs', icon: HelpCircleIcon },
  { href: '/admin-dashboard/blog', label: 'Blog', icon: NewspaperIcon },
  { href: '/admin-dashboard/jobs', label: 'Careers', icon: FileTextIcon },
  { href: '/admin-dashboard/clients', label: 'Clients', icon: BuildingIcon },
  { href: '/admin-dashboard/countries', label: 'Global map', icon: GlobeIcon },
  { href: '/admin-dashboard/legal', label: 'Legal pages', icon: ScaleIcon }];

export function Sidebar({ admin, newLeads }: { admin: { name: string; email: string; role: string }; newLeads: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const top: NavItem[] = [
    { href: '/admin-dashboard', label: 'Overview', icon: LayoutDashboardIcon },
    { href: '/admin-dashboard/leads', label: 'Leads', icon: InboxIcon, badge: newLeads },
    { href: '/admin-dashboard/settings', label: 'Site settings', icon: SettingsIcon }];
  const bottom: NavItem[] = [
    { href: '/admin-dashboard/admins', label: 'Admins', icon: ShieldIcon },
    { href: '/admin-dashboard/account', label: 'My account', icon: UserCircleIcon }];

  const isActive = (href: string) => href === '/admin-dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const link = (item: NavItem) =>
  <li key={item.href}>
      <Link
      href={item.href}
      aria-current={isActive(item.href) ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
        isActive(item.href) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      )}>
        <item.icon className="h-4 w-4 shrink-0" aria-hidden />
        <span className="flex-1">{item.label}</span>
        {item.badge ? <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">{item.badge}</span> : null}
      </Link>
    </li>;

  const nav =
  <nav aria-label="Dashboard" className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin-dashboard" className="font-display text-lg font-semibold text-slate-900">
          Ahamic <span className="text-blue-600">Admin</span>
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-600">
          Site <ExternalLinkIcon className="h-3 w-3" />
        </a>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <ul className="space-y-0.5">{top.map(link)}</ul>
        <p className="mb-1 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Content</p>
        <ul className="space-y-0.5">{CONTENT.map(link)}</ul>
        <p className="mb-1 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Access</p>
        <ul className="space-y-0.5">{bottom.map(link)}</ul>
      </div>
      <div className="border-t border-slate-200 p-4">
        <p className="truncate text-sm font-medium text-slate-900">{admin.name}</p>
        <p className="truncate text-xs text-slate-500">{admin.email} · {admin.role}</p>
        <form action={logout} className="mt-3">
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <LogOutIcon className="h-4 w-4" /> Sign out
          </button>
        </form>
      </div>
    </nav>;

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <span className="font-display font-semibold text-slate-900">Ahamic <span className="text-blue-600">Admin</span></span>
        <button type="button" onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Open menu" aria-expanded={open}>
          <MenuIcon className="h-5 w-5" />
        </button>
      </div>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white lg:block">{nav}</aside>

      {open &&
      <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close menu">
              <XIcon className="h-4 w-4" />
            </button>
            {nav}
          </aside>
        </div>
      }
    </>);
}
