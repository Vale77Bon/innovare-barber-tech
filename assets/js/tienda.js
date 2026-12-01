// ===== TIENDA.JS - Saulo & Amor Salón =====
let productos = [];
let cart = JSON.parse(localStorage.getItem('innovare_cart') || '[]');

// 1. Cargar productos
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const r = await fetch('assets/data/productos.json');
    if (!r.ok) throw new Error('No se pudo cargar productos');
    productos = await r.json();
    renderProducts('todas');
    updateCartUI();
  } catch(e) {
    // Fallback: productos hardcodeados
    // Fallback: productos con rutas de imágenes reales
    productos = [
      { id:1, nombre:'Shampoo Hidratante de Argán', categoria:'shampoo', precio:219, img:'assets/img/productos/shampoo-argan.png' },
      { id:2, nombre:'Shampoo Matizador Violeta', categoria:'shampoo', precio:249, img:'assets/img/productos/shampoo-matizador.png' },
      { id:3, nombre:'Shampoo Anticaída con Biotina', categoria:'shampoo', precio:239, img:'assets/img/productos/shampoo-biotina.png' },
      { id:4, nombre:'Shampoo Cuida Color', categoria:'shampoo', precio:229, img:'assets/img/productos/shampoo-cuida-color.png' },
      { id:5, nombre:'Acondicionador Nutritivo de Argán', categoria:'acondicionador', precio:219, img:'assets/img/productos/acondicionador-argan.png' },
      { id:6, nombre:'Acondicionador Sin Enjuague', categoria:'acondicionador', precio:199, img:'assets/img/productos/acondicionador-sin-enjuague.png' },
      { id:7, nombre:'Mascarilla Reparadora de Keratina', categoria:'tratamiento', precio:289, img:'assets/img/productos/mascarilla-keratina.png' },
      { id:8, nombre:'Ampolleta Reconstructora', categoria:'tratamiento', precio:95, img:'assets/img/productos/ampolleta-reconstructora.png' },
      { id:9, nombre:'Aceite Capilar de Argán', categoria:'tratamiento', precio:259, img:'assets/img/productos/aceite-argan.png' },
      { id:10, nombre:'Tónico Anticaída', categoria:'tratamiento', precio:229, img:'assets/img/productos/tonico-anticaida.png' },
      { id:11, nombre:'Protector Térmico en Spray', categoria:'peinado', precio:199, img:'assets/img/productos/protector-termico.png' },
      { id:12, nombre:'Crema para Rizos', categoria:'peinado', precio:179, img:'assets/img/productos/crema-rizos.png' },
      { id:13, nombre:'Spray Fijador Flexible', categoria:'peinado', precio:169, img:'assets/img/productos/spray-fijador.png' },
      { id:14, nombre:'Esmalte en Gel', categoria:'uñas', precio:129, img:'assets/img/productos/esmalte-gel.png' },
      { id:15, nombre:'Aceite para Cutícula', categoria:'uñas', precio:99, img:'assets/img/productos/aceite-cuticula.png' },
      { id:16, nombre:'Cepillo Redondo Térmico', categoria:'accesorio', precio:189, img:'assets/img/productos/cepillo-redondo.png' },
      { id:17, nombre:'Kit de Viaje', categoria:'accesorio', precio:399, img:'assets/img/productos/kit-viaje.png' }
    ];
    renderProducts('todas');
    updateCartUI();
  }
  
  // Filtros
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderProducts(this.dataset.filter);
    });
  });

  initPaymentToggle();
});

function initPaymentToggle() {
  const paymentRadios = document.querySelectorAll('input[name="payment"]');
  paymentRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const method = e.target.value;
      const allForms = ['card-form', 'instructions-digital', 'instructions-oxxo', 'instructions-spei'];
      allForms.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
      });
      if (method === 'stripe') {
        document.getElementById('card-form').style.display = 'block';
      } else if (method === 'paypal' || method === 'mercado') {
        document.getElementById('instructions-digital').style.display = 'block';
      } else {
        document.getElementById(`instructions-${method}`).style.display = 'block';
      }
    });
  });
}

