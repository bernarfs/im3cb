const ID_HOJA_CALIFICACIONES = "1racZuHsY5b_M27Huc0HuBx9rpDRfA6A_Bs-SXN2-dhs";
const ZONA_HORARIA = "America/Mexico_City";
const CODIGO_DOCENTE_CALIFICACIONES = "LISTA2026";

function doGet(e) {
  return respuestaJSON_({ ok: true, sistema: "IM3CB_CALIFICACIONES", estado: "activo" });
}

const CURSOS_SEMESTRE = Object.freeze({
  FLUIDOS: "Análisis de Fluidos",
  INSTRUMENTACION: "Instrumentación",
  TERMODINAMICA: "Termodinámica",
  DISENO2: "Diseño 2",
  PROBABILIDAD: "Probabilidad y Estadística",
  HIDRAULICA: "Circuitos Hidráulicos y Neumáticos",
  MANUFACTURA: "Manufactura Automatizada",
  VIBRACIONES: "Vibraciones Mecánicas",
  CAD: "Dibujo Asistido por Computadora"
});

function consultarCursosSemestre_() {
  const texto = PropertiesService.getScriptProperties().getProperty("CATALOGO_SEMESTRE_ESTADO");
  const estado = texto ? JSON.parse(texto) : {revision: 0, inactivos: []};
  return {
    ok: true,
    revision: estado.revision,
    cursos: Object.keys(CURSOS_SEMESTRE).map(function(id) {
      return {id: id, nombre: CURSOS_SEMESTRE[id], activo: !estado.inactivos.includes(id)};
    })
  };
}

function guardarCursosSemestre_(data) {
  const props = PropertiesService.getScriptProperties();
  const clave = props.getProperty("CATALOGO_SEMESTRE_CLAVE") || "";
  if (clave.length < 24) return {ok: false, mensaje: "Configura primero la clave privada del catálogo en Apps Script."};
  if (typeof data.clave !== "string" || data.clave !== clave) return {ok: false, mensaje: "La clave del catálogo no es correcta."};
  if (!Array.isArray(data.inactivos) || data.inactivos.length > Object.keys(CURSOS_SEMESTRE).length ||
      data.inactivos.some(function(id) { return typeof id !== "string" || !Object.prototype.hasOwnProperty.call(CURSOS_SEMESTRE, id); }) ||
      new Set(data.inactivos).size !== data.inactivos.length) {
    return {ok: false, mensaje: "La selección contiene cursos no válidos."};
  }
  return conBloqueo_(function() {
    const actual = consultarCursosSemestre_();
    if (actual.revision !== data.revision) {
      return {ok: false, mensaje: "Otro cambio se guardó antes. Actualiza la lista y vuelve a elegir los cursos."};
    }
    props.setProperty("CATALOGO_SEMESTRE_ESTADO", JSON.stringify({
      revision: actual.revision + 1, inactivos: data.inactivos
    }));
    return consultarCursosSemestre_();
  });
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    let resultado;
    switch (data.accion) {
      case "consultar_cursos_semestre": resultado = consultarCursosSemestre_(); break;
      case "guardar_cursos_semestre": resultado = guardarCursosSemestre_(data); break;
      case "iniciar_diagnostico": resultado = iniciarDiagnostico_(data); break;
      case "finalizar_diagnostico": resultado = finalizarDiagnostico_(data); break;
      case "abandonar_diagnostico": resultado = abandonarDiagnostico_(data); break;
      case "consultar_diagnostico": resultado = consultarDiagnostico_(data); break;
      case "solicitar_nueva_oportunidad": resultado = solicitarNuevaOportunidad_(data); break;
      case "listar_solicitudes_oportunidad": resultado = listarSolicitudesOportunidad_(data); break;
      case "resolver_solicitud_oportunidad": resultado = resolverSolicitudOportunidad_(data); break;
      case "consultar_entrega_manufactura": resultado = consultarEntregaManufactura_(data); break;
      case "configurar_entrega_manufactura": resultado = configurarEntregaManufactura_(data); break;
      case "registrar_entrega_manufactura": resultado = registrarEntregaManufactura_(data); break;
      case "listar_entregas_manufactura": resultado = listarEntregasManufactura_(data); break;
      case "resolver_entrega_manufactura": resultado = resolverEntregaManufactura_(data); break;
      case "consultar_entrega_instrumentacion": resultado = consultarEntregaInstrumentacion_(data); break;
      case "configurar_entrega_instrumentacion": resultado = configurarEntregaInstrumentacion_(data); break;
      case "registrar_entrega_instrumentacion": resultado = registrarEntregaInstrumentacion_(data); break;
      case "listar_entregas_instrumentacion": resultado = listarEntregasInstrumentacion_(data); break;
      case "resolver_entrega_instrumentacion": resultado = resolverEntregaInstrumentacion_(data); break;
      case "consultar_entrega_cad": resultado = consultarEntregaCAD_(data); break;
      case "configurar_entrega_cad": resultado = configurarEntregaCAD_(data); break;
      case "registrar_entrega_cad": resultado = registrarEntregaCAD_(data); break;
      case "listar_entregas_cad": resultado = listarEntregasCAD_(data); break;
      case "resolver_entrega_cad": resultado = resolverEntregaCAD_(data); break;
      case "consultar_actividades_cad": resultado = consultarActividadesEntrega_("CAD"); break;
      case "consultar_actividades_manufactura": resultado = consultarActividadesEntrega_("MANUFACTURA"); break;
      case "configurar_actividad_cad": resultado = configurarActividadEntrega_("CAD",data); break;
      case "configurar_actividad_manufactura": resultado = configurarActividadEntrega_("MANUFACTURA",data); break;
      case "registrar_actividad_cad": resultado = registrarActividadEntrega_("CAD",data); break;
      case "registrar_actividad_manufactura": resultado = registrarActividadEntrega_("MANUFACTURA",data); break;
      case "consultar_problema_tuberias": resultado = consultarProblemaTuberias_(data); break;
      case "configurar_problema_tuberias": resultado = configurarProblemaTuberias_(data); break;
      case "generar_nip_marty": resultado = generarNipMarty_(data); break;
      case "estado_marty_docente": resultado = estadoMartyDocente_(data); break;
      case "revocar_marty": resultado = revocarMarty_(data); break;
      case "reclamar_control_marty": resultado = reclamarControlMarty_(data); break;
      case "comando_marty": resultado = registrarComandoMarty_(data); break;
      case "consultar_comando_marty": resultado = consultarComandoMarty_(data); break;
      case "generar_nip_asti": resultado = generarNipAsti_(data); break;
      case "estado_asti_docente": resultado = estadoAstiDocente_(data); break;
      case "revocar_asti": resultado = revocarAsti_(data); break;
      case "reclamar_control_asti": resultado = reclamarControlAsti_(data); break;
      case "comando_asti": resultado = registrarComandoAsti_(data); break;
      case "consultar_comando_asti": resultado = consultarComandoAsti_(data); break;
      case "enviar_mensaje": resultado = enviarMensaje_(data); break;
      case "listar_mensajes_alumno": resultado = listarMensajesAlumno_(data); break;
      case "listar_conversaciones_docente": resultado = listarConversacionesDocente_(data); break;
      case "listar_mensajes_docente": resultado = listarMensajesDocente_(data); break;
      default: throw new Error("Acción no reconocida.");
    }
    return respuestaJSON_(resultado);
  } catch (error) {
    return respuestaJSON_({ ok: false, mensaje: error.message || "Error en calificaciones." });
  }
}

function iniciarDiagnostico_(data) {
  const alumno = obtenerAlumno_(data);
  const clave = crearClaveDiagnostico_(alumno);
  const propiedades = PropertiesService.getScriptProperties();
  const existente = propiedades.getProperty(clave);
  if (existente) {
    const intentoExistente = JSON.parse(existente);
    if (intentoExistente.estado === "en_progreso") cerrarPorAbandono_(clave, intentoExistente, propiedades);
    return { ok: true, permitido: false, mensaje: "Esta oportunidad ya fue dada." };
  }
  let numero = 1;
  const autorizacion = propiedades.getProperty("AUTORIZACION|" + clave);
  if (autorizacion) {
    numero = Number(JSON.parse(autorizacion).numero) || 2;
    propiedades.deleteProperty("AUTORIZACION|" + clave);
  }
  const intento = { nombre: alumno.nombre, matricula: alumno.matricula, curso: alumno.curso, evaluacion: alumno.evaluacion, numero: numero, fecha: new Date().toISOString(), estado: "en_progreso" };
  propiedades.setProperty(clave, JSON.stringify(intento));
  return { ok: true, permitido: true, numeroIntento: numero, mensaje: "Evaluación iniciada." };
}

