// ═══════════════════════════════════════════════════════════════════
//  FIREBASE CONFIG HERE
//  Firebase Console → Project Settings → Your Apps → firebaseConfig
// ═══════════════════════════════════════════════════════════════════
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyCQZo1jQBM9em7hlNUA_cB-LnOwWj_tz3A",
  authDomain:        "chadee-pos.firebaseapp.com",
  databaseURL:       "https://chadee-pos-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "chadee-pos",
  storageBucket:     "chadee-pos.firebasestorage.app",
  messagingSenderId: "683342513317",
  appId:             "1:683342513317:web:f27d26c1a11b8d9c2f394c"
};
// ═══════════════════════════════════════════════════════════════════

// ─── FIREBASE SDK (Realtime Database) ────────────────────────────
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  get,
  getDatabase,
  onValue, push,
  ref,
  runTransaction,
  set,
  update
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseApp = initializeApp(FIREBASE_CONFIG);
const db          = getDatabase(firebaseApp);

// ─── DATABASE REFS ────────────────────────────────────────────────
// /stock          → { "1": 50, "2": 48, … }
// /counters       → { orderCounter: 1 }
// /sales          → { "Mon May 1 …": { revenue, orders, items:{} } }
// /orders         → { "-abc123": { …order… }, … }
const stockRef    = ref(db, 'stock');
const countersRef = ref(db, 'counters');
const salesRef    = ref(db, 'sales');
const ordersRef   = ref(db, 'orders');

// ─── MENU DATA ────────────────────────────────────────────────────
const MENU = [
  { id:1,  name:'Espresso',         cat:'Coffee', price:45,  img:'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&q=80', desc:'Double shot, rich crema',          stock:50, maxStock:50 },
  { id:2,  name:'Americano',        cat:'Coffee', price:55,  img:'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80', desc:'Espresso + hot water',              stock:48, maxStock:50 },
  { id:3,  name:'Latte',            cat:'Coffee', price:75,  img:'https://images.unsplash.com/photo-1561047029-3000c68339ca?w=400&q=80', desc:'Espresso + steamed milk',           stock:45, maxStock:50 },
  { id:4,  name:'Cappuccino',       cat:'Coffee', price:75,  img:'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&q=80', desc:'Equal parts espresso, milk, foam',  stock:44, maxStock:50 },
  { id:5,  name:'Flat White',       cat:'Coffee', price:80,  img:'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=400&q=80', desc:'Velvety microfoam espresso',        stock:40, maxStock:50 },
  { id:6,  name:'Mocha',            cat:'Coffee', price:85,  img:'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=400&q=80', desc:'Espresso + chocolate + milk',       stock:35, maxStock:50 },
  { id:7,  name:'Cold Brew',        cat:'Coffee', price:90,  img:'https://images.unsplash.com/photo-1562777717-dc6984f65a63?w=400&q=80', desc:'12-hour slow brew',                 stock:20, maxStock:30 },
  { id:8,  name:'Iced Latte',       cat:'Coffee', price:85,  img:'https://images.unsplash.com/photo-1600718374662-0483d2b9da44?w=400&q=80', desc:'Chilled espresso + milk',           stock:25, maxStock:40 },
  { id:9,  name:'Matcha Latte',     cat:'Tea',    price:75,  img:'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&q=80', desc:'Ceremonial matcha + oat milk',      stock:30, maxStock:40 },
  { id:10, name:'Thai Tea',         cat:'Tea',    price:65,  img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', desc:'Spiced black tea + condensed milk', stock:28, maxStock:40 },
  { id:11, name:'Chamomile',        cat:'Tea',    price:55,  img:'https://images.unsplash.com/photo-1597481499750-3e6b22637536?w=400&q=80', desc:'Calming floral blend',              stock:15, maxStock:30 },
  { id:12, name:'Croissant',        cat:'Food',   price:55,  img:'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&q=80', desc:'Buttery, flaky, freshly baked',    stock:12, maxStock:20 },
  { id:13, name:'Banana Bread',     cat:'Food',   price:65,  img:'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80', desc:'Moist with walnut crunch',          stock:8,  maxStock:15 },
  { id:14, name:'Avocado Toast',    cat:'Food',   price:95,  img:'https://images.unsplash.com/photo-1588137378633-dea1336ce1e2?w=400&q=80', desc:'Sourdough + avocado + egg',         stock:10, maxStock:15 },
  { id:15, name:'Cheesecake Slice', cat:'Food',   price:85,  img:'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&q=80', desc:'New York style, berry coulis',      stock:6,  maxStock:12 },
  { id:16, name:'Granola Bowl',     cat:'Food',   price:90,  img:'https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?w=400&q=80', desc:'Oats + fruit + honey yoghurt',      stock:0,  maxStock:10 },
  { id:17, name:'Still Water',      cat:'Drinks', price:20,  img:'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80', desc:'500ml bottle',                      stock:50, maxStock:60 },
  { id:18, name:'Sparkling Water',  cat:'Drinks', price:25,  img:'https://images.unsplash.com/photo-1606168094336-48f8b0b1a4fe?w=400&q=80', desc:'500ml bottle',                      stock:40, maxStock:60 },
  { id:19, name:'Fresh OJ',         cat:'Drinks', price:70,  img:'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80', desc:'Freshly squeezed orange',           stock:15, maxStock:20 },
  { id:20, name:'Berry Smoothie',   cat:'Drinks', price:95,  img:'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400&q=80', desc:'Mixed berry + banana',              stock:3,  maxStock:15 },
];

// ─── APP STATE ────────────────────────────────────────────────────
let cart            = [];
let orderCounter    = 1;
let completedOrders = [];
let salesData       = {};
let selectedPayment = 'cash';
let editingStockId  = null;
let activeCategory  = 'All';

const VAT_RATE   = 0.07;
const BAHT       = n => '฿' + Number(n).toFixed(2);
const CATEGORIES = ['All', ...new Set(MENU.map(i => i.cat))];

// ─── INIT ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  updateClock();
  setInterval(updateClock, 1000);
  buildCategoryTabs();
  showLoadingOverlay(true);
  await bootstrapDatabase();
  setupRealtimeListeners();
  showLoadingOverlay(false);
  renderMenu();
  updateOrderNum();
});

