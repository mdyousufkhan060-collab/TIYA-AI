// 🔒 Dec 27 2026 18:26 (owner): which kind of website the customer runs, in plain English for the bill. Key = stores.template. Own file; api/invoice.js uses it.
const KIND = {
  foodbazaar: 'Food & restaurant online shop', fashionhub: 'Fashion & clothing online shop', sotadari: 'Grocery & daily needs online shop',
  gadgetzone: 'Gadget & mobile accessories online shop', homenest: 'Furniture & home decor online shop', medicare: 'Medicine & healthcare online shop',
  printpack: 'Printing & packaging website', glowbeauty: 'Beauty & cosmetics online shop', thalabati: 'Crockery & household online shop',
  electrohaat: 'Electronics & home appliance online shop', boighor: 'Books & stationery online shop', cakehouse: 'Cake, flower & gift online shop',
  tour: 'Tour & travel website', dapperclub: 'Watch & accessories online shop', bytebuild: 'Computer & parts online shop', powertech: 'Machinery & tools online shop',
  shopshotoi: 'Multi-category online shop', noorislamic: 'Islamic products online shop',
};
export const siteKind = (t) => KIND[String(t || '').toLowerCase()] || 'Online shop website';
