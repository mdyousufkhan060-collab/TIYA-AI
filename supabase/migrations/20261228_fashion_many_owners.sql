-- MY ROSE FASHION has up to five owners (fashion_owners), each works in the shop as 'full'. Every other shop keeps one full access (owner, Dec 28 2026 22:32, applied 23:2x).
create unique index store_staff_one_full_2 on public.store_staff (store_id) where role = 'full' and store_id <> '4bf7d9c5-1c4f-405c-9e47-2c9a6e40f385';
drop index public.store_staff_one_full;
alter index public.store_staff_one_full_2 rename to store_staff_one_full;
