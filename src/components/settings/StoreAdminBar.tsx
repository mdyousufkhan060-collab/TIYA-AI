import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SettingsBar } from './SettingsShell';

/**
 * STORE ADMIN bar (owner OK, Dec 1 2026 10:40 AM · mockup site_owner_flow_plan_v2) — own file. LOCKED.
 * In ROSE's Settings, right above the Gmail account card (phone: under ROSE's bars; computer: inside Settings).
 * Only for a shop owner or staff; the shop's name on the right. Opens the website admin (App.tsx 'rose-open-store-admin').
 */
export const StoreAdminBar: React.FC = () => {
  const [shop, setShop] = useState('');
  useEffect(() => {
    let gone = false;
    void (async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user?.id;
      if (!uid) return;
      const [{ data: own }, { data: staff }] = await Promise.all([
        supabase.from('stores').select('name').eq('owner_id', uid).order('created_at').limit(1),
        supabase.rpc('my_staff_stores'),
      ]);
      let name = ((own as Array<{ name: string }>) || [])[0]?.name || '';
      if (!name && Array.isArray(staff) && staff.length) {
        const { data: st } = await supabase.from('stores').select('name').eq('id', (staff[0] as { store_id: string }).store_id).maybeSingle();
        name = (st as { name?: string } | null)?.name || '';
      }
      if (!gone) setShop(name);
    })();
    return () => {
      gone = true;
    };
  }, []);
  if (!shop) return null;
  return (
    <div className="mt-2">
      <SettingsBar title="STORE ADMIN" value={shop.toUpperCase()} onClick={() => window.dispatchEvent(new Event('rose-open-store-admin'))} testId="settings-store-admin" />
    </div>
  );
};
