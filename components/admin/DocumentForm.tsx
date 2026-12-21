'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2Icon, ExternalLinkIcon, Loader2Icon, SaveIcon } from 'lucide-react';
import { getCollection, SETTINGS_FIELDS, type Field } from '@/lib/content/registry';
import { saveDocument, saveSettings, type SaveResult } from '@/app/actions/admin/content';
import { FieldInput } from './FieldInput';
import { DeleteDocumentButton } from './DeleteDocumentButton';
import { btn, card, input, label } from './ui';

type Props =
  | { kind: 'collection'; collection: string; id: string | null; initial: Record<string, unknown>; publicUrl?: string }
  | { kind: 'settings'; initial: Record<string, unknown> };

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);

/** Generic editor for any registry collection (or the site settings). */
export function DocumentForm(props: Props) {
  const router = useRouter();
  const collectionKey = props.kind === 'collection' ? props.collection : null;
  const fields: Field[] = useMemo(() => collectionKey ? getCollection(collectionKey)?.fields ?? [] : SETTINGS_FIELDS, [collectionKey]);
  const isNew = props.kind === 'collection' && !props.id;
  const folder = props.kind === 'settings' ? 'settings' : props.collection;

  const [values, setValues] = useState<Record<string, unknown>>(props.initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [pending, startTransition] = useTransition();

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const slugField = fields.find((f) => f.type === 'slug');

  function set(name: string, value: unknown) {
    setDirty(true);
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (slugField?.type === 'slug' && !slugTouched && slugField.from === name && typeof value === 'string') {
        next[slugField.name] = slugify(value);
      }
      return next;
    });
    if (slugField && name === slugField.name) setSlugTouched(true);
  }

  const groups = useMemo(() => {
    const map = new Map<string, Field[]>();
    for (const f of fields) {
      const g = f.group ?? 'Details';
      map.set(g, [...map.get(g) ?? [], f]);
    }
    return [...map.entries()];
  }, [fields]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      let res: SaveResult;
      try {
        res = props.kind === 'settings' ?
        await saveSettings(values) :
        await saveDocument(props.collection, props.id, values);
      } catch {
        res = { ok: false, message: 'Could not reach the server. Check your connection and try again.' };
      }

      if (!res.ok) {
        setErrors(res.errors ?? {});
        setMessage({ type: 'error', text: res.message });
        // Bring the first invalid field into view.
        requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
        return;
      }
      setErrors({});
      setDirty(false);
      setMessage({ type: 'ok', text: 'Saved. The website is updated.' });
      if (props.kind === 'collection' && isNew) router.replace(`/admin-dashboard/${props.collection}/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        {groups.map(([group, groupFields]) =>
        <fieldset key={group} className={`${card} p-6`}>
            <legend className="sr-only">{group}</legend>
            <h2 className="mb-5 text-base font-semibold text-slate-900">{group}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {groupFields.map((f) =>
            <div key={f.name} className={f.half ? undefined : 'sm:col-span-2'}>
                  <FieldInput field={f} value={values[f.name]} onChange={(v) => set(f.name, v)} errors={errors} folder={folder} />
                </div>
            )}
            </div>
          </fieldset>
        )}
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <div className={`${card} space-y-5 p-5`}>
          {props.kind === 'collection' &&
          <>
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-800">Published</span>
                <input type="checkbox" checked={Boolean(values.published)} onChange={(e) => set('published', e.target.checked)} className="h-5 w-5 rounded border-slate-300 text-blue-600" />
              </label>
              <p className="-mt-3 text-xs text-slate-500">Unpublished items are hidden from the website.</p>
              <div>
                <label htmlFor="f-order" className={label}>Order</label>
                <input id="f-order" type="number" step={1} value={Number(values.order ?? 0)} onChange={(e) => set('order', Math.trunc(Number(e.target.value) || 0))} className={input} />
                <p className="mt-1.5 text-xs text-slate-500">Lower numbers appear first. You can also reorder from the list.</p>
              </div>
            </>
          }

          {message &&
          <p role={message.type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm ${message.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
              {message.type === 'ok' && <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0" />}
              {message.text}
            </p>
          }

          <button type="submit" disabled={pending} className={`${btn.primary} w-full`}>
            {pending ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <SaveIcon className="h-4 w-4" />}
            {isNew ? 'Create' : 'Save changes'}
          </button>
          {dirty && !pending && <p className="text-center text-xs text-amber-700">You have unsaved changes.</p>}

          {props.kind === 'collection' && props.id &&
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
              {props.publicUrl && Boolean(values.published) &&
            <Link href={props.publicUrl} target="_blank" className={btn.secondary}>
                  <ExternalLinkIcon className="h-4 w-4" /> View on site
                </Link>
            }
              <DeleteDocumentButton collection={props.collection} id={props.id} redirectTo={`/admin-dashboard/${props.collection}`} />
            </div>
          }
        </div>
      </aside>
    </form>);
}
