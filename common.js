// common.js - init particles and ensure default storage
particlesJS('particles-js', {
  particles: { number: { value: 100 }, color: { value: '#00ffff' }, shape: { type: 'circle' }, opacity: { value: 0.6 }, size: { value: 3 }, line_linked: { enable: true, distance: 120, color: '#00ffff', opacity: 0.35, width: 1 }, move: { enable: true, speed: 2, out_mode: 'out' } }, interactivity: { detect_on: 'canvas', events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' } }, modes: { grab: { distance: 200, line_linked: { opacity: 0.7 } }, push: { particles_nb: 3 } } }, retina_detect: true
});

// preload initial storage if empty
if(!localStorage.getItem('kalr_products')){
  const products = [ {id:'alt1', title:'Alt Roblox Account', price:5, zen:5, stock:50, img:'https://via.placeholder.com/400x240/00ffff/041426?text=Alt+Account', download:'downloads/alt_accounts.txt'} ];
  localStorage.setItem('kalr_products', JSON.stringify(products));
}
if(!localStorage.getItem('kalr_zencodes')){
  localStorage.setItem('kalr_zencodes', JSON.stringify({"ZEN3":3}));
}
if(!localStorage.getItem('kalr_user')){
  localStorage.setItem('kalr_user', JSON.stringify({zen:0}));
}
