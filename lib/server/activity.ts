import 'server-only';
import { revalidatePath } from 'next/cache';
import { getCollectionHandle, SYSTEM } from './mongo';
import type { CurrentAdmin } from './session';

export type ActivityDoc = {
  createdAt: Date;
  adminId: string | null;
  adminEmail: string;
  action: string;
  target?: string;
  ip?: string;
};

/** Audit trail shown on the dashboard overview. Never throws: logging must not break the action. */
export async function logActivity(admin: Pick<CurrentAdmin, 'id' | 'email'> | null, action: string, target?: string, ip?: string) {
  try {
    const col = await getCollectionHandle<ActivityDoc>(SYSTEM.activity);
    await col.insertOne({ createdAt: new Date(), adminId: admin?.id ?? null, adminEmail: admin?.email ?? '', action, target, ip });
  } catch (err) {
    console.error('[activity] failed to log', action, err);
  }
}

/** Re-render every public page on its next visit (the site is small, so this is cheap and always correct). */
export function revalidateSite() {
  revalidatePath('/', 'layout');
}