function finalizarDiagnostico_(data) {
  const alumno = obtenerAlumno_(data);
  const clave = crearClaveDiagnostico_(alumno);
  const propiedades = PropertiesService.getScriptProperties();
  const guardado = propiedades.getProperty(clave);
  if (!guardado) return { ok: false, mensaje: "No existe una evaluación iniciada." };
  const intento = JSON.parse(guardado);
  if (intento.estado === "finalizado") return { ok: true, permitido: false, mensaje: "Esta oportunidad ya fue dada." };
  intento.calificacion = Math.round(Math.max(0, Math.min(100, Number(data.calificacion) || 0)));
  intento.estado = "finalizado";
  intento.motivo = "completado";
  guardarCalificacion_(intento, intento.calificacion);
  propiedades.setProperty(clave, JSON.stringify(intento));
  return { ok: true, calificacion: intento.calificacion, numeroIntento: Number(intento.numero) || 1, mensaje: "Calificación guardada correctamente." };
}

function abandonarDiagnostico_(data) {
  const alumno = obtenerAlumno_(data);
  const clave = crearClaveDiagnostico_(alumno);
  const propiedades = PropertiesService.getScriptProperties();
  const guardado = propiedades.getProperty(clave);
  if (!guardado) return { ok: true, mensaje: "Sin evaluación activa." };
  const intento = JSON.parse(guardado);
  if (intento.estado === "finalizado") return { ok: true, mensaje: "La oportunidad ya estaba cerrada." };
  cerrarPorAbandono_(clave, intento, propiedades);
  return { ok: true, mensaje: "Abandono registrado con calificación 0." };
}

function cerrarPorAbandono_(clave, intento, propiedades) {
  intento.estado = "finalizado";
  intento.calificacion = 0;
  intento.motivo = "abandono";
  guardarCalificacion_(intento, 0);
  propiedades.setProperty(clave, JSON.stringify(intento));
}

function consultarDiagnostico_(data) {
  const alumno = obtenerAlumno_(data);
  const clave = crearClaveDiagnostico_(alumno);
  const propiedades = PropertiesService.getScriptProperties();
  const guardado = propiedades.getProperty(clave);
  if (!guardado) return { ok: true, disponible: true };
  const intento = JSON.parse(guardado);
  if (intento.estado === "en_progreso") cerrarPorAbandono_(clave, intento, propiedades);
  const solicitud = propiedades.getProperty("SOLICITUD|" + clave);
  return { ok: true, disponible: false, puedeSolicitar: true, solicitudPendiente: Boolean(solicitud), mensaje: solicitud ? "La solicitud está pendiente de autorización docente." : "Esta oportunidad ya fue dada." };
}

function solicitarNuevaOportunidad_(data) {
  return conBloqueo_(function () {
    const alumno = obtenerAlumno_(data);
    const clave = crearClaveDiagnostico_(alumno);
    const propiedades = PropertiesService.getScriptProperties();
    const intento = propiedades.getProperty(clave);
    if (!intento) return { ok: false, mensaje: "La evaluación todavía está disponible; no necesitas solicitar otra oportunidad." };
    const claveSolicitud = "SOLICITUD|" + clave;
    if (propiedades.getProperty(claveSolicitud)) return { ok: true, pendiente: true, mensaje: "La solicitud ya está pendiente." };
    const solicitud = { id: claveSolicitud, claveIntento: clave, nombre: alumno.nombre, matricula: alumno.matricula, curso: alumno.curso, evaluacion: alumno.evaluacion, fecha: new Date().toISOString() };
    propiedades.setProperty(claveSolicitud, JSON.stringify(solicitud));
    registrarSolicitud_(solicitud, "PENDIENTE");
    return { ok: true, pendiente: true, mensaje: "Solicitud enviada al panel docente." };
  });
}

function listarSolicitudesOportunidad_(data) {
  validarDocente_(data);
  const curso = String(data.curso || "").trim().toUpperCase();
  const todas = PropertiesService.getScriptProperties().getProperties();
  const solicitudes = Object.keys(todas).filter(function (clave) { return clave.indexOf("SOLICITUD|") === 0; }).map(function (clave) {
    const item = JSON.parse(todas[clave]);
    item.id = clave;
    item.fechaTexto = Utilities.formatDate(new Date(item.fecha), ZONA_HORARIA, "dd/MM/yyyy HH:mm");
    return item;
  }).filter(function (item) { return !curso || item.curso === curso; }).sort(function (a, b) { return a.fecha.localeCompare(b.fecha); });
  return { ok: true, solicitudes: solicitudes };
}

function resolverSolicitudOportunidad_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const propiedades = PropertiesService.getScriptProperties();
    const id = String(data.id || "");
    const guardada = propiedades.getProperty(id);
    if (!guardada || id.indexOf("SOLICITUD|") !== 0) return { ok: false, mensaje: "La solicitud ya no está pendiente." };
    const solicitud = JSON.parse(guardada);
    const decision = String(data.decision || "").toLowerCase();
    if (decision === "autorizar") {
      const anteriorTexto = propiedades.getProperty(solicitud.claveIntento);
      const anterior = anteriorTexto ? JSON.parse(anteriorTexto) : { numero: 1 };
      const numero = (Number(anterior.numero) || 1) + 1;
      if (anteriorTexto) propiedades.setProperty("HISTORIAL|" + solicitud.claveIntento + "|" + Date.now(), anteriorTexto);
      propiedades.deleteProperty(solicitud.claveIntento);
      propiedades.setProperty("AUTORIZACION|" + solicitud.claveIntento, JSON.stringify({ numero: numero, fecha: new Date().toISOString() }));
      propiedades.deleteProperty(id);
      registrarSolicitud_(solicitud, "AUTORIZADA · INTENTO " + numero);
      return { ok: true, mensaje: "✅ Nueva oportunidad autorizada para " + solicitud.nombre + "." };
    }
    if (decision === "rechazar") {
      propiedades.deleteProperty(id);
      registrarSolicitud_(solicitud, "RECHAZADA");
      return { ok: true, mensaje: "Solicitud rechazada." };
    }
    return { ok: false, mensaje: "Decisión no válida." };
  });
}

function validarDocente_(data) {
  if (String(data.codigoDocente || "").trim() !== CODIGO_DOCENTE_CALIFICACIONES) throw new Error("Código docente incorrecto.");
}

function conBloqueo_(funcion) {
  const bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try { return funcion(); } finally { bloqueo.releaseLock(); }
}

function registrarSolicitud_(solicitud, estado) {
  const libro = SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);
  let hoja = libro.getSheetByName("SOLICITUDES_EVALUACION");
  if (!hoja) {
    hoja = libro.insertSheet("SOLICITUDES_EVALUACION");
    hoja.appendRow(["FECHA", "NOMBRE", "MATRICULA", "CURSO", "EVALUACION", "ESTADO"]);
  }
  hoja.appendRow([new Date(), solicitud.nombre, solicitud.matricula, solicitud.curso, solicitud.evaluacion, estado]);
}

/* CONTROL TEMPORAL DE MARTY
   NIP de 4 digitos, un solo controlador y ordenes consumidas por el puente. */
const CLAVE_MARTY_SESION = "MARTY|SESION";
const CLAVE_MARTY_COMANDO = "MARTY|COMANDO";
const DURACION_NIP_MARTY_MS = 2 * 60 * 1000;
const DURACION_CONTROL_MARTY_MS = 90 * 1000;

function leerSesionMarty_() {
  const texto = PropertiesService.getScriptProperties().getProperty(CLAVE_MARTY_SESION);
  return texto ? JSON.parse(texto) : null;
}

function guardarSesionMarty_(sesion) {
  PropertiesService.getScriptProperties().setProperty(CLAVE_MARTY_SESION, JSON.stringify(sesion));
}

