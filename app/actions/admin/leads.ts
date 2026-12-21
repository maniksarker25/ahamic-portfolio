'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getCollectionHandle, SYSTEM } from '@/lib/server/mongo';
import { requireAdmin } from '@/lib/server/session';
import { toObjectId } from '@/lib/server/serialize';
import { logActivity } from '@/lib/server/activity';
import { LEAD_STATUSES } from '@/lib/content/registry';

type Result = { ok: boolean; error?: string };

const Update = z.object({
  status: z.enum(LEAD_STATUSES),
  note: z.string().trim().max(2000)
});

export async function updateLead(id: string, input: unknown): Promise<Result> {
  const me = await requireAdmin();
  const objectId = toObjectId(id);
  const parsed = Update.safeParse(input);
  if (!objectId || !parsed.success) return { ok: false, error: 'Invalid update.' };

  const res = await (await getCollectionHandle(SYSTEM.leads)).updateOne({ _id: objectId }, { $set: { ...parsed.data, updatedAt: new Date() } });
  if (!res.matchedCount) return { ok: false, error: 'Lead not found.' };
  await logActivity(me, 'leads.update', `${id} → ${parsed.data.status}`);
  revalidatePath('/admin-dashboard/leads');
  return { ok: true };
}

export async function deleteLead(id: string): Promise<Result> {
  const me = await requireAdmin();
  const objectId = toObjectId(id);
  if (!objectId) return { ok: false, error: 'Lead not found.' };
  await (await getCollectionHandle(SYSTEM.leads)).deleteOne({ _id: objectId });
  await logActivity(me, 'leads.delete', id);
  revalidatePath('/admin-dashboard/leads');
  return { ok: true };
}
