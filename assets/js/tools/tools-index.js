/* Free tools index: search box and category filter */
(function () {
  var q = document.getElementById('tools-q'), cat = 'all', cards = [].slice.call(document.querySelectorAll('#tools-grid .tool-card'));
  var chips = [].slice.call(document.querySelectorAll('.tools-bar [data-cat]')), empty = document.getElementById('tools-empty');
  function run() {
    var term = q.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (c) { var ok = (cat === 'all' || c.dataset.cat === cat) && (!term || c.textContent.toLowerCase().indexOf(term) > -1); c.hidden = !ok; if (ok) n++; });
    empty.hidden = n > 0;
    // the 'need another tool' card only fills the grid when nothing is filtered
    document.getElementById('tools-grid').classList.toggle('is-filtered', cat !== 'all' || !!term);
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.cat; chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); run(); }); });
  q.addEventListener('input', run);
})();
