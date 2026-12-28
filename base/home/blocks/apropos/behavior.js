/* The last folder leads to the contacts: smoothly, to the very end of the page. */
kcPage.block('.b-apropos a', (a, T) => { a.onclick = (e) => { e.preventDefault(); T.aller(1e7); }; });
