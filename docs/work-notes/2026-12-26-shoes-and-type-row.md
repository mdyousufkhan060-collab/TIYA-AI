# Men's and kids' shoes in the fashion demo · one row for "What are you adding?" (Dec 26 2026 17:26, 17:28)
- public/demos/stores.js, last block N.fashionhub: 4 men's and 3 kids'/baby shoes (free Unsplash pictures, each looked at, no people; demo only). Shoes in Add Product have "Kids size" 18-34. stores.js?v=n4.
- src/components/workspace/TypeRow.tsx + type-row.css, wired in ProductForm.tsx: one row in every shop, swipe on a phone, pull or ‹ › on a computer; the chosen kind stands first.
- Test: 16 demo admins at 390 px, one row, no sideways overflow. Undo: put the old .pf-ty grid back in ProductForm.tsx.