function generarNipMarty_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const ahora = Date.now();
    const nip = String(Math.floor(1000 + Math.random() * 9000));
    const sesion = {
      nip: nip,
      nipVence: ahora + DURACION_NIP_MARTY_MS,
      token: "",
      dispositivo: "",
      controlVence: 0,
      intentos: {},
      creada: new Date(ahora).toISOString()
    };
    guardarSesionMarty_(sesion);
    PropertiesService.getScriptProperties().deleteProperty(CLAVE_MARTY_COMANDO);
    return { ok:true, nip:nip, venceEnSegundos:120, mensaje:"NIP generado. Válido por 2 minutos y para un solo acceso." };
  });
}

function estadoMartyDocente_(data) {
  validarDocente_(data);
  const sesion = leerSesionMarty_();
  if (!sesion) return { ok:true, activo:false, mensaje:"No hay acceso generado." };
  const ahora = Date.now();
  return {
    ok:true,
    activo:Boolean(sesion.token) && Number(sesion.controlVence) > ahora,
    nipVigente:!sesion.token && Number(sesion.nipVence) > ahora,
    nip:!sesion.token && Number(sesion.nipVence) > ahora ? sesion.nip : "",
    segundos:Math.max(0, Math.ceil(((sesion.token ? sesion.controlVence : sesion.nipVence) - ahora) / 1000))
  };
}

function revocarMarty_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const propiedades = PropertiesService.getScriptProperties();
    propiedades.deleteProperty(CLAVE_MARTY_SESION);
    propiedades.setProperty(CLAVE_MARTY_COMANDO, JSON.stringify({ comando:"emergency", velocidad:10, secuencia:Date.now() }));
    return { ok:true, mensaje:"Acceso revocado y paro de emergencia enviado." };
  });
}

function reclamarControlMarty_(data) {
  return conBloqueo_(function () {
    const sesion = leerSesionMarty_();
    const ahora = Date.now();
    if (!sesion || Number(sesion.nipVence) <= ahora) return { ok:false, mensaje:"El NIP venció. Solicita uno nuevo al presentador." };
    const dispositivo = String(data.dispositivo || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0,80);
    if (!dispositivo) return { ok:false, mensaje:"No se pudo identificar el dispositivo." };
    if (sesion.token && Number(sesion.controlVence) > ahora) return { ok:false, ocupado:true, mensaje:"Marty ya tiene un controlador activo." };
    const intentos = sesion.intentos || {};
    if (Number(intentos[dispositivo] || 0) >= 5) return { ok:false, mensaje:"Se agotaron los intentos para este dispositivo." };
    if (String(data.nip || "") !== String(sesion.nip)) {
      intentos[dispositivo] = Number(intentos[dispositivo] || 0) + 1;
      sesion.intentos = intentos;
      guardarSesionMarty_(sesion);
      return { ok:false, mensaje:"NIP incorrecto. Intento " + intentos[dispositivo] + " de 5." };
    }
    sesion.token = Utilities.getUuid() + Utilities.getUuid();
    sesion.dispositivo = dispositivo;
    sesion.controlVence = ahora + DURACION_CONTROL_MARTY_MS;
    sesion.nipVence = 0;
    guardarSesionMarty_(sesion);
    return { ok:true, token:sesion.token, venceEnSegundos:90, mensaje:"Control exclusivo concedido." };
  });
}

function registrarComandoMarty_(data) {
  return conBloqueo_(function () {
    const sesion = leerSesionMarty_();
    const ahora = Date.now();
    if (!sesion || !sesion.token || String(data.token || "") !== sesion.token || Number(sesion.controlVence) <= ahora) {
      return { ok:false, mensaje:"La sesión de control terminó." };
    }
    const permitidos = ["walk","stop","wave","direction","reset","emergency"];
    const comando = String(data.comando || "").toLowerCase();
    if (permitidos.indexOf(comando) < 0) return { ok:false, mensaje:"Comando no permitido." };
    const velocidad = Math.max(10, Math.min(60, Math.round(Number(data.velocidad) || 35)));
    sesion.controlVence = ahora + DURACION_CONTROL_MARTY_MS;
    guardarSesionMarty_(sesion);
    PropertiesService.getScriptProperties().setProperty(CLAVE_MARTY_COMANDO, JSON.stringify({
      comando:comando, velocidad:velocidad, secuencia:ahora
    }));
    return { ok:true, comando:comando, velocidad:velocidad, venceEnSegundos:90 };
  });
}

function consultarComandoMarty_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const propiedades = PropertiesService.getScriptProperties();
    const texto = propiedades.getProperty(CLAVE_MARTY_COMANDO);
    if (!texto) return { ok:true, comando:null };
    propiedades.deleteProperty(CLAVE_MARTY_COMANDO);
    return { ok:true, orden:JSON.parse(texto) };
  });
}

/* CONTROL TEMPORAL DE ASTI
   Sesion y cola independientes de Marty. */
const CLAVE_ASTI_SESION = "ASTI|SESION";
const CLAVE_ASTI_COMANDO = "ASTI|COMANDO";
const DURACION_NIP_ASTI_MS = 2 * 60 * 1000;
const DURACION_CONTROL_ASTI_MS = 90 * 1000;

function leerSesionAsti_() {
  const texto = PropertiesService.getScriptProperties().getProperty(CLAVE_ASTI_SESION);
  return texto ? JSON.parse(texto) : null;
}

function guardarSesionAsti_(sesion) {
  PropertiesService.getScriptProperties().setProperty(CLAVE_ASTI_SESION, JSON.stringify(sesion));
}

function generarNipAsti_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const ahora = Date.now();
    const nip = String(Math.floor(1000 + Math.random() * 9000));
    const sesion = { nip:nip, nipVence:ahora + DURACION_NIP_ASTI_MS, token:"", dispositivo:"", controlVence:0, intentos:{}, creada:new Date(ahora).toISOString() };
    guardarSesionAsti_(sesion);
    PropertiesService.getScriptProperties().deleteProperty(CLAVE_ASTI_COMANDO);
    return { ok:true, nip:nip, venceEnSegundos:120, mensaje:"NIP de Asti generado para un solo acceso." };
  });
}

function estadoAstiDocente_(data) {
  validarDocente_(data);
  const sesion = leerSesionAsti_();
  if (!sesion) return { ok:true, activo:false, mensaje:"No hay acceso generado." };
  const ahora = Date.now();
  return { ok:true, activo:Boolean(sesion.token) && Number(sesion.controlVence) > ahora, nipVigente:!sesion.token && Number(sesion.nipVence) > ahora, nip:!sesion.token && Number(sesion.nipVence) > ahora ? sesion.nip : "", segundos:Math.max(0, Math.ceil(((sesion.token ? sesion.controlVence : sesion.nipVence) - ahora) / 1000)) };
}

function revocarAsti_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const propiedades = PropertiesService.getScriptProperties();
    propiedades.deleteProperty(CLAVE_ASTI_SESION);
    propiedades.setProperty(CLAVE_ASTI_COMANDO, JSON.stringify({ comando:"emergency", velocidad:10, secuencia:Date.now() }));
    return { ok:true, mensaje:"Acceso de Asti revocado y paro enviado." };
  });
}

function reclamarControlAsti_(data) {
  return conBloqueo_(function () {
    const sesion = leerSesionAsti_();
    const ahora = Date.now();
    if (!sesion || Number(sesion.nipVence) <= ahora) return { ok:false, mensaje:"El NIP de Asti venció. Solicita uno nuevo." };
    const dispositivo = String(data.dispositivo || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0,80);
    if (!dispositivo) return { ok:false, mensaje:"No se pudo identificar el dispositivo." };
    if (sesion.token && Number(sesion.controlVence) > ahora) return { ok:false, ocupado:true, mensaje:"Asti ya tiene un controlador activo." };
    const intentos = sesion.intentos || {};
    if (Number(intentos[dispositivo] || 0) >= 5) return { ok:false, mensaje:"Se agotaron los intentos para este dispositivo." };
    if (String(data.nip || "") !== String(sesion.nip)) {
      intentos[dispositivo] = Number(intentos[dispositivo] || 0) + 1;
      sesion.intentos = intentos; guardarSesionAsti_(sesion);
      return { ok:false, mensaje:"NIP incorrecto. Intento " + intentos[dispositivo] + " de 5." };
    }
    sesion.token = Utilities.getUuid() + Utilities.getUuid();
    sesion.dispositivo = dispositivo;
    sesion.controlVence = ahora + DURACION_CONTROL_ASTI_MS;
    sesion.nipVence = 0;
    guardarSesionAsti_(sesion);
    return { ok:true, token:sesion.token, venceEnSegundos:90, mensaje:"Control exclusivo de Asti concedido." };
  });
}

