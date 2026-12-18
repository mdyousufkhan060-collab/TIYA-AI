# Main admin › Customers › 06 CONNECTIONS (Dec 18 2026)
Owner OK on Admin-connections-mockup ("ঠিক আছে বানাও").
- Migration admin_customer_channels: `admin_customer_channels(p_user)` (pages, last + this-month per channel, not-answered count, shops with
  this month's website chats) and `admin_channels_summary()` (per user: fb/wa/ms/ig/em on). Both SECURITY DEFINER + is_admin(), anon revoked.
- NEW src/components/admin/CustomerConnections.tsx: ChannelMini (small logos in the list, one shared call per minute),
  useCustomerChannels, ConnectionsBody (7 rows with real logos, CONNECTED / THIS MONTH / NO REPLY, OPEN THIS SHOP'S INBOX = BusinessInbox ownerId admin).
- AdminCustomers.tsx: bar CONNECTIONS after PAYMENTS (business Gmails only), ChannelMini in the list row tags.
- Tests: a customer calling either function → "Admin only"; admin gets the data. Read only; no token columns are read.
Undo: git revert; drop the two functions.
