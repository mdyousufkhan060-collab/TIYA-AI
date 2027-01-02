# Shop admin menu in order + BANNERS page (Jan 2 2027, owner 19:28, mockup, OK 19:33)
- Products: 2.1 Add / upload · 2.2 Categories · 2.3 BANNERS (new) · 2.4 Offers & Coupons. Orders: … Customers · Reviews · Accounts. Website: Design & Colour · Domain · SEO · Landing.
- New file src/components/workspace/BannersTab.tsx: MAIN (stores.banners), CATEGORY (store_categories.banner_url), OFFER (stores.offer_banners). Same lists as before, nothing moved in the database. Saves by itself. DesignTab no longer writes banners.
- Touched: StorePanel.tsx (bars, groups, tab), AdminNav.tsx (icon), adminStudio.ts, adminViews.ts, shopIntent.ts, tiyaNavigation.ts, businessMenu.ts, pcTour.ts, adminBn.ts, OwnerAdminPreview.tsx, LandingPagesPanel.tsx (words).
- Who: the same right as before (design); database rules unchanged.
- Test: /demo-admin?s=fashionhub on phone and PC. Undo: revert this commit.
