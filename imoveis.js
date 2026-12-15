const form = document.querySelector('#results-filters');
const grid = document.querySelector('.listings-grid');
const status = document.querySelector('.listings-status');
const empty = document.querySelector('.listings-empty');
const tabs = document.querySelectorAll('[data-listing-purpose]');
const params = new URLSearchParams(location.search);
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
let purpose = params.get('finalidade') === 'alugar' ? 'alugar' : 'comprar';
let properties = [];

function updatePrices(selected = '') {
  const values = purpose === 'alugar' ? [1500, 2000, 2500, 3000, 4000, 5000] : [250000, 300000, 400000, 500000, 700000, 1000000];
  form.elements.valor.replaceChildren(new Option('Qualquer valor', ''), ...values.map(value => new Option(currency.format(value), String(value))));
  form.elements.valor.value = selected;
}

function normalized(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function showListings() {
  const renting = purpose === 'alugar';
  const maxPrice = Number(form.elements.valor.value);
  const bedrooms = Number(form.elements.quartos.value);
  const neighborhood = normalized(form.elements.bairro.value);
  const matches = properties.filter(property => {
    const amount = renting ? property.aluguel : property.venda;
    return amount && (!maxPrice || amount <= maxPrice) && (!bedrooms || property.quartos >= bedrooms) && (!neighborhood || normalized(property.bairro).includes(neighborhood));
  });
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.listingPurpose === purpose)));
  grid.replaceChildren();
  empty.hidden = matches.length > 0;
  status.textContent = `${matches.length} ${matches.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
  for (const property of matches) {
    const card = document.createElement('article');
    card.className = 'property-card';
    const amount = renting ? property.aluguel : property.venda;
    const fees = [property.condominio == null ? 'Condomínio não informado' : `Condomínio ${currency.format(property.condominio)}`, property.iptu == null ? 'IPTU não informado' : `IPTU ${currency.format(property.iptu)}`];
    const detailUrl = `imovel.html?id=${encodeURIComponent(property.id)}&finalidade=${purpose}`;
    card.innerHTML = `<div class="property-content"><p class="property-type">${property.tipo} · ${renting ? 'Aluguel' : 'Venda'}</p><h3><a class="card-detail-link" href="${detailUrl}">${property.bairro}, ${property.cidade}</a></h3><p class="property-note">${property.rua}</p><p class="property-features">${property.area} m² · ${property.quartos} quartos · ${property.banheiros} ${property.banheiros === 1 ? 'banheiro' : 'banheiros'} · ${property.vagas} ${property.vagas === 1 ? 'vaga' : 'vagas'}</p><p class="property-price">${currency.format(amount)}${renting ? '<small> / mês</small>' : ''}</p><p class="property-note">${fees.join(' · ')}</p></div>`;
    if (property.fotos?.length) {
      const photo = document.createElement('div');
      photo.className = 'property-image';
      const image = document.createElement('img');
      image.onerror = () => { image.onerror = null; image.src = property.fotosLocais?.[current] || ''; };
      let current = 0;
      image.src = property.fotos[0];
      image.alt = `${property.tipo} em ${property.bairro}, ${property.cidade}`;
      image.loading = 'lazy';
      photo.append(image);
      if (property.fotos.length > 1) {

        const previous = document.createElement('button');
        const next = document.createElement('button');
        previous.className = 'photo-prev';
        next.className = 'photo-next';
        previous.type = next.type = 'button';
        previous.textContent = '‹';
        next.textContent = '›';
        previous.setAttribute('aria-label', 'Foto anterior');
        next.setAttribute('aria-label', 'Próxima foto');
        previous.addEventListener('click', () => { current = (current + property.fotos.length - 1) % property.fotos.length; image.onerror = () => { image.onerror = null; image.src = property.fotosLocais?.[current] || ''; }; image.src = property.fotos[current]; });
        next.addEventListener('click', () => { current = (current + 1) % property.fotos.length; image.onerror = () => { image.onerror = null; image.src = property.fotosLocais?.[current] || ''; }; image.src = property.fotos[current]; });
        photo.append(previous, next);
      }
      card.prepend(photo);
    }
    card.addEventListener('click', event => {
      if (!event.target.closest('button, a')) window.location.href = detailUrl;
    });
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
  if (purpose !== tab.dataset.listingPurpose) { purpose = tab.dataset.listingPurpose; updatePrices(); }
  updateUrl();
  showListings();
}));
fetch('imoveis-dados.json').then(response => {
  if (!response.ok) throw new Error('Falha ao carregar os imóveis');
  return response.json();
}).then(data => { properties = data; showListings(); }).catch(() => {
  status.textContent = 'Não foi possível carregar os imóveis. Tente novamente mais tarde.';
});
