const form = document.querySelector('#property-search');
const price = form.elements.valor;
const dialog = document.querySelector('#contact-dialog');
const title = document.querySelector('#dialog-title');
const description = document.querySelector('#dialog-description');
const summary = document.querySelector('#search-summary');
const nav = document.querySelector('#navigation');
const menu = document.querySelector('.menu-toggle');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

function updatePrices() {
  const renting = form.elements.finalidade.value === 'alugar';
  const values = renting ? [1500, 2000, 2500, 3000, 4000, 5000] : [250000, 300000, 400000, 500000, 700000, 1000000];
  price.replaceChildren(new Option('Selecione', ''), ...values.map(value => new Option(currency.format(value), String(value))));
}
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); }
function openDialog(kind) {
  summary.hidden = true;
  if (kind === 'about') {
    title.textContent = 'Conheça a Bruna Lauer';
    description.textContent = 'Corretora de imóveis em Sorocaba. Para morar ou investir, conte com a Bruna para conversar sobre o que você procura.';
  } else if (kind === 'why') {
    title.textContent = 'Por que escolher a Bruna?';
    description.textContent = 'Converse diretamente com a corretora, conte o que procura em Sorocaba e combine uma visita para conhecer o imóvel de perto.';
  } else if (kind === 'help') {
    title.textContent = 'Como podemos ajudar?';
    description.textContent = 'Use os filtros para informar o perfil de imóvel que procura. Para tirar dúvidas, anunciar um imóvel ou agendar uma visita, fale com a Bruna.';
  } else {
    title.textContent = 'Seu imóvel, novos planos.';
    description.textContent = 'Quer vender ou alugar seu imóvel em Sorocaba? Converse com a Bruna e conheça o trabalho dela.';
  }
  closeMenu();
  dialog.showModal();
}
form.addEventListener('change', event => { if (event.target.name === 'finalidade') updatePrices(); });
document.querySelectorAll('[data-purpose]').forEach(link => link.addEventListener('click', () => {
  form.elements.finalidade.value = link.dataset.purpose;
  updatePrices(); closeMenu();
}));
document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => openDialog(button.dataset.dialog)));
document.querySelector('#search-intent').addEventListener('click', () => form.elements.bairro.focus());
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  showListings();
  document.querySelector('#imoveis').scrollIntoView({ behavior: 'smooth' });
});
updatePrices();

const listingsGrid = document.querySelector('.listings-grid');
const listingsStatus = document.querySelector('.listings-status');
const listingsEmpty = document.querySelector('.listings-empty');
const listingTabs = document.querySelectorAll('[data-listing-purpose]');

function showListings() {
  const renting = form.elements.finalidade.value === 'alugar';
  const amount = renting ? 1800 : 250000;
  const neighborhood = form.elements.bairro.value.trim().toLocaleLowerCase('pt-BR');
  const maxPrice = Number(form.elements.valor.value);
  const bedrooms = Number(form.elements.quartos.value);
  const matches = (!neighborhood || 'centro'.includes(neighborhood)) && (!maxPrice || amount <= maxPrice) && (!bedrooms || bedrooms <= 2);
  listingTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.listingPurpose === form.elements.finalidade.value)));
  listingsGrid.replaceChildren();
  listingsEmpty.hidden = matches;
  listingsStatus.textContent = matches ? `Exemplos para ${renting ? 'alugar' : 'comprar'} em Sorocaba` : 'Nenhum exemplo encontrado';
  if (!matches) return;
  for (let index = 0; index < 6; index++) {
    const card = document.createElement('article');
    card.className = 'property-card';
    card.innerHTML = `<div class="property-image"><img src="assets/hero-hd.png" alt="Imagem ilustrativa de imóvel" loading="lazy"><span>EXEMPLO FICTÍCIO</span></div><div class="property-content"><p class="property-type">Apartamento · ${renting ? 'Aluguel' : 'Venda'}</p><h3>Centro, Sorocaba</h3><p class="property-features">55 m² <span>·</span> 2 quartos <span>·</span> 1 vaga</p><p class="property-price">${currency.format(amount)}${renting ? '<small> / mês</small>' : ''}</p><p class="property-note">Valores e informações ilustrativos</p></div>`;
    listingsGrid.append(card);
  }
}
listingTabs.forEach(tab => tab.addEventListener('click', () => {
  form.elements.finalidade.value = tab.dataset.listingPurpose;
  updatePrices();
  showListings();
}));
showListings();

nav.querySelectorAll('a[href="#sobre-a-bruna"]').forEach(link => link.addEventListener('click', closeMenu));
