/**
 * 🔒 Dec 18 2026 (owner: "পিসির বারে ঢুকো, সাদার ভিতর কালো হয়ে আছে"): the PC pages (PC status, Live work, Files, Writer,
 * Safety, My recipes) follow the one ☀ / 🌙 switch (usePanelLight) like ROSE's menu, pages and the admin. The light colours
 * are in index.css (.adm-light [data-testid="pc-control"] …). Own file; App.tsx wraps those pages in it.
 */
import React from 'react';
import { usePanelLight } from '../../hooks/usePanelLight';

export const PanelTheme: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [light] = usePanelLight();
  return <div className={`flex h-full min-h-0 flex-col gap-1.5 ${light ? 'adm-light pc-light' : ''}`}>{children}</div>;
};