function registrarComandoAsti_(data) {
  return conBloqueo_(function () {
    const sesion = leerSesionAsti_();
    const ahora = Date.now();
    if (!sesion || !sesion.token || String(data.token || "") !== sesion.token || Number(sesion.controlVence) <= ahora) return { ok:false, mensaje:"La sesión de Asti terminó." };
    const permitidos = ["walk","stop","wave","direction","turn_left","turn_right","reset","emergency","right_arm_up","right_arm_bend","right_arm_extend","left_arm_up","left_arm_bend","left_arm_extend","arms_neutral","sequence_save","sequence_play","sequence_clear"];
    const comando = String(data.comando || "").toLowerCase();
    if (permitidos.indexOf(comando) < 0) return { ok:false, mensaje:"Comando no permitido." };
    const velocidad = Math.max(10, Math.min(60, Math.round(Number(data.velocidad) || 35)));
    sesion.controlVence = ahora + DURACION_CONTROL_ASTI_MS;
    guardarSesionAsti_(sesion);
    PropertiesService.getScriptProperties().setProperty(CLAVE_ASTI_COMANDO, JSON.stringify({ comando:comando, velocidad:velocidad, secuencia:ahora }));
    return { ok:true, comando:comando, velocidad:velocidad, venceEnSegundos:90 };
  });
}

function consultarComandoAsti_(data) {
  validarDocente_(data);
  return conBloqueo_(function () {
    const propiedades = PropertiesService.getScriptProperties();
    const texto = propiedades.getProperty(CLAVE_ASTI_COMANDO);
    if (!texto) return { ok:true, comando:null };
    propiedades.deleteProperty(CLAVE_ASTI_COMANDO);
    return { ok:true, orden:JSON.parse(texto) };
  });
}

function guardarCalificacion_(intento, calificacion) {
  const libro = SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);
  let hoja = libro.getSheetByName(intento.curso);
  if (!hoja) hoja = libro.insertSheet(intento.curso);
  if (hoja.getRange("A1").getValue() !== "NOMBRE") hoja.getRange("A1").setValue("NOMBRE");
  const fecha = Utilities.formatDate(new Date(), ZONA_HORARIA, "dd/MM");
  const etiqueta = String(intento.evaluacion || "ACTIVIDAD").trim().toUpperCase().replace(/_/g, " ");
  const numero = Number(intento.numero) || 1;
  const encabezado = fecha + " · " + etiqueta + (numero > 1 ? " · INTENTO " + numero : "");
  const ultimaColumna = Math.max(hoja.getLastColumn(), 1);
  const encabezados = hoja.getRange(1, 1, 1, ultimaColumna).getValues()[0];
  let columna = encabezados.indexOf(encabezado) + 1;
  if (!columna) { columna = ultimaColumna + 1; hoja.getRange(1, columna).setValue(encabezado); }
  const ultimaFila = hoja.getLastRow();
  let fila = 0;
  if (ultimaFila >= 2) {
    const nombres = hoja.getRange(2, 1, ultimaFila - 1, 1).getValues();
    const buscado = intento.nombre.toUpperCase();
    for (let i = 0; i < nombres.length; i++) if (String(nombres[i][0] || "").trim().toUpperCase() === buscado) { fila = i + 2; break; }
  }
  if (!fila) { fila = hoja.getLastRow() + 1; hoja.getRange(fila, 1).setValue(intento.nombre); }
  hoja.getRange(fila, columna).setValue(Math.round(calificacion));
}

/* ENTREGAS POR CAPTURA · MANUFACTURA AUTOMATIZADA
   La comparación visual genera una sugerencia. Una coincidencia queda pendiente
   de revisión docente antes de registrar el 0 definitivo. */
function claveEntregaManufactura_() { return "ENTREGA_CONFIG|MANUFACTURA"; }

function consultarEntregaManufactura_() {
  const texto = PropertiesService.getScriptProperties().getProperty(claveEntregaManufactura_());
  const config = texto ? JSON.parse(texto) : { abierta:false, actividad:"ACTIVIDAD_1", titulo:"Actividad 1" };
  return { ok:true, abierta:Boolean(config.abierta), actividad:config.actividad, titulo:config.titulo || "Actividad de Manufactura" };
}

function configurarEntregaManufactura_(data) {
  validarDocente_(data);
  const actividad = String(data.actividad || "ACTIVIDAD_1").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "_");
  const titulo = String(data.titulo || "Actividad de Manufactura").trim().slice(0, 120);
  const config = { abierta:Boolean(data.abierta), actividad:actividad, titulo:titulo, actualizada:new Date().toISOString() };
  PropertiesService.getScriptProperties().setProperty(claveEntregaManufactura_(), JSON.stringify(config));
  return { ok:true, config:config, mensaje:config.abierta ? "✅ Entrega habilitada." : "🔒 Entrega cerrada." };
}

function hojaEntregasManufactura_() {
  const libro = SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);
  let hoja = libro.getSheetByName("ENTREGAS_MANUFACTURA");
  if (!hoja) {
    hoja = libro.insertSheet("ENTREGAS_MANUFACTURA");
    hoja.appendRow(["ID","FECHA","NOMBRE","MATRICULA","ACTIVIDAD","ARCHIVO","HASH_EXACTO","HASH_VISUAL","SIMILITUD","COINCIDE_CON","ESTADO","CALIFICACION","OBSERVACION"]);
    hoja.setFrozenRows(1);
  }
  return hoja;
}

function carpetaEntregasManufactura_() {
  const propiedades = PropertiesService.getScriptProperties();
  const id = propiedades.getProperty("CARPETA_ENTREGAS_MANUFACTURA");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const carpeta = DriveApp.createFolder("IM3CB_ENTREGAS_MANUFACTURA");
  propiedades.setProperty("CARPETA_ENTREGAS_MANUFACTURA", carpeta.getId());
  return carpeta;
}

function distanciaHammingHex_(a, b) {
  a = String(a || "").toLowerCase(); b = String(b || "").toLowerCase();
  if (!a || a.length !== b.length) return 9999;
  let distancia = 0;
  for (let i=0; i<a.length; i++) {
    let valor = parseInt(a[i],16) ^ parseInt(b[i],16);
    while (valor) { distancia += valor & 1; valor >>= 1; }
  }
  return distancia;
}

function registrarEntregaManufactura_(data) {
  return conBloqueo_(function () {
    const config = consultarEntregaManufactura_();
    if (!config.abierta) return { ok:false, mensaje:"La entrega está cerrada por el docente." };
    const alumno = obtenerAlumno_(Object.assign({}, data, { curso:"MANUFACTURA", evaluacion:config.actividad }));
    const imagen = String(data.imagenBase64 || "");
    const coincidencia = imagen.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
    if (!coincidencia) return { ok:false, mensaje:"La captura no tiene un formato válido." };
    if (coincidencia[2].length > 2200000) return { ok:false, mensaje:"La captura es demasiado grande. Vuelve a seleccionarla para comprimirla." };
    const hoja = hojaEntregasManufactura_();
    const filas = hoja.getLastRow() > 1 ? hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues() : [];
    const yaEntrego = filas.some(function(f){ return String(f[3]).trim() === alumno.matricula && String(f[4]) === config.actividad; });
    if (yaEntrego) return { ok:false, mensaje:"Ya existe una entrega de esta matrícula para la actividad." };
    const hashExacto = String(data.hashExacto || "").toLowerCase();
    const hashVisual = String(data.hashVisual || "").toLowerCase();
    let mejor = null;
    filas.forEach(function(f) {
      if (String(f[4]) !== config.actividad) return;
      const exacta = hashExacto && hashExacto === String(f[6]).toLowerCase();
      const distancia = distanciaHammingHex_(hashVisual, f[7]);
      const porcentaje = exacta ? 100 : Math.max(0, Math.round((1 - distancia / (hashVisual.length * 4)) * 100));
      if (!mejor || porcentaje > mejor.porcentaje) mejor = { porcentaje:porcentaje, id:String(f[0]), nombre:String(f[2]), archivo:String(f[5]) };
    });
    const sospechosa = Boolean(mejor && mejor.porcentaje >= 88);
    const extension = coincidencia[1] === "jpeg" ? "jpg" : coincidencia[1];
    const idEntrega = Utilities.getUuid();
    const nombreSeguro = (alumno.matricula || alumno.nombre).replace(/[^a-zA-Z0-9_-]/g,"_");
    const blob = Utilities.newBlob(Utilities.base64Decode(coincidencia[2]), "image/" + coincidencia[1], config.actividad + "_" + nombreSeguro + "." + extension);
    const archivo = carpetaEntregasManufactura_().createFile(blob);
    const estado = sospechosa ? "REVISION_SIMILITUD" : "CALIFICADA";
    const calificacion = sospechosa ? "" : 1;
    const observacion = sospechosa ? "Posible similitud visual; requiere confirmación docente." : "Sin coincidencia visual relevante.";
    hoja.appendRow([idEntrega,new Date(),alumno.nombre,alumno.matricula,config.actividad,archivo.getUrl(),hashExacto,hashVisual,mejor ? mejor.porcentaje : 0,mejor ? mejor.id : "",estado,calificacion,observacion]);
    if (!sospechosa) guardarCalificacion_({nombre:alumno.nombre,matricula:alumno.matricula,curso:"MANUFACTURA",evaluacion:config.actividad,numero:1},1);
    return { ok:true, sospechosa:sospechosa, similitud:mejor ? mejor.porcentaje : 0, calificacionProvisional:sospechosa ? 0 : 1, mensaje:sospechosa ? "Entrega recibida y enviada a revisión docente por similitud visual." : "Entrega recibida. Calificación registrada: 1." };
  });
}

