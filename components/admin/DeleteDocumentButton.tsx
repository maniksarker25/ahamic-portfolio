'use client';

import React, { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2Icon, Trash2Icon } from 'lucide-react';
import { deleteDocument } from '@/app/actions/admin/content';
import { btn } from './ui';

export function DeleteDocumentButton({
  collection, id, redirectTo, compact = false, label = 'this item'
}: { collection: string; id: string; redirectTo?: string; compact?: boolean; label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function onClick() {
    if (!window.confirm(`Delete ${label}? This cannot be undone, and its images are removed too.`)) return;
    start(async () => {
      const res = await deleteDocument(collection, id);
      if (!res.ok) {
        window.alert(res.message);
        return;
      }
      if (redirectTo) router.replace(redirectTo);
      router.refresh();
    });
  }

  return compact ?
  <button type="button" onClick={onClick} disabled={pending} className={`${btn.icon} hover:bg-red-50 hover:text-red-600`} aria-label={`Delete ${label}`}>
      {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <Trash2Icon className="h-4 w-4" />}
    </button> :
  <button type="button" onClick={onClick} disabled={pending} className={btn.danger}>
      {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <Trash2Icon className="h-4 w-4" />} Delete
    </button>;
}
