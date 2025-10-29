// Sample Menu
const sampleMenu = [
  { id: 'm1', name: 'Margherita Pizza', desc: 'Classic cheese & tomato', price: 249 },
  { id: 'm2', name: 'Paneer Butter Masala', desc: 'Creamy tomato gravy', price: 199 },
  { id: 'm3', name: 'Veg Biryani', desc: 'Fragrant rice with veggies', price: 179 },
  { id: 'm4', name: 'Chicken Biryani', desc: 'Spiced chicken & rice', price: 249 },
  { id: 'm5', name: 'French Fries', desc: 'Crispy salted fries', price: 99 },
  { id: 'm6', name: 'Chocolate Shake', desc: 'Rich & creamy', price: 129 }
];

// Elements
const elements = {
  loginBtn: document.getElementById('loginBtn'),
  logoutBtn: document.getElementById('logoutBtn'),
  modal: document.getElementById('modal'),
  closeModal: document.getElementById('closeModal'),
  authForm: document.getElementById('authForm'),
  menuSection: document.getElementById('menu'),
  menuGrid: document.getElementById('menuGrid'),
  cartToggle: document.getElementById('cartToggle'),
  cartCount: document.getElementById('cartCount'),
  ordersSection: document.getElementById('orders'),
  orderList: document.getElementById('orderList'),
  totalAmount: document.getElementById('totalAmount'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  startOrder: document.getElementById('startOrder'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
};

const orderModal = document.getElementById('orderModal');
const orderForm = document.getElementById('orderForm');
const closeOrderModal = document.getElementById('closeOrderModal');

let cart = JSON.parse(localStorage.getItem('qb_cart') || '[]');
let user = JSON.parse(localStorage.getItem('qb_user') || 'null');

// --- AUTH UI ---
function updateAuthUI() {
  if(user){
    elements.loginBtn.classList.add('hidden');
    elements.logoutBtn.classList.remove('hidden');
    elements.menuSection.classList.remove('hidden');
  } else {
    elements.loginBtn.classList.remove('hidden');
    elements.logoutBtn.classList.add('hidden');
    elements.menuSection.classList.add('hidden');
    elements.ordersSection.classList.add('hidden');
  }
  elements.cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
}

// --- LOGIN MODAL ---
function openModal(){ elements.modal.classList.remove('hidden'); }
function closeModalFunc(){ elements.modal.classList.add('hidden'); elements.authForm.reset(); }

elements.loginBtn.addEventListener('click', openModal);
elements.closeModal.addEventListener('click', closeModalFunc);

elements.startOrder.addEventListener('click', () => {
  if(!user){ openModal(); return; }
  elements.menuSection.classList.remove('hidden');
  window.scrollTo({top: elements.menuSection.offsetTop, behavior:'smooth'});
});

elements.authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = elements.email.value.trim();
  const pw = elements.password.value.trim();
  user = { email, name: email.split('@')[0] };
  localStorage.setItem('qb_user', JSON.stringify(user));
  updateAuthUI();
  closeModalFunc();
});

elements.logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('qb_user');
  user = null;
  updateAuthUI();
});

