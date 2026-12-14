(() => {
  "use strict";
  const endpoint = "https://script.google.com/macros/s/AKfycbx1VyNm--NRgIML-EuDog4woaoQmkJVGJPj0Xt7inWGSkSbV0kRUiLb5VEoGaUTV2Jj9Q/exec";
  async function consultar(accion, datos = {}) {
    const respuesta = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify({accion, ...datos})
    });
    if (!respuesta.ok) throw new Error("No se pudo conectar con el servicio del catálogo.");
    const resultado = await respuesta.json();
    if (!resultado.ok) {
      throw new Error(resultado.mensaje || "El servicio no pudo completar el cambio.");
    }
    if (!Array.isArray(resultado.cursos) || !Number.isInteger(resultado.revision)) {
      throw new Error("La versión activa de Apps Script no incluye el catálogo del semestre.");
    }
    return resultado;
  }

  const grid = document.querySelector("#cursos .grid-cursos");
  if (grid) {
    const titulos = Array.from(grid.querySelectorAll("[data-catalogo-curso]"));
    const vacio = document.getElementById("catalogo-semestre-vacio");
    async function mostrarCatalogo() {
      try {
        const {cursos} = await consultar("consultar_cursos_semestre");
        const activos = new Map(cursos.map(c => [c.id, c.activo]));
        let visibles = 0;
        for (const titulo of titulos) {
          const tarjeta = titulo.closest(".tarjeta");
          if (!tarjeta) continue;
          tarjeta.classList.toggle("catalogo-curso-inactivo", activos.get(titulo.dataset.catalogoCurso) === false);
          if (!tarjeta.classList.contains("catalogo-curso-inactivo")) visibles++;
        }
        vacio.hidden = visibles > 0;
      } catch {
        // Si el servicio no está disponible, conserva la vista actual del portal.
      }
    }
    mostrarCatalogo();
    window.addEventListener("pageshow", evento => {
      if (evento.persisted) mostrarCatalogo();
    });
  }

  const panel = document.getElementById("catalogo-semestre");
  if (!panel) return;
  const form = document.getElementById("catalogo-semestre-form");
  const opciones = document.getElementById("catalogo-semestre-opciones");
  const lista = document.getElementById("catalogo-semestre-lista");
  const clave = document.getElementById("catalogo-semestre-clave");
  const estado = document.getElementById("catalogo-semestre-estado");
  const recargar = document.getElementById("catalogo-semestre-recargar");
  let revision = null;
  let pendiente = false;

  function renderizar(resultado) {
    revision = resultado.revision;
    lista.replaceChildren();
    for (const curso of resultado.cursos) {
      const etiqueta = document.createElement("label");
      const casilla = document.createElement("input");
      casilla.type = "checkbox";
      casilla.value = curso.id;
      casilla.checked = curso.activo;
      etiqueta.append(casilla, " ", curso.nombre);
      lista.append(etiqueta);
    }
  }

  async function ejecutar(mensaje, operacion) {
    if (pendiente) return;
    pendiente = true;
    opciones.disabled = recargar.disabled = true;
    estado.textContent = mensaje;
    try {
      await operacion();
    } catch (error) {
      estado.textContent = error.message + " Si acabas de instalar el control, revisa la versión activa de Apps Script.";
    } finally {
      pendiente = false;
      opciones.disabled = revision === null;
      recargar.disabled = false;
    }
  }

  function cargar() {
    return ejecutar("Consultando catálogo…", async () => {
      renderizar(await consultar("consultar_cursos_semestre"));
      estado.textContent = "Marca los cursos que quieres mostrar y guarda la selección.";
    });
  }

  panel.addEventListener("toggle", () => {
    if (panel.open && revision === null) cargar();
  });
  recargar.addEventListener("click", cargar);
  form.addEventListener("submit", evento => {
    evento.preventDefault();
    if (pendiente || revision === null) return;
    const inactivos = Array.from(lista.querySelectorAll("input:not(:checked)"), input => input.value);
    if (inactivos.length === lista.querySelectorAll("input").length &&
        !window.confirm("¿Ocultar todos los cursos del catálogo del semestre?")) return;
    const credencial = clave.value;
    clave.value = "";
    ejecutar("Guardando catálogo…", async () => {
      renderizar(await consultar("guardar_cursos_semestre", {revision, inactivos, clave: credencial}));
      estado.textContent = "Selección guardada. Recarga el portal para comprobar el catálogo.";
    });
  });
})();