function listarEntregasManufactura_(data) {
  validarDocente_(data);
  const hoja = hojaEntregasManufactura_();
  if (hoja.getLastRow() < 2) return { ok:true, entregas:[] };
  const filas = hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues();
  const mapa = {}; filas.forEach(function(f){ mapa[String(f[0])] = f; });
  const entregas = filas.slice().reverse().map(function(f){
    const comparada = mapa[String(f[9])] || [];
    return { id:String(f[0]), fechaTexto:Utilities.formatDate(new Date(f[1]),ZONA_HORARIA,"dd/MM/yyyy HH:mm"), nombre:String(f[2]), matricula:String(f[3]), actividad:String(f[4]), archivo:String(f[5]), similitud:Number(f[8])||0, coincideCon:String(comparada[2]||""), archivoCoincidente:String(comparada[5]||""), estado:String(f[10]), calificacion:String(f[11]), observacion:String(f[12]) };
  });
  return { ok:true, entregas:entregas };
}

function resolverEntregaManufactura_(data) {
  validarDocente_(data);
  return conBloqueo_(function(){
    const hoja = hojaEntregasManufactura_();
    if (hoja.getLastRow() < 2) return {ok:false,mensaje:"Entrega no encontrada."};
    const ids = hoja.getRange(2,1,hoja.getLastRow()-1,1).getValues();
    let fila = 0; for(let i=0;i<ids.length;i++) if(String(ids[i][0])===String(data.id)){fila=i+2;break;}
    if (!fila) return {ok:false,mensaje:"Entrega no encontrada."};
    const datos = hoja.getRange(fila,1,1,13).getValues()[0];
    if (String(datos[10]) !== "REVISION_SIMILITUD") return {ok:false,mensaje:"Esta entrega ya fue resuelta."};
    const esCopia = String(data.decision) === "confirmar_copia";
    const calificacion = esCopia ? 0 : 1;
    hoja.getRange(fila,11,1,3).setValues([[esCopia ? "COPIA_CONFIRMADA" : "ORIGINAL_CONFIRMADA",calificacion,esCopia ? "El docente confirmó la coincidencia." : "El docente descartó la coincidencia automática."]]);
    guardarCalificacion_({nombre:String(datos[2]),matricula:String(datos[3]),curso:"MANUFACTURA",evaluacion:String(datos[4]),numero:1},calificacion);
    return {ok:true,mensaje:esCopia ? "Calificación 0 registrada tras confirmación docente." : "Calificación 1 registrada; coincidencia descartada."};
  });
}

/* ENTREGAS POR CAPTURA · INSTRUMENTACIÓN */
function claveEntregaInstrumentacion_(){return "ENTREGA_CONFIG|INSTRUMENTACION";}
function consultarEntregaInstrumentacion_(){const texto=PropertiesService.getScriptProperties().getProperty(claveEntregaInstrumentacion_());const config=texto?JSON.parse(texto):{abierta:false,actividad:"ACTIVIDAD_1",titulo:"Actividad 1"};return{ok:true,abierta:Boolean(config.abierta),actividad:config.actividad,titulo:config.titulo||"Actividad de Instrumentación"};}
function configurarEntregaInstrumentacion_(data){validarDocente_(data);const actividad=String(data.actividad||"ACTIVIDAD_1").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"_");const titulo=String(data.titulo||"Actividad de Instrumentación").trim().slice(0,120);const config={abierta:Boolean(data.abierta),actividad:actividad,titulo:titulo,actualizada:new Date().toISOString()};PropertiesService.getScriptProperties().setProperty(claveEntregaInstrumentacion_(),JSON.stringify(config));return{ok:true,config:config,mensaje:config.abierta?"✅ Entrega habilitada.":"🔒 Entrega cerrada."};}
function hojaEntregasInstrumentacion_(){const libro=SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);let hoja=libro.getSheetByName("ENTREGAS_INSTRUMENTACION");if(!hoja){hoja=libro.insertSheet("ENTREGAS_INSTRUMENTACION");hoja.appendRow(["ID","FECHA","NOMBRE","MATRICULA","ACTIVIDAD","ARCHIVO","HASH_EXACTO","HASH_VISUAL","SIMILITUD","COINCIDE_CON","ESTADO","CALIFICACION","OBSERVACION"]);hoja.setFrozenRows(1);}return hoja;}
function carpetaEntregasInstrumentacion_(){const propiedades=PropertiesService.getScriptProperties(),id=propiedades.getProperty("CARPETA_ENTREGAS_INSTRUMENTACION");if(id){try{return DriveApp.getFolderById(id);}catch(e){}}const carpeta=DriveApp.createFolder("IM3CB_ENTREGAS_INSTRUMENTACION");propiedades.setProperty("CARPETA_ENTREGAS_INSTRUMENTACION",carpeta.getId());return carpeta;}
function registrarEntregaInstrumentacion_(data){return conBloqueo_(function(){const config=consultarEntregaInstrumentacion_();if(!config.abierta)return{ok:false,mensaje:"La entrega está cerrada por el docente."};const alumno=obtenerAlumno_(Object.assign({},data,{curso:"INSTRUMENTACION",evaluacion:config.actividad})),imagen=String(data.imagenBase64||""),coincidencia=imagen.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);if(!coincidencia)return{ok:false,mensaje:"La captura no tiene un formato válido."};if(coincidencia[2].length>2200000)return{ok:false,mensaje:"La captura es demasiado grande. Vuelve a seleccionarla para comprimirla."};const hoja=hojaEntregasInstrumentacion_(),filas=hoja.getLastRow()>1?hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues():[];if(filas.some(function(f){return String(f[3]).trim()===alumno.matricula&&String(f[4])===config.actividad;}))return{ok:false,mensaje:"Ya existe una entrega de esta matrícula para la actividad."};const hashExacto=String(data.hashExacto||"").toLowerCase(),hashVisual=String(data.hashVisual||"").toLowerCase();let mejor=null;filas.forEach(function(f){if(String(f[4])!==config.actividad)return;const exacta=hashExacto&&hashExacto===String(f[6]).toLowerCase(),distancia=distanciaHammingHex_(hashVisual,f[7]),porcentaje=exacta?100:(hashVisual&&distancia!==9999?Math.max(0,Math.round((1-distancia/(hashVisual.length*4))*100)):0);if(!mejor||porcentaje>mejor.porcentaje)mejor={porcentaje:porcentaje,id:String(f[0]),nombre:String(f[2]),archivo:String(f[5])};});const sospechosa=Boolean(mejor&&mejor.porcentaje>=88),extension=coincidencia[1]==="jpeg"?"jpg":coincidencia[1],idEntrega=Utilities.getUuid(),nombreSeguro=(alumno.matricula||alumno.nombre).replace(/[^a-zA-Z0-9_-]/g,"_"),blob=Utilities.newBlob(Utilities.base64Decode(coincidencia[2]),"image/"+coincidencia[1],config.actividad+"_"+nombreSeguro+"."+extension),archivo=carpetaEntregasInstrumentacion_().createFile(blob),estado=sospechosa?"REVISION_SIMILITUD":"CALIFICADA",calificacion=sospechosa?"":1,observacion=sospechosa?"Posible similitud visual; requiere confirmación docente.":"Sin coincidencia visual relevante.";hoja.appendRow([idEntrega,new Date(),alumno.nombre,alumno.matricula,config.actividad,archivo.getUrl(),hashExacto,hashVisual,mejor?mejor.porcentaje:0,mejor?mejor.id:"",estado,calificacion,observacion]);if(!sospechosa)guardarCalificacion_({nombre:alumno.nombre,matricula:alumno.matricula,curso:"INSTRUMENTACION",evaluacion:config.actividad,numero:1},1);return{ok:true,sospechosa:sospechosa,similitud:mejor?mejor.porcentaje:0,calificacionProvisional:sospechosa?0:1,mensaje:sospechosa?"Entrega recibida y enviada a revisión docente por similitud visual.":"Entrega recibida. Calificación registrada: 1."};});}
function listarEntregasInstrumentacion_(data){validarDocente_(data);const hoja=hojaEntregasInstrumentacion_();if(hoja.getLastRow()<2)return{ok:true,entregas:[]};const filas=hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues(),mapa={};filas.forEach(function(f){mapa[String(f[0])]=f;});return{ok:true,entregas:filas.slice().reverse().map(function(f){const comparada=mapa[String(f[9])]||[];return{id:String(f[0]),fechaTexto:Utilities.formatDate(new Date(f[1]),ZONA_HORARIA,"dd/MM/yyyy HH:mm"),nombre:String(f[2]),matricula:String(f[3]),actividad:String(f[4]),archivo:String(f[5]),similitud:Number(f[8])||0,coincideCon:String(comparada[2]||""),archivoCoincidente:String(comparada[5]||""),estado:String(f[10]),calificacion:String(f[11]),observacion:String(f[12])};})};}
function resolverEntregaInstrumentacion_(data){validarDocente_(data);return conBloqueo_(function(){const hoja=hojaEntregasInstrumentacion_();if(hoja.getLastRow()<2)return{ok:false,mensaje:"Entrega no encontrada."};const ids=hoja.getRange(2,1,hoja.getLastRow()-1,1).getValues();let fila=0;for(let i=0;i<ids.length;i++)if(String(ids[i][0])===String(data.id)){fila=i+2;break;}if(!fila)return{ok:false,mensaje:"Entrega no encontrada."};const datos=hoja.getRange(fila,1,1,13).getValues()[0];if(String(datos[10])!=="REVISION_SIMILITUD")return{ok:false,mensaje:"Esta entrega ya fue resuelta."};const esCopia=String(data.decision)==="confirmar_copia",calificacion=esCopia?0:1;hoja.getRange(fila,11,1,3).setValues([[esCopia?"COPIA_CONFIRMADA":"ORIGINAL_CONFIRMADA",calificacion,esCopia?"El docente confirmó la coincidencia.":"El docente descartó la coincidencia automática."]]);guardarCalificacion_({nombre:String(datos[2]),matricula:String(datos[3]),curso:"INSTRUMENTACION",evaluacion:String(datos[4]),numero:1},calificacion);return{ok:true,mensaje:esCopia?"Calificación 0 registrada tras confirmación docente.":"Calificación 1 registrada; coincidencia descartada."};});}