// --- RENDER MENU ---
function renderMenu() {
  elements.menuGrid.innerHTML = '';
  for(const item of sampleMenu){
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${item.name}</h3>
      <p class="small">${item.desc}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
        <div class="price">₹${item.price.toFixed(2)}</div>
        <div><button class="btn add" data-id="${item.id}">Add</button></div>
      </div>
    `;
    elements.menuGrid.appendChild(card);
  }
  document.querySelectorAll('.btn.add').forEach(btn => btn.addEventListener('click', ()=> addToCart(btn.dataset.id)));
}

// --- CART LOGIC ---
function addToCart(id){
  if(!user){ openModal(); return; }
  const item = sampleMenu.find(i=>i.id===id);
  const idx = cart.findIndex(c=>c.id===id);
  if(idx>-1) cart[idx].qty += 1;
  else cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
  localStorage.setItem('qb_cart', JSON.stringify(cart));
  updateAuthUI();
  renderCart();
}

elements.cartToggle.addEventListener('click', () => {
  if(!user){ openModal(); return; }
  elements.ordersSection.classList.toggle('hidden');
  renderCart();
  window.scrollTo({top: elements.ordersSection.offsetTop, behavior:'smooth'});
});

function renderCart(){
  elements.orderList.innerHTML = '';
  let total = 0;
  if(cart.length===0){
    elements.orderList.innerHTML = '<div class="small">Cart empty. Add items from the menu.</div>';
  } else {
    for(const c of cart){
      total += c.price * c.qty;
      const row = document.createElement('div');
      row.className = 'order-row';
      row.innerHTML = `
        <div>
          <div style="font-weight:700">${c.name}</div>
          <div class="small">₹${c.price.toFixed(2)} × ${c.qty}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          <button class="btn dec" data-id="${c.id}">-</button>
          <button class="btn inc" data-id="${c.id}">+</button>
          <button class="btn rem" data-id="${c.id}">Remove</button>
        </div>
      `;
      elements.orderList.appendChild(row);
    }
  }
  elements.totalAmount.textContent = '₹' + total.toFixed(2);
  elements.cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);

  document.querySelectorAll('.btn.inc').forEach(b=>b.addEventListener('click', ()=> changeQty(b.dataset.id, 1)));
  document.querySelectorAll('.btn.dec').forEach(b=>b.addEventListener('click', ()=> changeQty(b.dataset.id, -1)));
  document.querySelectorAll('.btn.rem').forEach(b=>b.addEventListener('click', ()=> removeFromCart(b.dataset.id)));
}

function changeQty(id, delta){
  const idx = cart.findIndex(c=>c.id===id);
  if(idx>-1){
    cart[idx].qty += delta;
    if(cart[idx].qty <= 0) cart.splice(idx,1);
    localStorage.setItem('qb_cart', JSON.stringify(cart));
    renderCart();
    updateAuthUI();
  }
}

function removeFromCart(id){
  cart = cart.filter(c=>c.id!==id);
  localStorage.setItem('qb_cart', JSON.stringify(cart));
  renderCart();
  updateAuthUI();
}

// --- ORDER MODAL ---
function openOrderModal(){ orderModal.classList.remove('hidden'); }
function closeOrderFormModal(){ orderModal.classList.add('hidden'); orderForm.reset(); }

elements.checkoutBtn.addEventListener('click', () => {
  if(cart.length===0){ alert('Your cart is empty.'); return; }
  if(!user){ openModal(); return; }
  openOrderModal();
});

closeOrderModal.addEventListener('click', closeOrderFormModal);

// --- PLACE ORDER ---
orderForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const orderData = {
    user: user.email,
    name: document.getElementById('orderName').value,
    phone: document.getElementById('orderPhone').value,
    address: document.getElementById('orderAddress').value,
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0),
    date: new Date()
  };

  try{
    const res = await fetch('http://localhost:5000/orders', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify(orderData)
    });
    const result = await res.json();
    if(result.success){
      alert('Order placed successfully! Thank you, ' + user.name);
      cart = [];
      localStorage.removeItem('qb_cart');
      renderCart();
      updateAuthUI();
      closeOrderFormModal();
      fetchOrders(); // show past orders
    } else {
      alert('Failed to place order: ' + result.error);
    }
  } catch(err){
    console.error(err);
    alert('Server error. Try again later.');
  }
});

// --- FETCH PAST ORDERS ---
async function fetchOrders(){
  try{
    const res = await fetch('http://localhost:5000/orders');
    const data = await res.json();
    elements.orderList.innerHTML = '';
    let total = 0;
    if(data.success && data.orders.length>0){
      for(const o of data.orders){
        total += o.total;
        const row = document.createElement('div');
        row.className = 'order-row';
        row.innerHTML = `
          <div>
            <div style="font-weight:700">${o.name} (${o.user})</div>
            <div class="small">Total: ₹${o.total.toFixed(2)}</div>
            <div class="small">Address: ${o.address}</div>
            <div class="small">Items: ${o.items.map(i=>i.name+' x'+i.qty).join(', ')}</div>
          </div>
        `;
        elements.orderList.appendChild(row);
      }
    } else {
      elements.orderList.innerHTML = '<div class="small">No past orders.</div>';
    }
    elements.totalAmount.textContent = '₹' + total.toFixed(2);
  } catch(err){
    console.error(err);
    elements.orderList.innerHTML = '<div class="small">Failed to fetch orders.</div>';
  }
}

// --- INIT ---
renderMenu();
renderCart();
updateAuthUI();
fetchOrders();
