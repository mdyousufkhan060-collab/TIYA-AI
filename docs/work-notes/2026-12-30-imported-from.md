# IMPORTED FROM: FIND NEW, REMOVE ALL (owner OK on the picture 19:44)
Shop admin › Products › IMPORT, under step 1.
- Files: src/components/workspace/ImportedFrom.tsx, src/lib/importSources.ts (+test), 9 small lines in ImportProducts.tsx. Table product_sources and function import_remove: migration 20261230_import_sources.sql (he ran it himself in the SQL editor at 19:55, the app's question could not be shown).
- Each imported product keeps the link or file it came from. A second import: same name, same code or same product page = "Already in your shop".
- REMOVE ALL: first a count, then the question; owners only (first owner, added owners, our admin). A product that stands in an order is only turned OFF. Photos go too, unless used elsewhere in the shop.
- Tried in the database with rollback: owner 1 removed / 1 turned off, own product stays; a stranger refused, sees and adds nothing; not signed in: nothing.
- Products imported before Dec 30 20:00 carry no link.
- Undo: git revert; the table may stay.
