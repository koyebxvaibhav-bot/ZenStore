/* store_full.js - hybrid payment (UPI + Zen) + cart + orders + admin features (local storage) */

const SELLER_UPI = "8235857980@omni";
const PRODUCTS = [
  {id:"alt1", title:"Alt Roblox Account", price:5, zen:5, stock:50, img:"https://via.placeholder.com/400x240/00ffff/041426?text=Alt+Account", download:"downloads/alt_accounts.txt"}
];
// initial Zen codes (preloaded)
let ZEN_CODES = {"ZEN3":3};

// local storage helpers
const save = (k,v)=> localStorage.setItem(k, JSON.stringify(v));
const load = (k,def)=> JSON.parse(localStorage.getItem(k) || JSON.stringify(def));

// initialize storage for products/orders/zen/balance
let cart = load('kalr_cart', []);
let orders = load('kalr_orders', []);
let products = load('kalr_products', PRODUCTS);
let zenCodes = load('kalr_zencodes', ZEN_CODES);
let user = load('kalr_user', {zen:0}); // user object stores zen balance locally

// render products
const productGrid = document.getElementById('productGrid');
function renderProducts(){
  productGrid.innerHTML = '';
  products.forEach(p=>{
    const el = document.createElement('div'); el.className='product';
    el.innerHTML = `<img src="${p.img}" alt="${p.title}"/><h3>${p.title}</h3><div class="small">${p.stock>0?('In stock: '+p.stock):'Out of stock'}</div><div class="price">₹${p.price} — ${p.zen} Zen</div><div style="margin-top:10px"><button class="btn addBtn" data-id="${p.id}" ${p.stock<=0?'disabled':''}>Add to cart</button></div>`;
    productGrid.appendChild(el);
  });
  attachAdd();
}

// cart logic
function attachAdd(){
  document.querySelectorAll('.addBtn').forEach(b=> b.addEventListener('click', ()=>{
    const id=b.dataset.id; const p = products.find(x=>x.id===id); if(!p || p.stock<=0) { alert('Out of stock'); return; }
    const it = cart.find(x=>x.id===id); if(it) it.qty++; else cart.push({id:p.id,title:p.title,price:p.price,zen:p.zen,qty:1});
    save('kalr_cart', cart); renderCartCount(); flashCart();
  }));
}

function renderCartCount(){ document.getElementById('cartCount').textContent = cart.reduce((s,i)=>s+i.qty,0); }
function flashCart(){ const el=document.getElementById('cartBtn'); el.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:300}); }

// modal controls
const cartBtn = document.getElementById('cartBtn'), cartModal = document.getElementById('cartModal'), closeCart = document.getElementById('closeCart'), clearCartBtn = document.getElementById('clearCartBtn'), checkoutBtn = document.getElementById('checkoutBtn');
cartBtn.addEventListener('click', ()=>{ cartModal.classList.add('open'); renderCart(); document.getElementById('cartContent').style.display='block'; document.getElementById('checkoutSection').style.display='none'; });
closeCart.addEventListener('click', ()=> cartModal.classList.remove('open'));
clearCartBtn.addEventListener('click', ()=> { if(confirm('Clear cart?')){ cart=[]; save('kalr_cart',cart); renderCart(); renderCartCount(); } });

function renderCart(){
  const cartItems = document.getElementById('cartItems'); cartItems.innerHTML=''; if(cart.length===0){ cartItems.innerHTML='<div class="small">Cart empty</div>'; document.getElementById('cartTotal').textContent='0'; document.getElementById('cartZenTotal').textContent='0'; return; }
  let total=0, totalZen=0;
  cart.forEach(item=>{ const p = products.find(x=>x.id===item.id); total += item.price*item.qty; totalZen += (p?p.zen:0)*item.qty; const row = document.createElement('div'); row.className='row'; row.style.alignItems='center'; row.style.marginBottom='8px'; row.innerHTML = `<div style="flex:1"><strong>${item.title}</strong><div class="small">₹${item.price} x ${item.qty}</div></div><div style="display:flex;gap:6px"><button class="btn minus" data-id="${item.id}">-</button><button class="btn plus" data-id="${item.id}">+</button><button class="btn" style="background:#b00;color:#fff" data-id="${item.id}">Remove</button></div>`; cartItems.appendChild(row); });
  document.getElementById('cartTotal').textContent = total.toFixed(0); document.getElementById('cartZenTotal').textContent = totalZen;
  attachCartButtons();
}

