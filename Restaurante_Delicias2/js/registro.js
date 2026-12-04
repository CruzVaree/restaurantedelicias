(function () {
  var formulario = document.getElementById('form-registro');
  if (!formulario) return;

  formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();

    if (!formulario.reportValidity()) return;

    var cliente = {
      nombre: document.getElementById('nombre').value.trim(),
      fecha: document.getElementById('fecha').value,
      telefono: document.getElementById('numero').value.trim(),
      correo: document.getElementById('correo').value.trim(),
      sexo: document.getElementById('sexo').value,
      visitas: document.getElementById('visitas').value
    };

    try {
      localStorage.setItem('clienteRestaurante', JSON.stringify(cliente));
      localStorage.setItem('nombreCliente', cliente.nombre);
      localStorage.setItem('registrado', '1');
      window.location.href = '../index.html';
    } catch (error) {
      alert('No se pudo guardar el registro en este dispositivo. Revisa el espacio disponible e inténtalo de nuevo.');
    }
  });
})();
