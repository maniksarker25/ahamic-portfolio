'use client';

import React, { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import type { Field, SubField } from '@/lib/content/registry';
import { emptyItem } from '@/lib/content/defaults';
import { ICONS, ICON_NAMES } from '@/lib/content/icons';
import type { ImageValue } from '@/lib/content/types';
import { Markdown } from '@/lib/markdown';
import { ImageInput } from './ImageInput';
import { btn, errorText, help, input, label } from './ui';
import { cn } from '@/lib/cn';

type Errors = Record<string, string>;

type Props = {
  field: Field;
  value: unknown;
  onChange: (value: unknown) => void;
  errors: Errors;
  folder: string;
};

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

function ListControls({ index, length, onMove, onRemove }: { index: number; length: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={btn.icon} onClick={() => onMove(index - 1)} disabled={index === 0} aria-label="Move up"><ArrowUpIcon className="h-4 w-4" /></button>
      <button type="button" className={btn.icon} onClick={() => onMove(index + 1)} disabled={index === length - 1} aria-label="Move down"><ArrowDownIcon className="h-4 w-4" /></button>
      <button type="button" className={`${btn.icon} hover:bg-red-50 hover:text-red-600`} onClick={onRemove} aria-label="Remove"><Trash2Icon className="h-4 w-4" /></button>
    </div>
  );
}

function CharCount({ value, max }: { value: string; max?: number }) {
  if (!max) return null;
  return <span className={cn('text-xs', value.length > max ? 'text-red-600' : 'text-slate-400')}>{value.length}/{max}</span>;
}

/** Inputs for one item inside an object list. */
function SubFieldInput({ field, value, onChange, error, id, folder }: { field: SubField; value: unknown; onChange: (v: unknown) => void; error?: string; id: string; folder: string }) {
  const common = { id, 'aria-invalid': error ? true : undefined, className: input };
  switch (field.type) {
    case 'textarea':
      return <textarea {...common} rows={3} value={String(value ?? '')} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return <input {...common} type="number" value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
    case 'boolean':
      return <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />;
    case 'select':
      return (
        <select {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>);
    case 'tags':
      return <TagsInput {...common} value={Array.isArray(value) ? value as string[] : []} onChange={onChange} placeholder={field.placeholder ?? 'React, Next.js, Node.js'} />;
    case 'image':
      return <ImageInput value={value as ImageValue | null} onChange={onChange} folder={folder} invalid={Boolean(error)} />;
    default:
      return <input {...common} type={field.type === 'url' ? 'url' : 'text'} value={String(value ?? '')} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
}

/** Comma-separated list, kept as text while typing so commas and spaces feel natural. */
function TagsInput({ value, onChange, ...rest }: { value: string[]; onChange: (v: unknown) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const [text, setText] = useState(value.join(', '));
  return (
    <input
      {...rest}
      type="text"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(',').map((t) => t.trim()).filter(Boolean));
      }} />);
}

function MarkdownInput({ id, value, onChange, max, invalid }: { id: string; value: string; onChange: (v: string) => void; max?: number; invalid: boolean }) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
        <div className="flex gap-1" role="tablist">
          {['Write', 'Preview'].map((t, i) =>
          <button key={t} type="button" role="tab" aria-selected={preview === (i === 1)} onClick={() => setPreview(i === 1)}
          className={cn('rounded-md px-2.5 py-1 text-xs font-medium', preview === (i === 1) ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900')}>
              {t}
            </button>
          )}
        </div>
        <span className="text-xs text-slate-400">Markdown: ## heading, **bold**, - list, [link](https://…)</span>
      </div>
      {preview ?
      <div className="min-h-[320px] px-5 py-3">{value ? <Markdown>{value}</Markdown> : <p className="mt-4 text-sm text-slate-400">Nothing to preview.</p>}</div> :
      <textarea
        id={id}
        rows={16}
        value={value}
        maxLength={max}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full resize-y border-0 px-4 py-3 font-mono text-sm text-slate-900 focus:outline-none focus:ring-0" />
      }
    </div>);
}

export function FieldInput({ field, value, onChange, errors, folder }: Props) {
  const id = `f-${field.name}`;
  const error = errors[field.name];
  const common = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': field.help ? `${id}-help` : undefined, className: input };
  const str = typeof value === 'string' ? value : '';

  let control: React.ReactNode;
  switch (field.type) {
    case 'text':
    case 'url':
    case 'email':
    case 'tel':
      control = <input {...common} type={field.type === 'text' ? 'text' : field.type} value={str} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'slug':
      control = (
        <div className="flex rounded-xl shadow-sm">
          <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">/</span>
          <input {...common} className={`${input} rounded-l-none shadow-none`} value={str} onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
        </div>);
      break;
    case 'textarea':
      control = <textarea {...common} rows={field.max && field.max <= 300 ? 3 : 5} value={str} maxLength={field.max} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'markdown':
      control = <MarkdownInput id={id} value={str} onChange={onChange} max={field.max} invalid={Boolean(error)} />;
      break;
    case 'number':
      control = <input {...common} type="number" min={field.min} max={field.max} step={field.integer ? 1 : 'any'} value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
      break;
    case 'boolean':
      return (
        <label htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <span className="text-sm font-medium text-slate-800">{field.label}</span>
          {field.help && <span className="text-xs text-slate-500">— {field.help}</span>}
        </label>);
    case 'select':
      control = (
        <select {...common} value={str} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>);
      break;
    case 'icon':
      control = (
        <div role="radiogroup" aria-labelledby={`${id}-label`} className="grid grid-cols-8 gap-1.5 rounded-xl border border-slate-200 bg-white p-2 sm:grid-cols-11">
          {ICON_NAMES.map((name) => {
            const Icon = ICONS[name];
            const selected = value === name;
            return (
              <button key={name} type="button" role="radio" aria-checked={selected} title={name} aria-label={name} onClick={() => onChange(name)}
              className={cn('grid aspect-square place-items-center rounded-lg transition', selected ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900')}>
                <Icon className="h-4 w-4" />
              </button>);
          })}
        </div>);
      break;
    case 'color':
      control = (
        <div className="flex items-center gap-2">
          <input type="color" value={str || '#e2e8f0'} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" aria-label={`${field.label} picker`} />
          <input {...common} value={str} placeholder="#cfe9fb" onChange={(e) => onChange(e.target.value)} />
        </div>);
      break;
    case 'date':
      control = <input {...common} type="date" value={str} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'image':
      control = <ImageInput value={value as ImageValue | null} onChange={onChange} folder={folder} invalid={Boolean(error)} />;
      break;
    case 'stringList': {
      const list = Array.isArray(value) ? value as string[] : [];
      control = (
        <div className="space-y-2">
          {list.map((item, i) =>
          <div key={i} className="flex items-center gap-2">
              <input
              className={input}
              value={item}
              aria-label={`${field.label} ${i + 1}`}
              aria-invalid={errors[`${field.name}.${i}`] ? true : undefined}
              onChange={(e) => onChange(list.map((x, j) => j === i ? e.target.value : x))} />
              <ListControls index={i} length={list.length} onMove={(to) => onChange(move(list, i, to))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
            </div>
          )}
          <button type="button" className={btn.secondary} onClick={() => onChange([...list, ''])} disabled={list.length >= (field.max ?? 50)}>
            <PlusIcon className="h-4 w-4" /> Add
          </button>
        </div>);
      break;
    }
    case 'objectList': {
      const list = Array.isArray(value) ? value as Record<string, unknown>[] : [];
      control = (
        <div className="space-y-3">
          {list.map((item, i) =>
          <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{field.itemLabel} {i + 1}</span>
                <ListControls index={i} length={list.length} onMove={(to) => onChange(move(list, i, to))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {field.fields.map((sub) => {
                const key = `${field.name}.${i}.${sub.name}`;
                const wide = sub.type === 'textarea' || sub.type === 'image' || field.fields.length === 1;
                return (
                  <div key={sub.name} className={wide ? 'sm:col-span-2' : undefined}>
                      <label htmlFor={key} className="mb-1 block text-xs font-medium text-slate-700">{sub.label}{sub.required && <span className="text-red-500"> *</span>}</label>
                      <SubFieldInput
                      id={key}
                      field={sub}
                      folder={folder}
                      value={item[sub.name]}
                      error={errors[key]}
                      onChange={(v) => onChange(list.map((x, j) => j === i ? { ...x, [sub.name]: v } : x))} />
                      {errors[key] && <p className={errorText}>{errors[key]}</p>}
                    </div>);
              })}
              </div>
            </div>
          )}
          <button type="button" className={btn.secondary} onClick={() => onChange([...list, emptyItem(field.fields)])} disabled={list.length >= (field.max ?? 50)}>
            <PlusIcon className="h-4 w-4" /> Add {field.itemLabel.toLowerCase()}
          </button>
        </div>);
      break;
    }
  }

  const max = 'max' in field && (field.type === 'text' || field.type === 'textarea') ? field.max : undefined;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label id={`${id}-label`} htmlFor={id} className={label}>
          {field.label}{field.required && <span className="text-red-500"> *</span>}
        </label>
        <CharCount value={str} max={max} />
      </div>
      {control}
      {field.help && <p id={`${id}-help`} className={help}>{field.help}</p>}
      {error && <p className={errorText} role="alert">{error}</p>}
    </div>);
}
