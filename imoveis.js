const form = document.querySelector('#results-filters');
const grid = document.querySelector('.listings-grid');
const status = document.querySelector('.listings-status');
const empty = document.querySelector('.listings-empty');
const tabs = document.querySelectorAll('[data-listing-purpose]');
const params = new URLSearchParams(location.search);
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
let purpose = params.get('finalidade') === 'alugar' ? 'alugar' : 'comprar';

function updatePrices(selected = '') {
  const values = purpose === 'alugar' ? [1500, 2000, 2500, 3000, 4000, 5000] : [250000, 300000, 400000, 500000, 700000, 1000000];
  form.elements.valor.replaceChildren(new Option('Qualquer valor', ''), ...values.map(value => new Option(currency.format(value), String(value))));
  form.elements.valor.value = selected;
}

function showListings() {
  const renting = purpose === 'alugar';
  const amount = renting ? 1800 : 250000;
  const neighborhood = form.elements.bairro.value.trim().toLocaleLowerCase('pt-BR');
  const maxPrice = Number(form.elements.valor.value);
  const bedrooms = Number(form.elements.quartos.value);
  const matches = (!neighborhood || 'centro'.includes(neighborhood)) && (!maxPrice || amount <= maxPrice) && (!bedrooms || bedrooms <= 2);
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.listingPurpose === purpose)));
  grid.replaceChildren();
  empty.hidden = matches;
  status.textContent = matches ? `Exemplos para ${renting ? 'alugar' : 'comprar'} em Sorocaba` : 'Nenhum exemplo encontrado';
  if (!matches) return;
  for (let index = 0; index < 6; index++) {
    const card = document.createElement('article');
    card.className = 'property-card';
    card.innerHTML = `<div class="property-image"><img src="assets/hero-hd.png" alt="Imagem ilustrativa de imóvel" loading="lazy"><span>EXEMPLO FICTÍCIO</span></div><div class="property-content"><p class="property-type">Apartamento · ${renting ? 'Aluguel' : 'Venda'}</p><h3>Centro, Sorocaba</h3><p class="property-features">55 m² <span>·</span> 2 quartos <span>·</span> 1 vaga</p><p class="property-price">${currency.format(amount)}${renting ? '<small> / mês</small>' : ''}</p><p class="property-note">Valores e informações ilustrativos</p></div>`;
    grid.append(card);
  }
}

function updateUrl() {
  const search = new URLSearchParams(new FormData(form));
  search.set('finalidade', purpose);
  history.replaceState(null, '', `?${search}`);
}

form.elements.bairro.value = params.get('bairro') || '';
form.elements.quartos.value = params.get('quartos') || '';
updatePrices(params.get('valor') || '');
form.addEventListener('submit', event => { event.preventDefault(); updateUrl(); showListings(); });
tabs.forEach(tab => tab.addEventListener('click', () => {
  if (purpose !== tab.dataset.listingPurpose) {
    purpose = tab.dataset.listingPurpose;
    updatePrices();
  }
  updateUrl();
  showListings();
}));
showListings();
