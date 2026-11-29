'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const pageSize = 30;
  let lots = [];
  let page = 0;
  const sexNames = {C: 'Colt', F: 'Filly', G: 'Gelding', M: 'Mare', S: 'Stallion', U: 'Foal in utero'};
  const node = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };
  const fact = (label, value) => {
    const line = node('div');
    line.append(node('strong', '', `${label} `), document.createTextNode(value || 'Not listed'));
    return line;
  };
  const card = lot => {
    const item = node('article', 'horse');
    const identity = node('div');
    const year = lot.foalYearListed ? `Year listed: ${lot.foalYearListed}` : 'Year not listed';
    identity.append(node('h3', '', lot.name), node('div', 'small', `${sexNames[lot.sexCode] || lot.sexCode || 'Sex not listed'} · ${lot.colorListed || 'Color not listed'} · ${year}`));
    const pedigree = node('div', 'facts pedigree');
    pedigree.append(fact('Sire', lot.sire), fact('Dam', lot.dam), fact('Damsire', lot.damSire));
    const consignor = node('div', 'facts consignor');
    consignor.append(fact('Consignor', lot.consignor), fact('Sale day', `January ${13 + lot.session} · Session ${lot.session}`));
    item.append(node('div', 'hip', `HIP ${lot.hip}`), identity, pedigree, consignor);
    return item;
  };
  function render() {
    const query = $('search').value.trim().toLocaleLowerCase();
    const session = $('session').value;
    const filtered = lots.filter(lot => (!session || String(lot.session) === session) &&
      [lot.hip, lot.name, lot.sire, lot.dam, lot.consignor].some(value => String(value || '').toLocaleLowerCase().includes(query)));
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages - 1);
    $('total').textContent = `${filtered.length.toLocaleString()} of ${lots.length.toLocaleString()} entries`;
    $('page').textContent = `Page ${page + 1} of ${pages}`;
    $('previous').disabled = page === 0;
    $('next').disabled = page >= pages - 1;
    $('results').replaceChildren();
    if (!filtered.length) $('results').append(node('p', 'empty', 'No entries match that search.'));
    else $('results').append(...filtered.slice(page * pageSize, (page + 1) * pageSize).map(card));
  }
  $('search').addEventListener('input', () => { page = 0; render(); });
  $('session').addEventListener('change', () => { page = 0; render(); });
  $('previous').addEventListener('click', () => { if (page > 0) { page--; render(); } });
  $('next').addEventListener('click', () => { page++; render(); });
  fetch('../catalog/heritage-winter-2027/listing.json')
    .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
    .then(data => {
      if (!Array.isArray(data.lots) || data.lots.length !== data.count) throw new Error('Invalid listing data');
      lots = data.lots;
      render();
    })
    .catch(() => { $('total').textContent = 'Listing unavailable'; $('error').hidden = false; $('error').textContent = 'The listing could not be loaded. Please try again or use the official listing link above.'; $('previous').disabled = true; $('next').disabled = true; });
})();
