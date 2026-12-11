const products = [
  { id: 1, name: 'Skip the Kiskii Questions', sub: 'The Kiskii Club Hoodie', price: 449, category: 'kiskii', tag: 'BESTSELLER', color: 'Plum', hex: '#3e1129', desc: 'For the ones who would rather skip the small talk. A statement piece with a little playful honesty.' },
  { id: 2, name: 'Ready for a Kiskii Date?', sub: 'The Kiskii Club Hoodie', price: 449, category: 'kiskii', tag: 'NEW', color: 'Dusty Rose', hex: '#c99aa3', desc: 'A soft shade, a direct question, and a little room for possibility.' },
  { id: 3, name: 'I Said One Bite.', sub: 'A Little Sweet Hoodie', price: 479, category: 'sweet', tag: 'PLAYFUL', color: 'Cream', hex: '#e9dfcc', desc: 'For the dessert people. A little cheek, a lot of character, and absolutely no sharing promises.' },
  { id: 4, name: 'Balance / Infinity / Love', sub: 'The 888 Hoodie', price: 499, category: 'meaning', tag: 'SIGNATURE', color: 'Teal', hex: '#176c68', desc: 'A reminder of balance, connection, prosperity and love — built into one considered design.' }
];

const CART_KEY = 'timaci-cart-v1';
const $ = (selector) => document.querySelector(selector);
const money = (amount) => 'R ' + amount.toFixed(2);
let cart = loadCart();
let activeFilter = 'all';
let activeQuery = '';
let selectedSize = 'M';
let selectedProduct = null;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(item =>
      products.some(product => product.id === item.id) &&
      typeof item.size === 'string' && Number.isInteger(item.qty) && item.qty > 0
    ) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Storage may be unavailable. */ }
}

function hoodie(product) {
  return `<svg viewBox="0 0 440 500" role="img" aria-label="${product.color} TIMACI hoodie">
    <defs><linearGradient id="fabric-${product.id}" x1="0" x2="1" y1="0" y2="1">
      <stop stop-color="${product.hex}"/><stop offset="1" stop-color="#211018"/>
    </linearGradient></defs>
    <path d="M155 86Q220 48 285 86L348 126Q375 144 386 185L423 398Q426 418 405 424L326 443 305 268 305 467Q220 488 135 467L135 268 114 443 35 424Q14 418 17 398L54 185Q65 144 92 126Z" fill="url(#fabric-${product.id})" stroke="#987080" stroke-width="2"/>
    <path d="M155 86Q220 30 285 86L272 151Q220 195 168 151Z" fill="#2b0b1c" stroke="#987080" stroke-width="2"/>
    <text x="220" y="250" fill="#f5efe6" text-anchor="middle" font-family="Georgia" font-size="19" letter-spacing="3">TIMACI</text>
  </svg>`;
}

