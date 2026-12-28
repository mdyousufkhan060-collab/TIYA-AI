/** Dec 28 2026 22:32 (owner): the MAIN Gmail of MY ROSE FASHION works there as 'full' staff, but the payment numbers are his too. True only
 *  when the database says this login is the main owner (fashion_owners_list, Google login). The other owners do not get the numbers. Own file. */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export function useFashionMain(slug: string | undefined, role: string): boolean {
  const ask = slug === 'my-rose-fashion' && role === 'full';
  const [main, setMain] = useState(false);
  useEffect(() => {
    if (!ask) { setMain(false); return; }
    let on = true;
    void supabase.rpc('fashion_owners_list').then(({ data }) => { if (on) setMain(Boolean((data as { me_main?: boolean } | null)?.me_main)); });
    return () => { on = false; };
  }, [ask]);
  return main;
}
