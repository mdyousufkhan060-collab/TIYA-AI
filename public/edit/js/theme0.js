// runs before anything is drawn: black at the start, white only for who chose it (app.js)
try { if (localStorage.getItem('mrbd-edit-look') !== 'light') document.body.classList.add('dark'); } catch (e) { document.body.classList.add('dark'); }
