(function () {
  var MAX = 50;
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('.tarjeta-platillo'));
  var lista = document.getElementById('resumen-lista');
  var totalEl = document.getElementById('resumen-total');
  var btnTicket = document.getElementById('btn-ticket');
  var btnVaciar = document.getElementById('btn-vaciar');
  var barra = document.getElementById('barra-movil');
  var barraTxt = document.getElementById('barra-texto');
  var dialogo = document.getElementById('dialogo-ticket');
  var contenido = document.getElementById('ticket-contenido');
  var grid = document.querySelector('.grid-menu');
  var buscador = document.getElementById('buscador');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var categoria = 'todos';

  function dinero(n) {
    try { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n); }
    catch (e) { return '$' + n.toFixed(2); }
  }

  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }

  function vaciar(nodo) {
    while (nodo.firstChild) nodo.removeChild(nodo.firstChild);
  }

  function pedido() {
    var items = [];
    tarjetas.forEach(function (t) {
      var inp = t.querySelector('.clase-cantidad');
      var cant = parseInt(inp.value, 10);
      if (cant > 0) {
        items.push({ nombre: inp.getAttribute('data-nombre'), precio: parseFloat(inp.getAttribute('data-precio')), cant: cant });
      }
    });
    return items;
  }

  function total(items) {
    return items.reduce(function (s, i) { return s + i.precio * i.cant; }, 0);
  }

  function pintarResumen() {
    var items = pedido();
    var t = total(items);
    var unidades = items.reduce(function (s, i) { return s + i.cant; }, 0);
    vaciar(lista);
    if (!items.length) {
      lista.appendChild(el('li', 'vacio', 'Aún no has agregado platillos.'));
    }
    items.forEach(function (i) {
      var li = el('li');
      var izq = el('span', '', i.cant + ' × ' + i.nombre);
      izq.appendChild(el('small', '', dinero(i.precio) + ' c/u'));
      li.appendChild(izq);
      li.appendChild(el('strong', '', dinero(i.precio * i.cant)));
      lista.appendChild(li);
    });
    totalEl.textContent = dinero(t);
    btnTicket.disabled = !items.length;
    btnVaciar.disabled = !items.length;
    if (barra) {
      barra.hidden = !items.length;
      barraTxt.textContent = 'Ver pedido (' + unidades + ')';
      document.getElementById('barra-total').textContent = dinero(t);
    }
  }

  function ajustar(inp, valor) {
    var n = parseInt(valor, 10);
    if (isNaN(n) || n < 0) n = 0;
    if (n > MAX) n = MAX;
    inp.value = n;
    pintarResumen();
  }

  tarjetas.forEach(function (t) {
    var inp = t.querySelector('.clase-cantidad');
    t.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.paso') : null;
      if (!b) return;
      ajustar(inp, (parseInt(inp.value, 10) || 0) + parseInt(b.getAttribute('data-dir'), 10));
    });
    inp.addEventListener('input', function () { ajustar(inp, inp.value); });
    inp.addEventListener('focus', function () { inp.select(); });
  });

  function filtrar() {
    var q = buscador.value.trim().toLowerCase();
    var visibles = 0;
    tarjetas.forEach(function (t) {
      var okCat = categoria === 'todos' || t.getAttribute('data-cat') === categoria;
      var okTxt = !q || t.getAttribute('data-nombre').toLowerCase().indexOf(q) !== -1;
      t.hidden = !(okCat && okTxt);
      if (!t.hidden) visibles++;
    });
    var vacio = document.getElementById('sin-resultados');
    if (vacio) vacio.hidden = visibles > 0;
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('activo'); });
      c.classList.add('activo');
      categoria = c.getAttribute('data-cat');
      filtrar();
    });
  });
  buscador.addEventListener('input', filtrar);

  function cliente() {
    try { return localStorage.getItem('nombreCliente') || 'Cliente'; } catch (e) { return 'Cliente'; }
  }

  function abrir() {
    if (dialogo.showModal) { if (!dialogo.open) dialogo.showModal(); }
    else dialogo.setAttribute('open', '');
  }

  function cerrar() {
    if (dialogo.close) dialogo.close(); else dialogo.removeAttribute('open');
  }

  function generarTicket() {
    var items = pedido();
    if (!items.length) return;
    var t = total(items);
    var ahora = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var folio = 'D-' + ahora.getFullYear() + pad(ahora.getMonth() + 1) + pad(ahora.getDate()) + '-' + Math.floor(100 + Math.random() * 900);
    var fecha = pad(ahora.getDate()) + '/' + pad(ahora.getMonth() + 1) + '/' + ahora.getFullYear() + ' ' + pad(ahora.getHours()) + ':' + pad(ahora.getMinutes());

    var recibo = el('div', 'recibo');
    var cab = el('header');
    var logo = el('img'); logo.src = '../IMAGENES/logo.png'; logo.alt = ''; logo.width = 56; logo.height = 56;
    cab.appendChild(logo);
    cab.appendChild(el('h2', '', 'Restaurante Delicias'));
    cab.appendChild(el('p', '', 'Av. Conalep No. 28, Temixco, Morelos'));
    recibo.appendChild(cab);

    var meta = el('div', 'recibo__meta');
    [['Folio', folio], ['Fecha', fecha], ['Cliente', cliente()]].forEach(function (par) {
      var s = el('span', '', par[0] + ': ');
      s.appendChild(el('strong', '', par[1]));
      meta.appendChild(s);
    });
    recibo.appendChild(meta);

    var tabla = el('table');
    var thead = el('thead'), trh = el('tr');
    ['Cant.', 'Producto', 'P. unit.', 'Importe'].forEach(function (h) { trh.appendChild(el('th', '', h)); });
    thead.appendChild(trh); tabla.appendChild(thead);
    var tbody = el('tbody');
    items.forEach(function (i) {
      var tr = el('tr');
      [String(i.cant), i.nombre, dinero(i.precio), dinero(i.precio * i.cant)].forEach(function (c) { tr.appendChild(el('td', '', c)); });
      tbody.appendChild(tr);
    });
    tabla.appendChild(tbody);
    recibo.appendChild(tabla);

    var tot = el('div', 'recibo__total');
    tot.appendChild(el('span', '', 'Total a pagar'));
    tot.appendChild(el('strong', '', dinero(t)));
    recibo.appendChild(tot);

    var acciones = el('div', 'recibo__acciones');
    var bCerrar = el('button', 'btn btn--ghost', 'Cerrar'); bCerrar.type = 'button';
    var bImp = el('button', 'btn btn--ghost', 'Imprimir'); bImp.type = 'button';
    var bPagar = el('button', 'btn', 'Pagar orden'); bPagar.type = 'button';
    bCerrar.addEventListener('click', cerrar);
    bImp.addEventListener('click', function () { window.print(); });
    bPagar.addEventListener('click', function () {
      var pedidoGuardado = {
        folio: folio,
        fecha: fecha,
        cliente: cliente(),
        productos: items,
        total: t
      };

      try {
        var pedidosGuardados = JSON.parse(localStorage.getItem('pedidosRestaurante') || '[]');
        pedidosGuardados.push(pedidoGuardado);
        localStorage.setItem('pedidosRestaurante', JSON.stringify(pedidosGuardados));
        bPagar.disabled = true;
        var ok = el('p', 'recibo__ok', 'Pedido confirmado y guardado en este dispositivo. ¡Gracias por elegirnos!');
        recibo.insertBefore(ok, acciones);
      } catch (error) {
        alert('No se pudo guardar el pedido en este dispositivo.');
      }
    });
    acciones.appendChild(bCerrar); acciones.appendChild(bImp); acciones.appendChild(bPagar);
    recibo.appendChild(acciones);

    vaciar(contenido);
    contenido.appendChild(recibo);
    abrir();
  }

  function vaciarPedido() {
    tarjetas.forEach(function (t) { t.querySelector('.clase-cantidad').value = 0; });
    pintarResumen();
  }

  btnTicket.addEventListener('click', generarTicket);
  btnVaciar.addEventListener('click', vaciarPedido);
  dialogo.addEventListener('click', function (ev) { if (ev.target === dialogo) cerrar(); });
  if (barra) barra.addEventListener('click', function () {
    document.getElementById('resumen').scrollIntoView({ behavior: 'smooth' });
  });
  pintarResumen();
})();