// 2. Función Helper Centralizada para las matemáticas (Aplica Amor VIP 15%)
function calcularTotales() {
  const count = cart.reduce((s, c) => s + (c.qty || 1), 0);
  const subtotal = cart.reduce((s, c) => s + c.precio * (c.qty || 1), 0);
  
  let discount = 0;
  let isVIP = false;
  
  // Verificar Membresía Amor VIP
  const memStr = localStorage.getItem('innovare_membership');
  if (memStr) {
    const mem = JSON.parse(memStr);
    if (mem.status === 'active' && mem.name === 'Amor VIP') {
      discount = subtotal * 0.15; // 15% de descuento
      isVIP = true;
    }
  }

  const subtotalFinal = subtotal - discount;
  // Envío gratis en compras mayores a 500 (después del descuento)
  const envio = (subtotalFinal >= 500 || subtotalFinal === 0) ? 0 : 59;
  const total = subtotalFinal + envio;

  return { count, subtotal, discount, isVIP, subtotalFinal, envio, total };
}

function renderProducts(filter) {
  const grid = document.getElementById('product-grid');
  const filtered = filter === 'todas' ? productos : productos.filter(p => p.categoria === filter);
  
  grid.innerHTML = filtered.map(p => {
    const inCart = cart.find(c => c.id === p.id);
    return `
      <div class="product-card">
        <span class="product-category">${p.categoria}</span>
        <div class="product-img" style="text-align: center; margin-bottom: 1rem;">
          <img src="${p.img}" alt="${p.nombre}" style="width: 100%; height: 150px; object-fit: contain; drop-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        </div>
        <div class="product-name">${p.nombre}</div>
        <div class="product-desc">${p.descripcion || ''}</div>
        <div class="product-price">$${p.precio}</div>
        <div class="product-actions">
          ${inCart 
            ? `<button class="btn btn-sm btn-outline" onclick="addToCart(${p.id})">✓ En carrito (${inCart.qty})</button>`
            : `<button class="btn btn-sm btn-primary" onclick="addToCart(${p.id})">Agregar</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function addToCart(id) {
  const p = productos.find(x => x.id === id);
  if (!p) return;
  const exist = cart.find(c => c.id === id);
  if (exist) {
    exist.qty = (exist.qty || 1) + 1;
  } else {
    cart.push({ id: p.id, nombre: p.nombre, precio: p.precio, img: p.img, qty: 1 });
  }
  saveCart();
  updateCartUI();
  renderProducts(document.querySelector('.filter-btn.active')?.dataset?.filter || 'todas');
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, (item.qty || 1) + delta);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('innovare_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const totales = calcularTotales();
  
  document.getElementById('cart-count').textContent = totales.count;
  
  // Mostrar descuento en el carrito lateral
  if (totales.isVIP && totales.count > 0) {
    document.getElementById('cart-total').innerHTML = `<span style="text-decoration:line-through; font-size:0.8rem; color:#9e9eae;">$${totales.subtotal.toFixed(2)}</span> <span style="color:#C8937C;">$${totales.total.toFixed(2)}</span>`;
  } else {
    document.getElementById('cart-total').textContent = '$' + totales.total.toFixed(2);
  }
  
  document.querySelector('.cart-footer').style.display = cart.length ? 'block' : 'none';
  
  const items = document.getElementById('cart-items');
  if (!cart.length) {
    items.innerHTML = '<p style="color:#6e6e7e;text-align:center;padding:2rem;">Carrito vacío</p>';
    return;
  }
  // Dentro de la función updateCartUI(), busca la parte del items.innerHTML y cámbiala por esto:
  // Dentro de la función updateCartUI(), busca la parte del items.innerHTML y cámbiala por esto:
  // CÓDIGO CORREGIDO
  items.innerHTML = cart.map(c => `
    <div class="cart-item" style="display: grid; grid-template-columns: 60px 1fr auto; gap: 15px; align-items: center; padding: 15px 0; border-bottom: 1px solid #f0f0f4; position: relative;">
      
      <div class="cart-item-img" style="width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #e8eaf0;">
        <img src="${c.img}" alt="${c.nombre}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
      </div>
      
      <div class="cart-item-info" style="display: flex; flex-direction: column; gap: 4px;">
        <div class="cart-item-name" style="font-weight: 600; font-size: 0.9rem; line-height: 1.2; padding-right: 20px;">${c.nombre}</div>
        <div class="cart-item-price" style="color: #C8937C; font-weight: 700; font-size: 0.9rem;">$${(c.precio * (c.qty || 1)).toFixed(2)}</div>
      </div>
      
      <div class="cart-item-actions" style="display: flex; flex-direction: column; align-items: flex-end; gap: 10px;">
        <span class="cart-item-remove" onclick="removeFromCart(${c.id})" style="cursor: pointer; color: #ff1744; font-size: 1.1rem; position: absolute; top: 15px; right: 0;">✕</span>
        
        <div class="cart-item-qty" style="display: flex; align-items: center; background: #f8f9fa; border-radius: 20px; padding: 2px 8px; border: 1px solid #e8eaf0; margin-top: 15px;">
          <button class="qty-btn" onclick="changeQty(${c.id}, -1)" style="background: none; border: none; cursor: pointer; color: #6e6e7e; font-size: 1.2rem; padding: 0 5px;">−</button>
          <span style="font-weight: 600; font-size: 0.9rem; min-width: 20px; text-align: center;">${c.qty || 1}</span>
          <button class="qty-btn" onclick="changeQty(${c.id}, 1)" style="background: none; border: none; cursor: pointer; color: #6e6e7e; font-size: 1.2rem; padding: 0 5px;">+</button>
        </div>
      </div>
      
    </div>
  `).join('');
}

function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('open');
  document.getElementById('cart-overlay').classList.toggle('open');
}

// ===== CHECKOUT =====
function showCheckout() {
  if (!cart.length) return alert('Carrito vacío');
  toggleCart();
  document.getElementById('checkout-modal').style.display = 'flex';
  gotoStep1();
}

function closeCheckout() {
  document.getElementById('checkout-modal').style.display = 'none';
}

function gotoStep1() {
  document.getElementById('checkout-step-1').style.display = 'block';
  document.getElementById('checkout-step-2').style.display = 'none';
  document.getElementById('checkout-step-3').style.display = 'none';
  document.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('active', i === 0));
  
  const totales = calcularTotales();
  const items = document.getElementById('checkout-items');
  
  // Dentro de la función gotoStep1(), busca la variable items.innerHTML y cámbiala por esto:
  items.innerHTML = cart.map(c => `
    <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #f0f0f4; font-size:0.9rem;">
      <span style="display:flex; align-items:center; gap:12px;">
        <img src="${c.img}" alt="${c.nombre}" style="width: 35px; height: 35px; object-fit: contain; border-radius: 4px; background: #fff;"> 
        ${c.nombre} x${c.qty || 1}
      </span>
      <span style="font-weight:600;">$${(c.precio * (c.qty || 1)).toFixed(2)}</span>
    </div>
  `).join('');
  
  // Agregar fila de descuento si aplica
  if (totales.isVIP) {
    items.innerHTML += `
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f4;font-size:0.9rem;color:#00c853;background:rgba(0,200,83,0.05);">
      <span>👑 Descuento Amor VIP (15%)</span>
      <span style="font-weight:600;">-$${totales.discount.toFixed(2)}</span>
    </div>`;
  }
  
  rellenarEnvio();

  document.getElementById('co-subtotal').textContent = '$' + totales.subtotal.toFixed(2);
  document.getElementById('co-envio').textContent = totales.envio === 0 ? 'Gratis' : '$' + totales.envio.toFixed(2);
  document.getElementById('co-total').textContent = '$' + totales.total.toFixed(2);
}

// ===== DATOS DE ENVÍO =====
// Rellena nombre y teléfono con los datos de la cuenta (solo si están vacíos)
function rellenarEnvio() {
  try {
    const user = JSON.parse(localStorage.getItem('innovare_user') || 'null');
    if (!user) return;
    const nombre = document.getElementById('env-nombre');
    const tel = document.getElementById('env-tel');
    if (nombre && !nombre.value) nombre.value = user.nombre || '';
    if (tel && !tel.value) tel.value = user.telefono || '';
  } catch (e) { /* sin sesión */ }
}

// Lee y valida los datos de envío; regresa null si falta algo
function leerEnvio() {
  const v = id => (document.getElementById(id)?.value || '').trim();
  const envio = {
    nombre: v('env-nombre'), telefono: v('env-tel'), calle: v('env-calle'),
    colonia: v('env-colonia'), cp: v('env-cp'), ciudad: v('env-ciudad')
  };
  const err = document.getElementById('env-error');
  let msg = '';
  if (!envio.nombre || !envio.calle || !envio.colonia || !envio.ciudad) msg = 'Completa todos los datos de envío.';
  else if (!/^\d{5}$/.test(envio.cp)) msg = 'El código postal lleva 5 números.';
  else if (envio.telefono && !/^\d{10}$/.test(envio.telefono)) msg = 'El teléfono lleva 10 números.';
  if (err) { err.textContent = msg; err.style.display = msg ? 'block' : 'none'; }
  return msg ? null : envio;
}

function gotoStep2() {
  // Solo se compra con cuenta: así la confirmación llega al correo verificado del cliente
  if (!localStorage.getItem('innovare_user')) {
    alert('Inicia sesión para comprar. Tu carrito se queda guardado y te mandamos la confirmación del pedido a tu correo.');
    window.location.href = 'login.html';
    return;
  }
  if (!leerEnvio()) return;

  document.getElementById('checkout-step-1').style.display = 'none';
  document.getElementById('checkout-step-2').style.display = 'block';
  document.getElementById('checkout-step-3').style.display = 'none';
  document.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('active', i === 1));
  
  const totales = calcularTotales();
  document.getElementById('pay-amount').textContent = totales.total.toFixed(2);
}