// ─── BOOTSTRAP ────────────────────────────────────────────────────
// On first ever launch, write default stock into Firebase.
// On all subsequent launches, load existing data from Firebase.
async function bootstrapDatabase() {
  try {
    // Stock
    const stockSnap = await get(stockRef);
    if (!stockSnap.exists()) {
      const initial = {};
      MENU.forEach(item => { initial[item.id] = item.stock; });
      await set(stockRef, initial);
    } else {
      applyStockSnapshot(stockSnap.val());
    }

    // Order counter
    const counterSnap = await get(countersRef);
    if (!counterSnap.exists()) {
      await set(countersRef, { orderCounter: 1 });
    } else {
      orderCounter = counterSnap.val().orderCounter || 1;
    }

    // Sales
    const salesSnap = await get(salesRef);
    if (salesSnap.exists()) {
      salesData = salesSnap.val() || {};
    }

  } catch (err) {
    console.error('Firebase bootstrap error:', err);
    showToast('Cannot connect to database. Check your config.', 'error');
  }
}

function applyStockSnapshot(data) {
  MENU.forEach(item => {
    if (data[item.id] !== undefined) item.stock = data[item.id];
  });
}

// ─── REAL-TIME LISTENERS ──────────────────────────────────────────
// Each listener fires instantly on every device when data changes.
function setupRealtimeListeners() {

  // 1. Stock — when any device edits stock or completes an order,
  //    menu availability updates everywhere immediately
  onValue(stockRef, snap => {
    if (!snap.exists()) return;
    applyStockSnapshot(snap.val());
    renderMenu();
    renderInventory();
  });

  // 2. Orders — new orders and status changes appear on all devices
  onValue(ordersRef, snap => {
    completedOrders = [];
    if (snap.exists()) {
      snap.forEach(child => {
        completedOrders.push({ _key: child.key, ...child.val() });
      });
      // Most recent first
      completedOrders.sort((a, b) => new Date(b.fullTime) - new Date(a.fullTime));
    }
    renderOrdersView();
    renderDashboard();
    updateSidebarStats();
  });

  // 3. Sales — dashboard numbers stay in sync
  onValue(salesRef, snap => {
    salesData = snap.exists() ? snap.val() : {};
    renderDashboard();
    updateSidebarStats();
  });

  // 4. Order counter — all devices use the same next order number
  onValue(countersRef, snap => {
    if (!snap.exists()) return;
    orderCounter = snap.val().orderCounter || 1;
    updateOrderNum();
  });
}