/* ENTREGAS POR CAPTURA · DIBUJO ASISTIDO POR COMPUTADORA */
function claveEntregaCAD_(){return "ENTREGA_CONFIG|CAD";}
function consultarEntregaCAD_(){const texto=PropertiesService.getScriptProperties().getProperty(claveEntregaCAD_());const config=texto?JSON.parse(texto):{abierta:false,actividad:"ACTIVIDAD_1",titulo:"Actividad 1"};return{ok:true,abierta:Boolean(config.abierta),actividad:config.actividad,titulo:config.titulo||"Actividad de CAD"};}
function configurarEntregaCAD_(data){validarDocente_(data);const actividad=String(data.actividad||"ACTIVIDAD_1").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"_"),titulo=String(data.titulo||"Actividad de CAD").trim().slice(0,120),config={abierta:Boolean(data.abierta),actividad:actividad,titulo:titulo,actualizada:new Date().toISOString()};PropertiesService.getScriptProperties().setProperty(claveEntregaCAD_(),JSON.stringify(config));return{ok:true,config:config,mensaje:config.abierta?"✅ Entrega de CAD habilitada.":"🔒 Entrega de CAD cerrada."};}
function hojaEntregasCAD_(){const libro=SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);let hoja=libro.getSheetByName("ENTREGAS_CAD");if(!hoja){hoja=libro.insertSheet("ENTREGAS_CAD");hoja.appendRow(["ID","FECHA","NOMBRE","MATRICULA","ACTIVIDAD","ARCHIVO","HASH_EXACTO","HASH_VISUAL","SIMILITUD","COINCIDE_CON","ESTADO","CALIFICACION","OBSERVACION"]);hoja.setFrozenRows(1);}return hoja;}
function carpetaEntregasCAD_(){const propiedades=PropertiesService.getScriptProperties(),id=propiedades.getProperty("CARPETA_ENTREGAS_CAD");if(id){try{return DriveApp.getFolderById(id);}catch(e){}}const carpeta=DriveApp.createFolder("IM3CB_ENTREGAS_CAD");propiedades.setProperty("CARPETA_ENTREGAS_CAD",carpeta.getId());return carpeta;}
function registrarEntregaCAD_(data){return conBloqueo_(function(){const config=consultarEntregaCAD_();if(!config.abierta)return{ok:false,mensaje:"La entrega está cerrada por el docente."};const alumno=obtenerAlumno_(Object.assign({},data,{curso:"CAD",evaluacion:config.actividad})),imagen=String(data.imagenBase64||""),coincidencia=imagen.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);if(!coincidencia)return{ok:false,mensaje:"La captura no tiene un formato válido."};if(coincidencia[2].length>2200000)return{ok:false,mensaje:"La captura es demasiado grande. Vuelve a seleccionarla para comprimirla."};const hoja=hojaEntregasCAD_(),filas=hoja.getLastRow()>1?hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues():[];if(filas.some(function(f){return String(f[3]).trim()===alumno.matricula&&String(f[4])===config.actividad;}))return{ok:false,mensaje:"Ya existe una entrega de esta matrícula para la actividad."};const hashExacto=String(data.hashExacto||"").toLowerCase(),hashVisual=String(data.hashVisual||"").toLowerCase();let mejor=null;filas.forEach(function(f){if(String(f[4])!==config.actividad)return;const exacta=hashExacto&&hashExacto===String(f[6]).toLowerCase(),distancia=distanciaHammingHex_(hashVisual,f[7]),porcentaje=exacta?100:(hashVisual&&distancia!==9999?Math.max(0,Math.round((1-distancia/(hashVisual.length*4))*100)):0);if(!mejor||porcentaje>mejor.porcentaje)mejor={porcentaje:porcentaje,id:String(f[0]),nombre:String(f[2]),archivo:String(f[5])};});const sospechosa=Boolean(mejor&&mejor.porcentaje>=88),extension=coincidencia[1]==="jpeg"?"jpg":coincidencia[1],idEntrega=Utilities.getUuid(),nombreSeguro=(alumno.matricula||alumno.nombre).replace(/[^a-zA-Z0-9_-]/g,"_"),blob=Utilities.newBlob(Utilities.base64Decode(coincidencia[2]),"image/"+coincidencia[1],config.actividad+"_"+nombreSeguro+"."+extension),archivo=carpetaEntregasCAD_().createFile(blob),estado=sospechosa?"REVISION_SIMILITUD":"CALIFICADA",calificacion=sospechosa?"":1,observacion=sospechosa?"Posible similitud visual; requiere confirmación docente.":"Sin coincidencia visual relevante.";hoja.appendRow([idEntrega,new Date(),alumno.nombre,alumno.matricula,config.actividad,archivo.getUrl(),hashExacto,hashVisual,mejor?mejor.porcentaje:0,mejor?mejor.id:"",estado,calificacion,observacion]);if(!sospechosa)guardarCalificacion_({nombre:alumno.nombre,matricula:alumno.matricula,curso:"CAD",evaluacion:config.actividad,numero:1},1);return{ok:true,sospechosa:sospechosa,similitud:mejor?mejor.porcentaje:0,calificacionProvisional:sospechosa?0:1,mensaje:sospechosa?"Entrega recibida y enviada a revisión docente por similitud visual.":"Entrega recibida. Calificación registrada: 1."};});}
function listarEntregasCAD_(data){validarDocente_(data);const hoja=hojaEntregasCAD_();if(hoja.getLastRow()<2)return{ok:true,entregas:[]};const filas=hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues(),mapa={};filas.forEach(function(f){mapa[String(f[0])]=f;});return{ok:true,entregas:filas.slice().reverse().map(function(f){const comparada=mapa[String(f[9])]||[];return{id:String(f[0]),fechaTexto:Utilities.formatDate(new Date(f[1]),ZONA_HORARIA,"dd/MM/yyyy HH:mm"),nombre:String(f[2]),matricula:String(f[3]),actividad:String(f[4]),archivo:String(f[5]),similitud:Number(f[8])||0,coincideCon:String(comparada[2]||""),archivoCoincidente:String(comparada[5]||""),estado:String(f[10]),calificacion:String(f[11]),observacion:String(f[12])};})};}
function resolverEntregaCAD_(data){validarDocente_(data);return conBloqueo_(function(){const hoja=hojaEntregasCAD_();if(hoja.getLastRow()<2)return{ok:false,mensaje:"Entrega no encontrada."};const ids=hoja.getRange(2,1,hoja.getLastRow()-1,1).getValues();let fila=0;for(let i=0;i<ids.length;i++)if(String(ids[i][0])===String(data.id)){fila=i+2;break;}if(!fila)return{ok:false,mensaje:"Entrega no encontrada."};const datos=hoja.getRange(fila,1,1,13).getValues()[0];if(String(datos[10])!=="REVISION_SIMILITUD")return{ok:false,mensaje:"Esta entrega ya fue resuelta."};const esCopia=String(data.decision)==="confirmar_copia",calificacion=esCopia?0:1;hoja.getRange(fila,11,1,3).setValues([[esCopia?"COPIA_CONFIRMADA":"ORIGINAL_CONFIRMADA",calificacion,esCopia?"El docente confirmó la coincidencia.":"El docente descartó la coincidencia automática."]]);guardarCalificacion_({nombre:String(datos[2]),matricula:String(datos[3]),curso:"CAD",evaluacion:String(datos[4]),numero:1},calificacion);return{ok:true,mensaje:esCopia?"Calificación 0 registrada tras confirmación docente.":"Calificación 1 registrada; coincidencia descartada."};});}

