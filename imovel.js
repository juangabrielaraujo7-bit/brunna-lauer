const page = document.querySelector('#detail-page');
const params = new URLSearchParams(location.search);
const id = params.get('id');
const purpose = params.get('finalidade') === 'alugar' ? 'alugar' : 'comprar';
const renting = purpose === 'alugar';
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
document.querySelector('#back-results').href = `imoveis.html?finalidade=${purpose}`;
const dialog = document.querySelector('#photo-dialog');
const dialogImage = dialog.querySelector('img');
let photos = [];
let current = 0;
function displayPhoto() { dialogImage.src = photos[current]; dialog.querySelector('.gallery-count').textContent = `${current + 1} / ${photos.length}`; }
dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
dialog.querySelector('.gallery-prev').addEventListener('click', () => { current = (current + photos.length - 1) % photos.length; displayPhoto(); });
dialog.querySelector('.gallery-next').addEventListener('click', () => { current = (current + 1) % photos.length; displayPhoto(); });

fetch('imoveis-dados.json').then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(properties => {
  const property = properties.find(item => item.id === id);
  if (!property || !(renting ? property.aluguel : property.venda)) { page.textContent = 'Imóvel não encontrado para esta modalidade.'; return; }
  photos = property.fotos || [];
  document.title = `${property.tipo} em ${property.bairro} | Bruna Lauer`;
  page.innerHTML = `<a class="detail-return" href="imoveis.html?finalidade=${purpose}">← Voltar aos imóveis</a><div class="detail-gallery"></div><div class="detail-layout"><div><section class="detail-section"><p class="detail-type"></p><h1 class="detail-title"></h1><p class="detail-address"></p><div class="detail-features"></div></section><section class="detail-section"><h2>Sobre este imóvel</h2><p class="detail-description"></p></section><section class="detail-section"><h2>Localização</h2><p class="detail-location"></p></section></div><aside class="detail-pricebox"><h2>${renting ? 'Aluguel' : 'Valor de venda'}</h2><p class="detail-price"></p><div class="detail-fees"></div><a class="detail-contact" href="https://www.instagram.com/brunalauerimoveis/" target="_blank" rel="noopener noreferrer">Conversar com a Bruna</a><p>Consulte disponibilidade e valores.</p></aside></div>`;
  page.querySelector('.detail-type').textContent = renting ? 'PARA ALUGAR' : 'À VENDA';
  page.querySelector('.detail-title').textContent = `${property.tipo} com ${property.quartos} quartos em ${property.bairro}`;
  page.querySelector('.detail-address').textContent = `${property.rua} · ${property.bairro}, ${property.cidade}`;
  page.querySelector('.detail-features').textContent = `${property.area} m²  ·  ${property.quartos} quartos  ·  ${property.banheiros} ${property.banheiros === 1 ? 'banheiro' : 'banheiros'}  ·  ${property.vagas} ${property.vagas === 1 ? 'vaga' : 'vagas'}`;
  page.querySelector('.detail-description').textContent = property.descricao || 'Consulte a Bruna para saber mais sobre este imóvel.';
  page.querySelector('.detail-location').textContent = `${property.rua} · ${property.bairro}, ${property.cidade} — SP`;
  page.querySelector('.detail-price').textContent = money.format(renting ? property.aluguel : property.venda) + (renting ? ' / mês' : '');
  page.querySelector('.detail-fees').textContent = `Condomínio: ${property.condominio == null ? 'não informado' : money.format(property.condominio)}  ·  IPTU: ${property.iptu == null ? 'não informado' : money.format(property.iptu)}`;
  const gallery = page.querySelector('.detail-gallery');
  photos.forEach((src, index) => { const button = document.createElement('button'); button.type = 'button'; button.setAttribute('aria-label', `Ver foto ${index + 1}`); const img = document.createElement('img'); img.src = src; img.alt = `${property.tipo} em ${property.bairro}, foto ${index + 1}`; button.append(img); button.addEventListener('click', () => { current = index; displayPhoto(); dialog.showModal(); }); gallery.append(button); });
}).catch(() => { page.textContent = 'Não foi possível carregar este imóvel. Tente novamente.'; });
