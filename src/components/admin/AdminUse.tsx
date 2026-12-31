/**
 * 🔒 Dec 31 2026 15:10 (owner: "কতজন ডাউনলোড দিয়েছে এই হিসাবটা এখানে নাই কেন … বসাও এখানে"): DASHBOARD › Apps and downloads.
 * How many people downloaded, installed and used what we give away. Numbers: admin_use_counts (main admins only); the counting is count_use
 * (public/use-count.js, public/edit/js/usecount.js) and the older app_downloads, login_events, site_visits, store_visits. Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type N = { today: number; week: number; month: number; total: number; times: number; times_today: number; since: string };
const ROWS: Array<[string, Array<[string, string]>]> = [
  ['VIDEO EDITOR', [['editor_page', 'Saw the app page'], ['editor_install', 'Installed the app'], ['editor_open', 'Opened the editor'], ['editor_video', 'Made a video']]],
  ['ROSE APP', [['rose_download', 'Downloaded from website'], ['rose_phone', 'Signed in on phone'], ['rose_web', 'Signed in on computer / web']]],
  ['SHOP ADMIN APP', [['shopadmin_page', 'Saw the install page'], ['shopadmin_install', 'Installed the app']]],
  ['WEBSITE', [['home', 'Home page visitors'], ['start_page', 'Free shop page visitors'], ['shops_seen', "Visitors in all shops"]]],
];
const num = (n?: number) => (Number(n) || 0).toLocaleString('en-IN');

export const AdminUse: React.FC = () => {
  const [d, setD] = useState<Record<string, N> | null>(null), [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    const load = () => void supabase.rpc('admin_use_counts').then(({ data, error }) => { if (!on) return; if (error) setErr(error.message); else { setErr(''); setD((data as Record<string, N>) || {}); } }, () => undefined);
    load(); window.addEventListener('rose-admin-refresh', load);
    return () => { on = false; window.removeEventListener('rose-admin-refresh', load); };
  }, []);
  if (err) return <p className="ab-err">{err}</p>;
  if (!d) return null;
  return (
    <section className="ab-c ab-use" data-testid="admin-use">
      <h3>Apps and downloads<span>people, each counted once</span></h3>
      <div className="ab-ut" role="table">
        <div className="ab-ur ab-uh" role="row"><span /><b>Today</b><b>7 days</b><b>30 days</b><b>Total</b></div>
        {ROWS.map(([t, l]) => (
          <React.Fragment key={t}>
            <p className="ab-ug">{t}</p>
            {l.map(([k, n]) => {
              const x = d[k];
              return <div key={k} className="ab-ur" role="row"><span>{n}{k === 'editor_video' && x ? <small>{num(x.times)} videos in all, {num(x.times_today)} today</small> : null}</span><b>{num(x?.today)}</b><b>{num(x?.week)}</b><b>{num(x?.month)}</b><b className="t">{num(x?.total)}</b></div>;
            })}
          </React.Fragment>
        ))}
      </div>
      <p className="ab-tip">এডিটর, শপ অ্যাডমিন অ্যাপ আর হোম পেজের হিসাব ৩১ ডিসেম্বর ২০২৬ থেকে শুরু, আগেরটা গোনা হয়নি। Google Play আর Microsoft Store-এর ডাউনলোড শুধু তাদের নিজের পাতায় দেখা যায়।</p>
    </section>
  );
};