/* VISIBILIDAD DOCENTE · PROBLEMA DE RED DE TUBERÍAS */
function consultarProblemaTuberias_(){const texto=PropertiesService.getScriptProperties().getProperty("ACTIVIDAD_VISIBLE|PROBLEMA_TUBERIAS_1"),config=texto?JSON.parse(texto):{visible:false};return{ok:true,visible:Boolean(config.visible),actualizada:config.actualizada||""};}
function configurarProblemaTuberias_(data){validarDocente_(data);const config={visible:Boolean(data.visible),actualizada:new Date().toISOString()};PropertiesService.getScriptProperties().setProperty("ACTIVIDAD_VISIBLE|PROBLEMA_TUBERIAS_1",JSON.stringify(config));return{ok:true,visible:config.visible,mensaje:config.visible?"✅ Problema de tuberías publicado para todos los alumnos.":"🔒 Problema de tuberías oculto para los alumnos."};}

/* MENSAJERÍA PRIVADA IM3CB · ESTUDIANTE ↔ DOCENTE */
function hojaMensajes_(){
  const libro=SpreadsheetApp.openById(ID_HOJA_CALIFICACIONES);
  let hoja=libro.getSheetByName("MENSAJES_IM3CB");
  if(!hoja){
    hoja=libro.insertSheet("MENSAJES_IM3CB");
    hoja.appendRow(["ID","FECHA","MATRICULA","NOMBRE","GRUPO","CURSO","AUTOR","MENSAJE","LEIDO_DOCENTE","LEIDO_ALUMNO"]);
    hoja.setFrozenRows(1);
  }
  return hoja;
}
function identidadMensaje_(data){
  const matricula=String(data.matricula||"").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"").slice(0,40);
  const nombre=String(data.nombre||"").trim().replace(/\s+/g," ").slice(0,100);
  const grupo=String(data.grupo||"").trim().toUpperCase().slice(0,30);
  const curso=String(data.curso||"GENERAL").trim().toUpperCase().slice(0,60);
  if(!matricula||!nombre)throw new Error("Registra primero tu nombre y matrícula en el pase de lista.");
  return{matricula:matricula,nombre:nombre,grupo:grupo,curso:curso};
}
function textoMensaje_(valor){
  const texto=String(valor||"").trim().replace(/\r\n/g,"\n");
  if(!texto)throw new Error("Escribe un mensaje.");
  if(texto.length>800)throw new Error("El mensaje no puede superar 800 caracteres.");
  return/^[=+\-@]/.test(texto)?"'"+texto:texto;
}
function mensajeParaCliente_(fila){
  return{id:String(fila[0]),fecha:new Date(fila[1]).toISOString(),fechaTexto:Utilities.formatDate(new Date(fila[1]),ZONA_HORARIA,"dd/MM/yyyy HH:mm"),matricula:String(fila[2]),nombre:String(fila[3]),grupo:String(fila[4]),curso:String(fila[5]),autor:String(fila[6]),texto:String(fila[7]).replace(/^'(?=[=+\-@])/,'')};
}
function enviarMensaje_(data){
  const autor=String(data.autor||"alumno").toLowerCase()==="docente"?"docente":"alumno";
  if(autor==="docente")validarDocente_(data);
  const identidad=identidadMensaje_(data),texto=textoMensaje_(data.texto),cache=CacheService.getScriptCache(),clave="MSG|"+autor+"|"+identidad.matricula;
  if(cache.get(clave))throw new Error("Espera unos segundos antes de enviar otro mensaje.");
  cache.put(clave,"1",2);
  return conBloqueo_(function(){
    hojaMensajes_().appendRow([Utilities.getUuid(),new Date(),identidad.matricula,identidad.nombre,identidad.grupo,identidad.curso,autor,texto,autor==="docente",autor==="alumno"]);
    return{ok:true,mensaje:"Mensaje enviado.",fechaTexto:Utilities.formatDate(new Date(),ZONA_HORARIA,"dd/MM/yyyy HH:mm")};
  });
}
function listarMensajesAlumno_(data){
  const identidad=identidadMensaje_(data),hoja=hojaMensajes_();
  if(hoja.getLastRow()<2)return{ok:true,mensajes:[],noLeidos:0};
  const filas=hoja.getRange(2,1,hoja.getLastRow()-1,10).getValues(),mensajes=[];
  filas.forEach(function(f,i){if(String(f[2]).toUpperCase()===identidad.matricula){mensajes.push(mensajeParaCliente_(f));if(String(f[6])==="docente"&&f[9]!==true)hoja.getRange(i+2,10).setValue(true);}});
  return{ok:true,mensajes:mensajes.slice(-200)};
}
function listarConversacionesDocente_(data){
  validarDocente_(data);const hoja=hojaMensajes_();
  if(hoja.getLastRow()<2)return{ok:true,conversaciones:[],noLeidos:0};
  const filas=hoja.getRange(2,1,hoja.getLastRow()-1,10).getValues(),mapa={};
  let total=0;
  filas.forEach(function(f){const matricula=String(f[2]),actual=mapa[matricula]||{matricula:matricula,nombre:String(f[3]),grupo:String(f[4]),curso:String(f[5]),ultimo:"",fecha:"",noLeidos:0};actual.nombre=String(f[3])||actual.nombre;actual.grupo=String(f[4])||actual.grupo;actual.curso=String(f[5])||actual.curso;actual.ultimo=String(f[7]).replace(/^'(?=[=+\-@])/,'');actual.fecha=new Date(f[1]).toISOString();actual.fechaTexto=Utilities.formatDate(new Date(f[1]),ZONA_HORARIA,"dd/MM HH:mm");if(String(f[6])==="alumno"&&f[8]!==true){actual.noLeidos++;total++;}mapa[matricula]=actual;});
  const conversaciones=Object.keys(mapa).map(function(k){return mapa[k];}).sort(function(a,b){return b.fecha.localeCompare(a.fecha);});
  return{ok:true,conversaciones:conversaciones,noLeidos:total};
}
function listarMensajesDocente_(data){
  validarDocente_(data);const matricula=String(data.matricula||"").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"");if(!matricula)throw new Error("Selecciona una conversación.");const hoja=hojaMensajes_();
  if(hoja.getLastRow()<2)return{ok:true,mensajes:[]};
  const filas=hoja.getRange(2,1,hoja.getLastRow()-1,10).getValues(),mensajes=[];
  filas.forEach(function(f,i){if(String(f[2]).toUpperCase()===matricula){mensajes.push(mensajeParaCliente_(f));if(String(f[6])==="alumno"&&f[8]!==true)hoja.getRange(i+2,9).setValue(true);}});
  return{ok:true,mensajes:mensajes.slice(-200)};
}

function obtenerAlumno_(data) {
  const nombre = String(data.nombre || "").trim();
  const matricula = String(data.matricula || "").trim();
  const curso = String(data.curso || "").trim().toUpperCase();
  const evaluacion = String(data.evaluacion || "DIAGNOSTICA").trim().toUpperCase();
  if (!nombre || !curso) throw new Error("Faltan el nombre o la materia.");
  return { nombre: nombre, matricula: matricula, curso: curso, evaluacion: evaluacion };
}

function crearClaveDiagnostico_(alumno) {
  const identificador = alumno.matricula || alumno.nombre.toUpperCase();
  return ["DIAGNOSTICO", alumno.curso, alumno.evaluacion, identificador].join("|");
}

function respuestaJSON_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}

/* Actividades independientes: CAD y Manufactura pueden tener varias entregas abiertas. */
function actividadesEntrega_(curso) {
  const propiedades = PropertiesService.getScriptProperties();
  const clave = "ENTREGA_ACTIVIDADES_V2|" + curso;
  const guardadas = propiedades.getProperty(clave);
  if (guardadas) return JSON.parse(guardadas);
  const anterior = propiedades.getProperty("ENTREGA_CONFIG|" + curso);
  if (!anterior) return {};
  const config = JSON.parse(anterior);
  return config.actividad ? { [config.actividad]: { actividad:config.actividad, titulo:config.titulo, abierta:Boolean(config.abierta), formatos:["imagen"] } } : {};
}
function consultarActividadesEntrega_(curso) {
  const actividades = Object.keys(actividadesEntrega_(curso)).map(function(id){ return actividadesEntrega_(curso)[id]; });
  return { ok:true, actividades:actividades, abiertas:actividades.filter(function(a){return a.abierta;}) };
}
function configurarActividadEntrega_(curso, data) {
  validarDocente_(data);
  const id = String(data.actividad || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"_");
  if (!id) return {ok:false,mensaje:"Escribe un identificador para la actividad."};
  const formatos = Array.isArray(data.formatos) ? data.formatos.filter(function(x){return x === "imagen" || x === "pdf";}) : ["imagen"];
  if (!formatos.length) return {ok:false,mensaje:"Selecciona imagen, PDF o ambos."};
  const mapa = actividadesEntrega_(curso);
  mapa[id] = {actividad:id,titulo:String(data.titulo || mapa[id] && mapa[id].titulo || id).trim().slice(0,120),abierta:Boolean(data.abierta),formatos:formatos,actualizada:new Date().toISOString()};
  PropertiesService.getScriptProperties().setProperty("ENTREGA_ACTIVIDADES_V2|"+curso,JSON.stringify(mapa));
  return {ok:true,config:mapa[id],mensaje:mapa[id].abierta?"✅ Actividad habilitada.":"🔒 Actividad cerrada."};
}
function hashBytesEntrega_(bytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,bytes).map(function(x){return (x<0?x+256:x).toString(16).padStart(2,"0");}).join("");
}
function registrarActividadEntrega_(curso,data) {
  return conBloqueo_(function(){
    const mapa=actividadesEntrega_(curso),id=String(data.actividad||"").trim().toUpperCase(),config=mapa[id];
    if (!config || !config.abierta) return {ok:false,mensaje:"Esta actividad no está habilitada."};
    const alumno=obtenerAlumno_(Object.assign({},data,{curso:curso,evaluacion:id}));
    const contenido=String(data.archivoBase64||data.imagenBase64||"");
    const match=contenido.match(/^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
    if (!match || match[2].length>2700000) return {ok:false,mensaje:"Archivo inválido o mayor de 2 MB."};
    const mime=match[1],formato=mime==="application/pdf"?"pdf":"imagen";
    if (config.formatos.indexOf(formato)<0) return {ok:false,mensaje:"El docente no habilitó este tipo de archivo."};
    const bytes=Utilities.base64Decode(match[2]);
    if (bytes.length>2000000) return {ok:false,mensaje:"El archivo supera 2 MB."};
    if (formato==="pdf" && !(bytes[0]===37&&bytes[1]===80&&bytes[2]===68&&bytes[3]===70)) return {ok:false,mensaje:"El archivo no es un PDF válido."};
    const hoja=curso==="CAD"?hojaEntregasCAD_():hojaEntregasManufactura_(),carpeta=curso==="CAD"?carpetaEntregasCAD_():carpetaEntregasManufactura_();
    const filas=hoja.getLastRow()>1?hoja.getRange(2,1,hoja.getLastRow()-1,13).getValues():[];
    if (filas.some(function(f){return String(f[3]).trim()===alumno.matricula&&String(f[4])===id;})) return {ok:false,mensaje:"Ya entregaste esta actividad. Cada actividad admite una entrega por alumno."};
    const hashExacto=hashBytesEntrega_(bytes),hashVisual=formato==="imagen"?String(data.hashVisual||"").toLowerCase():"";
    let mejor=null;
    filas.forEach(function(f){
      if (String(f[4])!==id || String(f[3]).trim()===alumno.matricula) return;
      const exacta=hashExacto===String(f[6]).toLowerCase(),distancia=distanciaHammingHex_(hashVisual,f[7]);
      const porcentaje=exacta?100:(hashVisual&&distancia!==9999?Math.max(0,Math.round((1-distancia/(hashVisual.length*4))*100)):0);
      if (!mejor||porcentaje>mejor.porcentaje) mejor={porcentaje:porcentaje,id:String(f[0])};
    });
    const sospechosa=Boolean(mejor&&mejor.porcentaje>=88),extension=mime==="application/pdf"?"pdf":mime.split("/")[1],nombreSeguro=(alumno.matricula||alumno.nombre).replace(/[^a-zA-Z0-9_-]/g,"_");
    const archivo=carpeta.createFile(Utilities.newBlob(bytes,mime,id+"_"+nombreSeguro+"."+extension));
    hoja.appendRow([Utilities.getUuid(),new Date(),alumno.nombre,alumno.matricula,id,archivo.getUrl(),hashExacto,hashVisual,mejor?mejor.porcentaje:0,mejor?mejor.id:"",sospechosa?"REVISION_SIMILITUD":"CALIFICADA",sospechosa?"":1,sospechosa?"Posible coincidencia; requiere revisión docente.":"Sin coincidencia detectada automáticamente."]);
    if (!sospechosa) guardarCalificacion_({nombre:alumno.nombre,matricula:alumno.matricula,curso:curso,evaluacion:id,numero:1},1);
    return {ok:true,sospechosa:sospechosa,similitud:mejor?mejor.porcentaje:0,mensaje:sospechosa?"Entrega recibida. Coincidencia pendiente de revisión docente; no se asignó 0 automáticamente.":"Entrega recibida. Calificación registrada: 1."};
  });
}

/** Prueba manual de autorización para el sistema de entregas. No crea ni modifica archivos. */
function autorizarDriveEntregas() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ["https://www.googleapis.com/auth/drive"]);
}