// ─── LOADING OVERLAY ─────────────────────────────────────────────
function showLoadingOverlay(show) {
  let el = document.getElementById('loadingOverlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'loadingOverlay';
    el.style.cssText = `
      position:fixed; inset:0; background:rgba(253,246,236,0.95);
      display:flex; flex-direction:column; align-items:center;
      justify-content:center; z-index:9999; gap:16px;
      font-family:'DM Sans',sans-serif;
    `;
    el.innerHTML = `
      <div style="width:44px;height:44px;border:3px solid #f5e8d0;
        border-top-color:#c47a2e;border-radius:50%;
        animation:spin 0.8s linear infinite;"></div>
      <div style="font-size:15px;color:#6b4f2e;">Connecting to database…</div>
      <style>@keyframes spin{to{transform:rotate(360deg)}}</style>`;
    document.body.appendChild(el);
  }
  el.style.display = show ? 'flex' : 'none';
}

// ─── CLOCK ────────────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('date-display').textContent =
    now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ─── SECTION SWITCHING ────────────────────────────────────────────
function switchSection(name, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('active');
  btn.classList.add('active');
  if (name === 'orders')    renderOrdersView();
  if (name === 'inventory') renderInventory();
  if (name === 'dashboard') renderDashboard();
}

// ─── MENU ─────────────────────────────────────────────────────────
function buildCategoryTabs() {
  document.getElementById('categoryTabs').innerHTML = CATEGORIES.map(cat =>
    `<div class="cat-tab ${cat === 'All' ? 'active' : ''}"
      onclick="setCategory('${cat}',this)">${cat}</div>`
  ).join('');
}

function setCategory(cat, el) {
  activeCategory = cat;
  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderMenu();
}

function filterMenu() { renderMenu(); }

function renderMenu() {
  const q        = document.getElementById('searchInput').value.toLowerCase();
  const filtered = MENU.filter(item =>
    (activeCategory === 'All' || item.cat === activeCategory) &&
    (item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q))
  );
  const grid      = document.getElementById('menuGrid');
  const showPhoto = activeCategory !== 'All';

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;
      padding:40px;color:var(--text-muted);font-size:14px;">No items found</div>`;
    return;
  }
  grid.innerHTML = filtered.map(item => {
    const oos = item.stock === 0;
    const low = item.stock > 0 && item.stock <= 5;
    return `
      <div class="menu-card ${oos ? 'out-of-stock' : ''}"
        onclick="${oos ? '' : `addToCart(${item.id})`}">
        ${showPhoto
          ? `<img class="card-img" src="${item.img}" alt="${item.name}"
               loading="lazy" onerror="this.style.background='var(--cream-dark)';this.removeAttribute('src')">`
          : ''}
        ${oos ? '<span class="stock-badge out">Out of Stock</span>' : ''}
        ${low ? `<span class="stock-badge low">${item.stock} left</span>` : ''}
        <div class="card-body" style="padding:${showPhoto ? '10px 12px 42px' : '16px 14px 42px'};">
          <div class="item-name">${item.name}</div>
          <div class="item-desc">${item.desc}</div>
          <div class="item-price">${BAHT(item.price)}</div>
        </div>
        ${!oos ? `<button class="add-btn"
          onclick="event.stopPropagation();addToCart(${item.id})">+</button>` : ''}
      </div>`;
  }).join('');
}

// ─── CART ─────────────────────────────────────────────────────────
function addToCart(id) {
  const item = MENU.find(i => i.id === id);
  if (!item || item.stock === 0) return;
  const existing = cart.find(c => c.id === id);
  if (existing) {
    if (existing.qty >= item.stock) {
      showToast(`Only ${item.stock} ${item.name} in stock`, 'error'); return;
    }
    existing.qty++;
  } else {
    cart.push({ id, qty: 1 });
  }
  renderCart();
  showToast(`${item.name} added`);
}

function changeQty(id, delta) {
  const idx = cart.findIndex(c => c.id === id);
  if (idx < 0) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  renderCart();
}

function clearOrder() {
  if (!cart.length) return;
  cart = [];
  document.getElementById('orderNote').value = '';
  renderCart();
  showToast('Order cleared');
}

