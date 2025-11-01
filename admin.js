// admin.js - simple placeholder admin auth by phone (placeholder) and admin utilities
const PLACEHOLDER_ADMIN = "9999999999"; // placeholder phone - change locally if needed

const adminLogin = document.getElementById('adminLogin');
const adminPhone = document.getElementById('adminPhone');
const adminArea = document.getElementById('adminArea');
const downloadOrders = document.getElementById('downloadOrders');
const clearOrders = document.getElementById('clearOrders');
const codesList = document.getElementById('codesList');
const addCodeBtn = document.getElementById('addCode');
const newCodeInput = document.getElementById('newCode');
const newValInput = document.getElementById('newVal');
const stockCountEl = document.getElementById('stockCount');
const stockAdjust = document.getElementById('stockAdjust');
const setStockBtn = document.getElementById('setStock');

adminLogin.addEventListener('click', ()=>{
  const val = adminPhone.value.trim();
  if(val === PLACEHOLDER_ADMIN){ unlockAdmin(); } else { alert('Wrong placeholder number. Use placeholder or change code.'); }
});

function unlockAdmin(){
  adminArea.style.display='block';
  loadAdminData();
}

function loadAdminData(){
  const orders = JSON.parse(localStorage.getItem('kalr_orders')||'[]');
  const products = JSON.parse(localStorage.getItem('kalr_products')||'[]');
  const codes = JSON.parse(localStorage.getItem('kalr_zencodes')||'{}');
  // show codes
  codesList.innerHTML = Object.keys(codes).length ? Object.keys(codes).map(k=>'<div>'+k+' = '+codes[k]+'</div>').join('') : '<div class="small">No codes</div>';
  // stock
  const p = products.find(x=>x.id==='alt1'); stockCountEl.textContent = p ? p.stock : 'N/A';
}

downloadOrders.addEventListener('click', ()=>{
  const orders = JSON.parse(localStorage.getItem('kalr_orders')||'[]'); if(!orders.length) return alert('No orders');
  let csv = 'order_id,name,email,total,totalZen,method,proof,status,created,items\n';
  orders.forEach(o=>{ const items = o.items.map(i=>i.title+' x'+i.qty).join(' | '); csv += `"${o.id}","${o.name}","${o.email}","${o.total}","${o.totalZen}","${o.method}","${o.proof}","${o.status}","${o.created}","${items}"\n`; });
  const blob = new Blob([csv], {type:'text/csv'}); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='kalr_orders_admin.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

clearOrders.addEventListener('click', ()=>{ if(confirm('Clear all orders?')){ localStorage.removeItem('kalr_orders'); alert('Cleared'); loadAdminData(); } });

addCodeBtn.addEventListener('click', ()=>{
  const code = newCodeInput.value.trim(); const val = parseInt(newValInput.value||'0',10);
  if(!code||!val) return alert('Code and value required');
  const codes = JSON.parse(localStorage.getItem('kalr_zencodes')||'{}'); codes[code]=val; localStorage.setItem('kalr_zencodes', JSON.stringify(codes));
  newCodeInput.value=''; newValInput.value=''; loadAdminData(); alert('Code added');
});

setStockBtn.addEventListener('click', ()=>{
  const num = parseInt(stockAdjust.value||'0',10); if(isNaN(num)) return alert('Enter number');
  const products = JSON.parse(localStorage.getItem('kalr_products')||'[]'); const p = products.find(x=>x.id==='alt1'); if(p){ p.stock = num; localStorage.setItem('kalr_products', JSON.stringify(products)); stockAdjust.value=''; loadAdminData(); alert('Stock updated'); } else alert('Product not found');
});