function renderProducts() {
  const grid = $('#productGrid');
  if (!grid) return;
  const list = products.filter(product => (activeFilter === 'all' || product.category === activeFilter) && (!activeQuery || [product.name, product.sub, product.desc, product.color].join(' ').toLowerCase().includes(activeQuery.toLowerCase())));
  const sort = $('#sort')?.value || 'featured';
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);

  $('#collectionStatus').textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}${activeQuery ? ` matching “${activeQuery}”` : ''}`;
  grid.innerHTML = list.length ? list.map(product => `
    <article class="product-card" data-id="${product.id}" tabindex="0" role="button" aria-label="View ${product.name}">
      <div class="product-visual" style="background:${product.hex}25">
        ${hoodie(product)}
        <span class="product-tag">${product.tag}</span>
        <span class="quick-view">VIEW DETAILS ↗</span>
      </div>
      <div class="product-meta">
        <div><h3>${product.name}</h3><p>${product.sub}</p></div>
        <span class="price">${money(product.price)}</span>
      </div>
    </article>`).join('') : '<p class="empty-results">No pieces match that search. Try another word or clear your search.</p>';
}

function showProduct(id) {
  selectedProduct = products.find(product => product.id === id);
  if (!selectedProduct) return;
  selectedSize = 'M';
  $('#modalContent').innerHTML = `
    <div class="modal-layout">
      <div class="modal-visual">${hoodie(selectedProduct)}</div>
      <div class="modal-info">
        <div class="section-kicker">TIMACI / THE COLLECTION</div>
        <h3>${selectedProduct.name}</h3>
        <strong>${money(selectedProduct.price)}</strong>
        <p>${selectedProduct.desc}</p>
        <details class="size-guide-note"><summary>SIZE & FIT INFORMATION</summary><p>Sizes are shown as a preview only. Verified garment measurements, fit guidance and fabric details are still being confirmed. We will publish the full size guide before orders open.</p></details>
        <div class="option-label">SELECT A PREVIEW SIZE</div>
        <div class="size-options">${['XS','S','M','L','XL','XXL'].map(size =>
          `<button class="size-option ${size === selectedSize ? 'selected' : ''}" data-size="${size}" type="button">${size}</button>`
        ).join('')}</div>
        <p class="product-spec-note">Final size availability and measurements are still being confirmed. Orders are not open yet.</p>
        <button class="button" id="addFromModal" type="button">ADD TO BAG — ${money(selectedProduct.price)} ↗</button>
      </div>
    </div>`;
  $('#productModal').classList.add('show');
  $('#overlay').classList.add('show');
  document.querySelectorAll('[data-size]').forEach(button => {
    button.onclick = () => {
      selectedSize = button.dataset.size;
      document.querySelectorAll('[data-size]').forEach(item => item.classList.toggle('selected', item === button));
    };
  });
  $('#addFromModal').onclick = () => {
    addToCart(selectedProduct.id, selectedSize);
    closeModal();
  };
  icons();
}

function addToCart(id, size) {
  const item = cart.find(entry => entry.id === id && entry.size === size);
  if (item) item.qty += 1;
  else cart.push({ id, size, qty: 1 });
  saveCart();
  renderCart();
  $('#toast').classList.add('show');
  window.setTimeout(() => $('#toast')?.classList.remove('show'), 1800);
}

function changeQty(id, size, delta) {
  const item = cart.find(entry => entry.id === id && entry.size === size);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(entry => entry !== item);
  saveCart();
  renderCart();
}

function renderCart() {
  const count = cart.reduce((total, item) => total + item.qty, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find(entry => entry.id === item.id);
    return total + (product ? product.price * item.qty : 0);
  }, 0);
  $('#bagCount').textContent = count;
  $('#drawerCount').textContent = '(' + count + ')';
  $('#subtotal').textContent = money(subtotal);
  $('#cartItems').innerHTML = cart.length ? cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return `<div class="cart-row">
      <div class="cart-thumb">${hoodie(product)}</div>
      <div><h4>${product.name}</h4><p>Preview size: ${item.size}</p>
        <div class="qty">
          <button type="button" data-dec="${product.id}" data-size="${item.size}" aria-label="Remove one">−</button>
          ${item.qty}
          <button type="button" data-inc="${product.id}" data-size="${item.size}" aria-label="Add one">+</button>
        </div>
      </div><strong>${money(product.price * item.qty)}</strong>
    </div>`;
  }).join('') : '<p class="empty-cart">Your bag is waiting for something meaningful.</p>';

  document.querySelectorAll('[data-inc]').forEach(button =>
    button.onclick = () => changeQty(Number(button.dataset.inc), button.dataset.size, 1));
  document.querySelectorAll('[data-dec]').forEach(button =>
    button.onclick = () => changeQty(Number(button.dataset.dec), button.dataset.size, -1));
}

function openCart() {
  $('#cartDrawer').classList.add('open');
  $('#overlay').classList.add('show');
}
function closeCart() {
  $('#cartDrawer').classList.remove('open');
  if (!$('#productModal').classList.contains('show')) $('#overlay').classList.remove('show');
}
function closeModal() {
  $('#productModal').classList.remove('show');
  if (!$('#cartDrawer').classList.contains('open')) $('#overlay').classList.remove('show');
}
function icons() {
  if (window.lucide) window.lucide.createIcons();
}

$('#productGrid').addEventListener('click', event => {
  const card = event.target.closest('.product-card');
  if (card) showProduct(Number(card.dataset.id));
});
$('#productGrid').addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.product-card')) {
    event.preventDefault();
    showProduct(Number(event.target.dataset.id));
  }
});

document.querySelectorAll('.filter').forEach(button => {
  button.onclick = () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(filter => filter.classList.toggle('active', filter === button));
    renderProducts();
  };
});
$('#sort').onchange = renderProducts;
$('#bagOpen').onclick = openCart;
$('#continueShopping').onclick = closeCart;
const searchToggle = $('#searchToggle'), searchPanel = $('#headerSearch'), searchInput = $('#productSearch');
searchToggle.onclick = () => { const opening = searchPanel.hidden; searchPanel.hidden = !opening; searchToggle.setAttribute('aria-expanded', String(opening)); if (opening) searchInput.focus(); else { activeQuery=''; searchInput.value=''; renderProducts(); } };
$('#searchClose').onclick = () => { searchPanel.hidden=true; searchToggle.setAttribute('aria-expanded','false'); activeQuery=''; searchInput.value=''; renderProducts(); searchToggle.focus(); };
searchInput.addEventListener('input', () => { activeQuery=searchInput.value.trim(); renderProducts(); });
document.addEventListener('keydown', event => { if (event.key==='Escape' && !searchPanel.hidden) { searchPanel.hidden=true; searchToggle.setAttribute('aria-expanded','false'); } });
$('#bagClose').onclick = closeCart;
$('#overlay').onclick = () => { closeCart(); closeModal(); };
$('#modalClose').onclick = closeModal;

$('#menuToggle').onclick = () => {
  const isOpen = $('#mainNav').classList.toggle('open');
  $('#menuToggle').setAttribute('aria-expanded', String(isOpen));
  $('#menuToggle').setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  $('#menuToggle').innerHTML = isOpen ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
  icons();
};
document.querySelectorAll('#mainNav a').forEach(link => link.addEventListener('click', () => {
  $('#mainNav').classList.remove('open');
  $('#menuToggle').setAttribute('aria-expanded', 'false');
  $('#menuToggle').setAttribute('aria-label', 'Open menu');
  $('#menuToggle').innerHTML = '<i data-lucide="menu"></i>';
  icons();
}));

// Checkout is intentionally unavailable until secure payments and order handling are connected.
$('#checkout').disabled = true;
$('#checkout').setAttribute('aria-describedby', 'checkoutNotice');

renderProducts();
renderCart();
icons();
