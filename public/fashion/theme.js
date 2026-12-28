// light / dark before the first paint (one switch for the whole shop)
(function () { var d = false; try { d = localStorage.getItem('mrf_dark') === '1'; } catch (e) {} document.documentElement.className = d ? 'dark' : ''; })();