async function processPayment() {
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const btn = document.querySelector('#checkout-step-2 button.btn-primary');
  btn.disabled = true;
  btn.textContent = 'Procesando...';
  
  const names = { stripe: 'Stripe', paypal: 'PayPal', mercado: 'Mercado Pago', oxxo: 'OXXO', spei: 'SPEI' };
  const totales = calcularTotales();
  
  // Variables dinámicas para el pedido
  let reference = '';
  let status = 'completado';
  let paymentDetailsStr = names[payment];

  // Simulación de códigos
  if (payment === 'oxxo') {
    reference = Math.floor(10000000000000 + Math.random() * 90000000000000).toString(); // 14 dígitos
    status = 'pendiente';
    paymentDetailsStr += `<br><small style="color:#ff9800; font-size: 0.9rem;">Referencia a dictar: <b style="letter-spacing:1px;">${reference}</b></small>`;
  } else if (payment === 'spei') {
    reference = '646180' + Math.floor(100000000000 + Math.random() * 900000000000).toString(); // 18 dígitos
    status = 'pendiente';
    paymentDetailsStr += `<br><small style="color:#ff9800; font-size: 0.9rem;">CLABE destino: <b style="letter-spacing:1px;">${reference}</b></small>`;
  } else {
    reference = 'TXN-' + Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Si el usuario está logueado
  const userString = localStorage.getItem('innovare_user');
  let clienteId = null;
  if(userString) {
      const userData = JSON.parse(userString);
      clienteId = userData.id || null;
  }
  
  // Folio del pedido: el mismo en pantalla y en el correo
  const folio = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

  // Guardar datos con el descuento reflejado en la BD
  const orderDataBD = {
    cliente_id: clienteId,
    total: totales.total,
    metodo_pago: payment,
    estado: status,
    referencia_pago: reference,
    detalles: { 
      folio: folio,
      items: cart.map(c => ({ id: c.id, nombre: c.nombre, precio: c.precio, qty: c.qty || 1 })),
      descuento_vip: totales.isVIP ? totales.discount : 0,
      envio: Object.assign({}, leerEnvio(), { costo: totales.envio })
    }
  };
  
  await new Promise(r => setTimeout(r, 1500));
  
  try {
    if (!window.InnovareDB || !InnovareDB.isConnected()) throw new Error('Sin conexión con la base de datos');
    await InnovareDB.saveOrder(orderDataBD);
  } catch(e) {
    // Si el pedido no se guardó, no se muestra como exitoso ni se vacía el carrito
    console.error('Error guardando pedido en BD:', e);
    alert('No se pudo registrar tu pedido. Revisa tu conexión e intenta de nuevo.');
    btn.disabled = false;
    btn.innerHTML = `Pagar $<span id="pay-amount">${totales.total.toFixed(2)}</span>`;
    return;
  }
  
  // Preparar Paso 3 Visual
  document.getElementById('checkout-step-1').style.display = 'none';
  document.getElementById('checkout-step-2').style.display = 'none';
  document.getElementById('checkout-step-3').style.display = 'block';
  document.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('active', i === 2));
  
  document.getElementById('order-number').textContent = folio;
  document.getElementById('order-payment').innerHTML = paymentDetailsStr;
  document.getElementById('order-total').textContent = '$' + totales.total.toFixed(2);
  document.getElementById('order-date').textContent = new Date().toLocaleDateString('es-MX', { year:'numeric', month:'long', day:'numeric' });
  
  // Limpiar carrito
  cart = [];
  saveCart();
  updateCartUI();
  
  btn.disabled = false;
  btn.innerHTML = `Pagar $<span id="pay-amount">${totales.total.toFixed(2)}</span>`;
}