function renderCart() {
  const el = document.getElementById('orderItems');
  if (!cart.length) {
    el.innerHTML = `<div class="order-empty">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
      <p>Tap items to add them to the order</p></div>`;
    document.getElementById('checkoutBtn').disabled = true;
    updateTotals(0, 0, 0);
    return;
  }
  let subtotal = 0;
  el.innerHTML = cart.map(c => {
    const item     = MENU.find(i => i.id === c.id);
    const lineTotal = item.price * c.qty;
    subtotal += lineTotal;
    return `<div class="order-item">
      <img src="${item.img}" alt="${item.name}"
        style="width:40px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;"
        onerror="this.style.background='var(--cream-dark)'">
      <div class="item-info">
        <div class="name">${item.name}</div>
        <div class="price">${BAHT(item.price)} × ${c.qty} = ${BAHT(lineTotal)}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="changeQty(${c.id},-1)">−</button>
        <span class="qty-display">${c.qty}</span>
        <button class="qty-btn" onclick="changeQty(${c.id},1)">+</button>
      </div>
    </div>`;
  }).join('');
  const vat   = subtotal * VAT_RATE;
  const total = subtotal + vat;
  updateTotals(subtotal, vat, total);
  document.getElementById('checkoutBtn').disabled = false;
}

function updateTotals(sub, vat, total) {
  document.getElementById('subtotalDisplay').textContent = BAHT(sub);
  document.getElementById('vatDisplay').textContent      = BAHT(vat);
  document.getElementById('totalDisplay').textContent    = BAHT(total);
}

function getTotal() {
  const sub = cart.reduce((s, c) => {
    const item = MENU.find(i => i.id === c.id);
    return s + item.price * c.qty;
  }, 0);
  const vat = sub * VAT_RATE;
  return { sub, vat, total: sub + vat };
}

// ─── PAYMENT MODAL ────────────────────────────────────────────────
function openPaymentModal() {
  if (!cart.length) return;
  const { vat, total } = getTotal();
  document.getElementById('paymentSubtitle').textContent =
    `Table: ${document.getElementById('tableSelect').value}`;

  let summaryHtml = cart.map(c => {
    const item = MENU.find(i => i.id === c.id);
    return `<div class="modal-order-row">
      <span>${item.name} ×${c.qty}</span>
      <span>${BAHT(item.price * c.qty)}</span></div>`;
  }).join('');
  summaryHtml += `<div class="modal-order-row"><span>VAT 7%</span><span>${BAHT(vat)}</span></div>`;
  summaryHtml += `<div class="modal-order-row total"><span>Total</span><span>${BAHT(total)}</span></div>`;
  document.getElementById('modalOrderSummary').innerHTML = summaryHtml;

  const presets = [100, 200, 500, 1000].filter(p => p >= Math.ceil(total));
  document.getElementById('cashPresets').innerHTML = presets.map(p =>
    `<button class="preset-btn" onclick="setCash(${p})">฿${p}</button>`
  ).join('');
  document.getElementById('cashInput').value           = '';
  document.getElementById('changeDisplay').textContent = '฿0.00';
  document.getElementById('changeDisplay').className   = 'change-amount';

  selectedPayment = 'cash';
  document.getElementById('cashSection').classList.remove('hidden');
  document.getElementById('qrSection').classList.add('hidden');
  document.getElementById('pay-cash').classList.add('selected');
  document.getElementById('pay-qr').classList.remove('selected');
  document.getElementById('paymentStep1').classList.remove('hidden');
  document.getElementById('paymentStep2').classList.add('hidden');
  document.getElementById('confirmPayBtn').disabled = false;
  document.getElementById('paymentModal').classList.remove('hidden');
}

