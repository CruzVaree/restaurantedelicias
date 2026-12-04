(function () {
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav-principal');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var abierto = nav.classList.toggle('abierto');
      burger.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
  }

  var params = new URLSearchParams(window.location.search);
  if (params.get('registrado') === 'true') {
    try { localStorage.setItem('registrado', '1'); } catch (e) {}
    if (window.history && history.replaceState) history.replaceState(null, '', window.location.pathname);
  }

  var registro = document.getElementById('pantalla-registro');
  var principal = document.getElementById('pantalla-principal');
  if (!registro || !principal) return;

  var registrado = false, nombre = '';
  try {
    registrado = localStorage.getItem('registrado') === '1';
    nombre = localStorage.getItem('nombreCliente') || '';
  } catch (e) {}

  registro.hidden = registrado;
  principal.hidden = !registrado;

  var saludo = document.getElementById('saludo');
  if (registrado && nombre && saludo) saludo.textContent = 'Hola, ' + nombre;
})();
