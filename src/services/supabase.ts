/**
 * عميل Supabase (الخطة المجانية) لاستقبال بلاغات تغيير الأجرة وإضافة خطوط جديدة.
 * لو المتغيرات البيئية مش متضافة لسه، التطبيق بيشتغل Offline بدون أي أخطاء!
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { TransitReport } from '../storage/localStore';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;
if (isSupabaseConfigured) {
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export async function submitReportToCloud(
  report: TransitReport
): Promise<'pending_review' | 'queued_offline'> {
  if (!client) return 'queued_offline';
  try {
    const { error } = await client.from('transit_reports').insert({
      report_type: report.type,
      route_name: report.routeName,
      old_fare: report.oldFare ?? null,
      new_fare: report.newFare ?? null,
      details: report.details,
      status: 'pending',
    });
    if (error) return 'queued_offline';
    return 'pending_review';
  } catch {
    return 'queued_offline';
  }
}