function attachCartButtons(){
  document.querySelectorAll('.minus').forEach(btn=> btn.onclick = ()=>{ const id=btn.dataset.id; const it=cart.find(x=>x.id===id); if(!it) return; it.qty = Math.max(1,it.qty-1); save('kalr_cart',cart); renderCart(); renderCartCount(); });
  document.querySelectorAll('.plus').forEach(btn=> btn.onclick = ()=>{ const id=btn.dataset.id; const it=cart.find(x=>x.id===id); it.qty++; save('kalr_cart',cart); renderCart(); renderCartCount(); });
  document.querySelectorAll('button[style*=\"background:#b00\"]').forEach(btn=> btn.onclick = ()=>{ const id=btn.dataset.id; cart = cart.filter(x=>x.id!==id); save('kalr_cart',cart); renderCart(); renderCartCount(); });
}

// checkout flow
checkoutBtn.addEventListener('click', ()=>{ document.getElementById('cartContent').style.display='none'; document.getElementById('checkoutSection').style.display='block'; updateZenUI(); });

document.getElementById('payChoice').addEventListener('change', ()=> updateZenUI());
function updateZenUI(){ const choice = document.getElementById('payChoice').value; document.getElementById('zenArea').style.display = (choice==='zen')?'block':'none'; const total = cart.reduce((s,i)=>s + i.price*i.qty,0); document.getElementById('paymentInstructions').innerHTML = (choice==='upi')?`<div class=\"small\">Pay total: <strong>₹${total}</strong><div style=\"margin-top:8px\">UPI ID: <strong>${SELLER_UPI}</strong><div class=\"small\">Copy UPI and pay exact amount, then enter TXN ID below.</div><button id='copyUpi' class='btn' style='margin-top:8px'>Copy UPI ID</button></div></div>`:`<div class=\"small\">Using Zen. Your balance: <strong id='balNow'>${user.zen||0}</strong> Zen. Total cost in Zen shown above.</div>`; const cu = document.getElementById('copyUpi'); if(cu){ cu.addEventListener('click', ()=>{ navigator.clipboard && navigator.clipboard.writeText(SELLER_UPI); alert('UPI copied'); }); } }

// redeeming zen codes
document.getElementById('redeemBtn').addEventListener('click', ()=>{
  const code = document.getElementById('redeemCode').value.trim();
  if(!code) return alert('Enter code');
  if(zenCodes[code]){
    user.zen = (user.zen||0) + zenCodes[code];
    // consume code (single-use)
    delete zenCodes[code];
    save('kalr_user', user); save('kalr_zencodes', zenCodes);
    alert('Redeemed successfully. New balance: '+user.zen+' Zen');
    document.getElementById('redeemCode').value='';
    updateZenUI();
  } else alert('Invalid or used code');
});

// place order
document.getElementById('checkoutForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  if(cart.length===0) return alert('Cart empty');
  const name = document.getElementById('buyerName').value.trim();
  const email = document.getElementById('buyerEmail').value.trim();
  const payChoice = document.getElementById('payChoice').value;
  const proof = document.getElementById('paymentProof').value.trim();
  const total = cart.reduce((s,i)=>s + i.price*i.qty,0);
  const totalZen = cart.reduce((s,i)=> s + (products.find(p=>p.id===i.id).zen * i.qty),0);
  // if paying with zen, check balance and deduct + reduce stock
  if(payChoice==='zen'){
    if((user.zen||0) < totalZen) return alert('Not enough Zen balance');
    user.zen -= totalZen;
    save('kalr_user', user);
    // reduce stock and mark as delivered (since balance used)
    cart.forEach(ci=> {
      const prod = products.find(p=>p.id===ci.id); prod.stock = Math.max(0, prod.stock - ci.qty);
    });
    save('kalr_products', products);
  }
  // create order object
  const order = {id:'ORD'+Date.now(), name, email, items:cart.slice(), total, totalZen, method: payChoice==='zen'?'Zen':'UPI', proof, status: payChoice==='zen'?'completed':'pending', created:new Date().toISOString()};
  orders.push(order); save('kalr_orders', orders); save('kalr_products', products);
  // clear cart
  cart = []; save('kalr_cart', cart); renderCartCount();
  alert('Order placed. Order ID: '+order.id + '\\nIf you paid with UPI, verify payment and deliver product manually.');
  cartModal.classList.remove('open');
});

// export orders CSV (used by admin)
document.getElementById('exportOrders').addEventListener('click', ()=>{
  const data = orders.length?orders:[]; if(data.length===0) return alert('No orders');
  let csv = 'order_id,name,email,total,totalZen,method,proof,status,created,items\\n';
  data.forEach(o=>{ const items = o.items.map(i=>i.title+' x'+i.qty).join(' | '); csv += `\"${o.id}\",\"${o.name}\",\"${o.email}\",\"${o.total}\",\"${o.totalZen}\",\"${o.method}\",\"${o.proof}\",\"${o.status}\",\"${o.created}\",\"${items}\"\\n`; });
  const blob = new Blob([csv], {type:'text/csv'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'kalr_orders.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

// init
renderProducts();
renderCartCount();