function selectPayment(type) {
  selectedPayment = type;
  document.getElementById('pay-cash').classList.toggle('selected', type === 'cash');
  document.getElementById('pay-qr').classList.toggle('selected', type === 'qr');
  document.getElementById('cashSection').classList.toggle('hidden', type !== 'cash');
  document.getElementById('qrSection').classList.toggle('hidden', type !== 'qr');
  if (type === 'qr') {
    const { total } = getTotal();
    document.getElementById('qrAmount').textContent = BAHT(total);
    document.getElementById('qrcode').innerHTML = '';
    new QRCode(document.getElementById('qrcode'), {
      text: `PAY:CHADEE:${total.toFixed(2)}:ORDER${orderCounter}`,
      width: 180, height: 180,
      colorDark: '#1a0f00', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  }
}

function setCash(amount) {
  document.getElementById('cashInput').value = amount;
  calcChange();
}

function calcChange() {
  const { total } = getTotal();
  const cash   = parseFloat(document.getElementById('cashInput').value) || 0;
  const change = cash - total;
  const el     = document.getElementById('changeDisplay');
  el.textContent = change >= 0 ? BAHT(change) : `−${BAHT(Math.abs(change))}`;
  el.className   = 'change-amount' + (change < 0 ? ' negative' : '');
  document.getElementById('confirmPayBtn').disabled = (change < 0);
}

// ─── CONFIRM PAYMENT (writes to Firebase) ────────────────────────
async function confirmPayment() {
  document.getElementById('confirmPayBtn').disabled = true;

  const { sub, vat, total } = getTotal();
  const table = document.getElementById('tableSelect').value;
  const note  = document.getElementById('orderNote').value;
  const now   = new Date();

  // Atomically claim the next order number so two devices never collide
  let thisOrderNum;
  try {
    await runTransaction(countersRef, current => {
      if (current === null) return { orderCounter: 2 };
      thisOrderNum = current.orderCounter;
      return { orderCounter: current.orderCounter + 1 };
    });
  } catch (err) {
    console.error('Counter error:', err);
    showToast('Could not place order. Try again.', 'error');
    document.getElementById('confirmPayBtn').disabled = false;
    return;
  }

  const orderNum = `#${String(thisOrderNum).padStart(3, '0')}`;
  const order = {
    id:       thisOrderNum,
    num:      orderNum,
    table,
    note,
    items: cart.map(c => {
      const item = MENU.find(i => i.id === c.id);
      return { id: item.id, name: item.name, img: item.img,
               price: item.price, qty: c.qty, lineTotal: item.price * c.qty };
    }),
    sub, vat, total,
    payment:  selectedPayment,
    time:     now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    fullTime: now.toISOString(),
    status:   'preparing'
  };

  try {
    // 1. Save order
    await push(ordersRef, order);

    // 2. Decrement stock
    const stockUpdates = {};
    cart.forEach(c => {
      const item = MENU.find(i => i.id === c.id);
      stockUpdates[item.id] = Math.max(0, item.stock - c.qty);
    });
    await update(stockRef, stockUpdates);

    // 3. Update sales — use safe key (replace spaces/dots in date string)
    const todayKey = now.toDateString().replace(/\s/g, '_');
    const prevDay  = salesData[todayKey] || { revenue: 0, orders: 0, items: {} };
    const newItems = { ...(prevDay.items || {}) };
    cart.forEach(c => {
      const item = MENU.find(i => i.id === c.id);
      newItems[item.id] = (newItems[item.id] || 0) + c.qty;
    });
    await update(ref(db, `sales/${todayKey}`), {
      revenue: (prevDay.revenue || 0) + total,
      orders:  (prevDay.orders  || 0) + 1,
      items:   newItems
    });

  } catch (err) {
    console.error('Firebase write error:', err);
    showToast('Order placed but sync failed. Check connection.', 'error');
  }

  // Show receipt immediately — don't wait for listener
  const cashAmt     = parseFloat(document.getElementById('cashInput').value) || 0;
  const receiptItems = order.items.map(i =>
    `<div class="ticket-item-row">
      <span>${i.name} ×${i.qty}</span><span>${BAHT(i.lineTotal)}</span>
    </div>`
  ).join('');
  document.getElementById('receiptCard').innerHTML = `
    <div class="ticket-header">
      <div class="shop-name">Cha Dee</div>
      <div class="order-badge">${orderNum}</div>
    </div>
    <div class="ticket-items">${receiptItems}</div>
    <div class="ticket-total-row"><span>Total Paid</span><span>${BAHT(total)}</span></div>
    <div class="ticket-meta">
      ${table === 'takeaway' ? 'Takeaway' : 'Table ' + table} ·
      ${order.time} · ${selectedPayment === 'cash' ? 'Cash' : 'QR Code'}
      ${note ? '<br>Note: ' + note : ''}
    </div>`;

  document.getElementById('successMsg').textContent = selectedPayment === 'cash'
    ? `฿${cashAmt.toFixed(2)} received · Change: ${BAHT(cashAmt - total)}`
    : 'QR payment received';

  document.getElementById('paymentStep1').classList.add('hidden');
  document.getElementById('paymentStep2').classList.remove('hidden');
}

function startNewOrder() {
  cart = [];
  document.getElementById('orderNote').value = '';
  renderCart();
  closeModal('paymentModal');
  showToast('Ready for next order!', 'success');
}

function updateOrderNum() {
  document.getElementById('orderNumDisplay').textContent =
    `Order #${String(orderCounter).padStart(3, '0')}`;
}

// ─── ORDERS VIEW ──────────────────────────────────────────────────
function renderOrdersView() {
  const grid   = document.getElementById('ordersGrid');
  const today  = new Date().toDateString();
  const todays = completedOrders.filter(o =>
    o.fullTime && new Date(o.fullTime).toDateString() === today
  );
  if (!todays.length) {
    grid.innerHTML = `<div style="color:var(--text-muted);font-size:14px;
      padding:20px 0;">No orders today yet.</div>`;
    return;
  }
  grid.innerHTML = todays.map(o => `
    <div class="order-card ${o.status}">
      <div class="order-card-header">
        <div class="order-card-id">
          ${o.num} · ${o.table === 'takeaway' ? 'Takeaway' : 'Table ' + o.table}
        </div>
        <span class="status-badge ${o.status}">${o.status}</span>
      </div>
      <div class="order-card-items">
        ${o.items.map(i => `${i.name} ×${i.qty}`).join('<br>')}
      </div>
      ${o.note
        ? `<div style="font-size:11px;color:var(--text-muted);
            margin-bottom:6px;font-style:italic;">Note: ${o.note}</div>`
        : ''}
      <div class="order-card-footer">
        <span class="order-card-total">${BAHT(o.total)}</span>
        <span class="order-card-time">⏱ ${o.time}</span>
      </div>
      ${o.status !== 'served'
        ? `<button class="status-btn" onclick="advanceStatus('${o._key}','${o.status}','${o.num}')">
            ${o.status === 'preparing' ? '✓ Mark Ready' : '✓ Mark Served'}
           </button>`
        : ''}
    </div>`).join('');
}

// Status update → Firebase → all devices see it instantly
async function advanceStatus(key, currentStatus, orderNum) {
  const nextStatus = currentStatus === 'preparing' ? 'ready' : 'served';
  try {
    await update(ref(db, `orders/${key}`), { status: nextStatus });
    showToast(`Order ${orderNum} marked as ${nextStatus}`, 'success');
  } catch (err) {
    console.error('Status update failed:', err);
    showToast('Could not update status. Check connection.', 'error');
  }
}

// ─── INVENTORY ────────────────────────────────────────────────────
function renderInventory() {
  document.getElementById('inventoryBody').innerHTML = MENU.map(item => {
    const pct = Math.round((item.stock / item.maxStock) * 100);
    const lvl = pct > 40 ? 'high' : pct > 15 ? 'mid' : 'low';
    return `<tr>
      <td>${item.name}</td>
      <td>${item.cat}</td>
      <td>${BAHT(item.price)}</td>
      <td style="font-weight:600;color:${
        item.stock === 0 ? 'var(--red)' :
        item.stock <= 5  ? '#856404'    : 'var(--espresso)'}">${item.stock}</td>
      <td>
        <div class="stock-bar-wrap">
          <div class="stock-bar-bg">
            <div class="stock-bar-fill ${lvl}" style="width:${pct}%"></div>
          </div>
          <span style="font-size:11px;color:var(--text-muted);min-width:28px">${pct}%</span>
        </div>
      </td>
      <td><button class="edit-stock-btn" onclick="openStockEdit(${item.id})">Edit</button></td>
    </tr>`;
  }).join('');
}

function openStockEdit(id) {
  editingStockId = id;
  const item = MENU.find(i => i.id === id);
  document.getElementById('stockModalSubtitle').textContent =
    `${item.name} — Current: ${item.stock}`;
  document.getElementById('stockInputField').value = item.stock;
  document.getElementById('stockModal').classList.remove('hidden');
}

// Stock save → Firebase → all devices see updated stock instantly
async function saveStock() {
  const item   = MENU.find(i => i.id === editingStockId);
  const newQty = parseInt(document.getElementById('stockInputField').value);
  if (isNaN(newQty) || newQty < 0) { showToast('Invalid quantity', 'error'); return; }
  try {
    await update(stockRef, { [item.id]: newQty });
    closeModal('stockModal');
    showToast(`${item.name} stock updated to ${newQty}`, 'success');
    // UI updates automatically via the onValue listener
  } catch (err) {
    console.error('Stock save failed:', err);
    showToast('Could not save stock. Check connection.', 'error');
  }
}

// ─── DASHBOARD ────────────────────────────────────────────────────
function renderDashboard() {
  const todayKey    = new Date().toDateString().replace(/\s/g, '_');
  const d           = salesData[todayKey] || { revenue: 0, orders: 0, items: {} };
  const totalRevAll = Object.values(salesData).reduce((s, day) => s + (day.revenue || 0), 0);
  const totalOrdAll = Object.values(salesData).reduce((s, day) => s + (day.orders  || 0), 0);
  const outOfStock  = MENU.filter(i => i.stock === 0).length;
  const lowStock    = MENU.filter(i => i.stock > 0 && i.stock <= 5).length;

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><span class="stat-icon">💰</span>
      <div class="stat-num">${BAHT(d.revenue || 0)}</div>
      <div class="stat-lbl">Today's Revenue</div></div>
    <div class="stat-card"><span class="stat-icon">🧾</span>
      <div class="stat-num">${d.orders || 0}</div>
      <div class="stat-lbl">Today's Orders</div></div>
    <div class="stat-card"><span class="stat-icon">📈</span>
      <div class="stat-num">${BAHT(totalRevAll)}</div>
      <div class="stat-lbl">All-time Revenue</div></div>
    <div class="stat-card"><span class="stat-icon">⚠️</span>
      <div class="stat-num" style="color:${outOfStock ? 'var(--red)' : 'var(--espresso)'}">
        ${outOfStock}</div>
      <div class="stat-lbl">Out of Stock</div></div>
    <div class="stat-card"><span class="stat-icon">📦</span>
      <div class="stat-num" style="color:${lowStock ? '#856404' : 'var(--espresso)'}">
        ${lowStock}</div>
      <div class="stat-lbl">Low Stock</div></div>
    <div class="stat-card"><span class="stat-icon">🍽</span>
      <div class="stat-num">${totalOrdAll}</div>
      <div class="stat-lbl">Total Orders</div></div>`;

  // Top sellers
  const itemSales = {};
  Object.values(salesData).forEach(day => {
    Object.entries(day.items || {}).forEach(([id, qty]) => {
      itemSales[id] = (itemSales[id] || 0) + qty;
    });
  });
  const sorted = Object.entries(itemSales).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topEl  = document.getElementById('topItemsList');
  if (!sorted.length) {
    topEl.innerHTML = '<div style="color:var(--text-muted);font-size:14px;">No sales data yet.</div>';
  } else {
    topEl.innerHTML = sorted.map(([id, qty], i) => {
      const item = MENU.find(m => m.id === parseInt(id));
      if (!item) return '';
      return `<div class="top-item-row">
        <span class="rank">#${i + 1}</span>
        <img src="${item.img}" alt="${item.name}"
          style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;"
          onerror="this.style.background='var(--cream-dark)'">
        <div class="top-info">
          <div class="top-name">${item.name}</div>
          <div class="top-sold">${qty} sold</div>
        </div>
        <span class="top-rev">${BAHT(item.price * qty)}</span>
      </div>`;
    }).join('');
  }
}

// ─── SIDEBAR STATS ────────────────────────────────────────────────
function updateSidebarStats() {
  const todayKey = new Date().toDateString().replace(/\s/g, '_');
  const d        = salesData[todayKey] || { revenue: 0, orders: 0 };
  document.getElementById('sidebar-revenue').textContent = BAHT(d.revenue || 0);
  document.getElementById('sidebar-orders').textContent  = d.orders || 0;
}

// ─── MODALS ───────────────────────────────────────────────────────
function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.add('hidden');
  });
});

// ─── TOASTS ───────────────────────────────────────────────────────
function showToast(msg, type = '') {
  const container = document.getElementById('toastContainer');
  const toast     = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

// ─── KEYBOARD ─────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape')
    document.querySelectorAll('.modal-overlay:not(.hidden)')
      .forEach(m => m.classList.add('hidden'));
});