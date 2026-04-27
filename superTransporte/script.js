/* =============================================
   KIAI TRANSPORTE - Lógica de Sistema Completa
   ============================================= */
   

// 1. BASE DE DATOS Y ESTADO (PERSISTENCIA)
let db_usuarios = JSON.parse(localStorage.getItem('kiai_users')) || [];

// PERSISTENCIA DE DATOS OPERATIVOS
let VIAJEROS_DATOS = JSON.parse(localStorage.getItem('kiai_viajeros')) || [
    { nombre: "Juan Pérez", cedula: "10203040", celular: "3101234567", destino: "Medellín", valor: 85000 },
    { nombre: "María López", cedula: "52888999", celular: "3159876543", destino: "Pasto", valor: 62000 }
];

let VEHICULOS_DATOS = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [
    { placa: "SAK315", modelo: "2024", estado: "Autorizado" },
    { placa: "SKL041", modelo: "2022", estado: "Autorizado" }
];

let CONDUCTORES_DATOS = JSON.parse(localStorage.getItem('kiai_conductores')) || [
    { nombre: "Carlos Mario Restrepo", cedula: "1000089212", placa: "SAK315", estado: "Vigente" },
    { nombre: "Andrés Felipe Jaramillo", cedula: "1000101300", placa: "SKL041", estado: "Vigente" }
];

// Debe estar al principio de tu script.js
let PASAJEROS_DATOS = JSON.parse(localStorage.getItem('kiai_pasajeros')) || [];

let DESPACHOS_DATOS = JSON.parse(localStorage.getItem('kiai_despachos')) || [];

// NUEVA PERSISTENCIA: HISTORIAL MENSUAL
let HISTORIAL_MENSUAL = JSON.parse(localStorage.getItem('kiai_historial')) || {};

const DATA_SISTEMA = {
    proveedor: "KIAI SAS",
    nit: "901337751",
    pass: "Proveedor15+",
    vigilado_nit: "809006245",
    placas: ["SAK315", "SKL041", "SAK624", "SMR018"],
    conductores: ["1000089212", "1000101300", "1000116622", "1000119750"],
    token: "21bfa0b6-c9ad-4735-930b-fa2ee84a5149"
};

const USUARIO_MAESTRO = { 
    nit: DATA_SISTEMA.nit, 
    pass: DATA_SISTEMA.pass, 
    rol: "admin",
    cel: "3000000000" 
};

// Inicializar usuario maestro si la DB está vacía
if(db_usuarios.length === 0) { 
    db_usuarios.push(USUARIO_MAESTRO); 
    localStorage.setItem('kiai_users', JSON.stringify(db_usuarios)); 
}

// Perfil seleccionado globalmente (Admin por defecto)
let perfilSeleccionado = 'admin';

window.seleccionarPerfil = function(rol) {
    perfilSeleccionado = rol;
    document.querySelectorAll('.role-option').forEach(opt => opt.classList.remove('active'));
    document.getElementById(`opt-${rol}`).classList.add('active');
};

// =============================================
// LÓGICA DE CIERRE AUTOMÁTICO (EL "CENTINELA")
// =============================================
const fechaHoy = new Date();
const mesActualKey = `${fechaHoy.getFullYear()}-${(fechaHoy.getMonth() + 1).toString().padStart(2, '0')}`;

function verificarCierreMensualAutomatico() {
    const ultimoMesActivo = localStorage.getItem('kiai_ultimo_mes_activo');

    if (ultimoMesActivo && ultimoMesActivo !== mesActualKey) {
        HISTORIAL_MENSUAL[ultimoMesActivo] = {
            tiquetes: VIAJEROS_DATOS.length,
            vehiculos: VEHICULOS_DATOS.length,
            conductores: CONDUCTORES_DATOS.length
        };
        localStorage.setItem('kiai_historial', JSON.stringify(HISTORIAL_MENSUAL));

        VIAJEROS_DATOS = [];
        VEHICULOS_DATOS = [];
        CONDUCTORES_DATOS = [];
        DESPACHOS_DATOS = [];

        localStorage.setItem('kiai_viajeros', JSON.stringify([]));
        localStorage.setItem('kiai_vehiculos', JSON.stringify([]));
        localStorage.setItem('kiai_conductores', JSON.stringify([]));
        localStorage.setItem('kiai_despachos', JSON.stringify([]));
    }
    localStorage.setItem('kiai_ultimo_mes_activo', mesActualKey);
}
verificarCierreMensualAutomatico();

// 2. CONFIGURACIÓN DE MÓDULOS (MENÚ) - ¡TODOS MANTENIDOS!
const CONFIG_MENU = [
    { id: 'inicio', nombre: 'Inicio', icono: 'ph-house', sub: [{ n: 'Dashboard', d: 'Vista general del sistema.' }] },
    { id: 'usuarios', nombre: 'Usuarios', icono: 'ph-users-three', sub: [{ n: 'Gestión de Pasajeros', d: 'Administración de tiquetes.' }, { n: 'Roles', d: 'Permisos del sistema.' }] },
    { id: 'despachos', nombre: 'Despachos', icono: 'ph-paper-plane-tilt', sub: [{ n: 'Gestión de Despachos', d: 'Salidas de vehículos.' }, { n: 'Vehículos', d: 'Placas SICOV.' }, { n: 'Conductores', d: 'Licencias.' }] },
    { id: 'novedades', nombre: 'Novedades', icono: 'ph-warning-circle', sub: [{ n: 'Novedad Tipo 1', d: 'Reportes operativos.' }, { n: 'Novedad Tipo 2', d: 'Contingencias.' }] },
    { id: 'mantenimiento', nombre: 'Mantenimiento', icono: 'ph-wrench', sub: [{ n: 'Preventivo', d: 'Revisiones.' }, { n: 'Protocolo Alistamiento', d: 'Revisión diaria.' }] },
    { id: 'parametricas', nombre: 'Paramétricas', icono: 'ph-list-numbers', sub: [{ n: 'Terminales', d: 'Lista nacional.' }, { n: 'Rutas', d: 'Trayectos.' }] }
];

// 3. LÓGICA DE INTERFAZ Y NAVEGACIÓN
window.cargarMenu = function() {
    const nav = document.getElementById('sidebar-nav');
    if(!nav) return;

    // Obtener el rol actual de la sesión
    const rolActual = document.getElementById('display-rol').innerText.toLowerCase();

    nav.innerHTML = CONFIG_MENU.map(mod => {
        // Si es despachador, ocultamos módulos que no son de Ventas y Despachos
        if (rolActual === 'despachador' && (mod.id === 'novedades' || mod.id === 'mantenimiento' || mod.id === 'parametricas')) {
            return '';
        }

        return `
            <div class="nav-group" id="group-${mod.id}">
                <div class="nav-item-main" onclick="toggleAcordeon('${mod.id}')">
                    <i class="ph ${mod.icono}"></i>
                    <span>${mod.nombre}</span>
                    <i class="ph ph-caret-down arrow-icon"></i>
                </div>
                <ul class="sub-menu">
                    ${mod.sub.map(s => {
                        // Despachador no puede ver el submenú de Roles
                        if (rolActual === 'despachador' && s.n === 'Roles') return '';
                        return `<li class="sub-item" onclick="verSubmodulo('${mod.id}', '${s.n}')">${s.n}</li>`;
                    }).join('')}
                </ul>
            </div>
        `;
    }).join('');
};

window.toggleAcordeon = function(id) {
    document.querySelectorAll('.nav-group').forEach(g => {
        if(g.id === `group-${id}`) g.classList.toggle('open');
        else g.classList.remove('open');
    });
};

window.verSubmodulo = function(modId, subNombre, vieneDelDashboard = false) {
    const titleElem = document.getElementById('view-title');
    if(titleElem) {
        if(vieneDelDashboard) {
            titleElem.innerHTML = `<div style="display: flex; align-items: center; gap: 15px;">
                <i class="ph ph-arrow-left" onclick="verSubmodulo('inicio', 'Dashboard')" style="cursor: pointer; background: #f0f0f0; padding: 8px; border-radius: 50%; color: #EF7B18;"></i>
                <span>${subNombre}</span></div>`;
        } else { titleElem.innerText = subNombre; }
    }

    let htmlContent = "";

   if (subNombre === 'Dashboard') {
    // 1. Cargamos los datos reales justo antes de mostrar las tarjetas
    const totalPasajeros = (JSON.parse(localStorage.getItem('kiai_pasajeros')) || []).length;
    const totalVehiculos = (JSON.parse(localStorage.getItem('kiai_vehiculos')) || []).length;
    const totalConductores = (JSON.parse(localStorage.getItem('kiai_conductores')) || []).length;

    htmlContent = `
    <div class="card" style="margin-top: 15px;">
        <div id="stats-container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
            ${renderCards(totalPasajeros, totalVehiculos, totalConductores)}
        </div>`;
}
  else if (subNombre === 'Gestión de Pasajeros') {
    // 1. Cargamos usando una llave consistente: 'kiai_pasajeros'
    let PASAJEROS_DATOS = JSON.parse(localStorage.getItem('kiai_pasajeros')) || [];

    htmlContent = `
   <div class="card" style="margin-top: 15px;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="margin:0;">Listado de Viajeros</h3>
        <button onclick="abrirModalPasajero()" 
                style="background: #EF7B18; color: white; border: none; padding: 10px 20px; 
                       border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 0.9rem;">
            + NUEVO PASAJERO
        </button>
    </div>
<div style="margin-bottom: 20px; display: flex; align-items: center;">
    <div style="position: relative; width: 100%; max-width: 400px;">
        <input type="text" id="buscadorPasajero" oninput="filtrarPasajeros()" 
               placeholder="🔍 Buscar por nombre o destino..." 
               style="padding: 10px 15px 10px 35px; border-radius: 8px; border: 1px solid #e2e8f0; width: 100%; font-size: 0.9rem; outline: none; transition: border 0.3s;">
    </div>
</div>
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                        <th style="padding: 12px; text-align: left;">NOMBRE VIAJERO</th>
                        <th style="padding: 12px; text-align: left;">IDENTIFICACIÓN</th>
                        <th style="padding: 12px; text-align: left;">CELULAR</th>
                        <th style="padding: 12px; text-align: left;">VEHÍCULO</th>
                        <th style="padding: 12px; text-align: left;">DESTINO</th>
                        <th style="padding: 12px; text-align: center;">ASIENTO</th>
                        <th style="padding: 12px; text-align: left;">valor</th>
                        <th style="padding: 12px; text-align: center;">ACCIONES</th>
                    </tr>
                </thead>
                <tbody id="tabla-pasajeros-body">
                    ${PASAJEROS_DATOS.length === 0 
                        ? '<tr><td colspan="7" style="text-align:center; padding:20px; color:gray;">No hay pasajeros registrados</td></tr>' 
                        : PASAJEROS_DATOS.map((p, index) => `
                        <tr style="border-bottom: 1px solid #edf2f7;">
                            <td style="padding: 12px;"><strong>${p.nombre}</strong></td>
                            <td style="padding: 12px;">${p.cedula}</td>
                            <td style="padding: 12px;">${p.celular || 'N/A'}</td>
                            <td style="padding: 12px; font-weight: bold; color: #EF7B18;">${p.placa || 'Sin asignar'}</td>
                            <td style="padding: 12px;">${p.destino}</td>
                            <td style="text-align: center; font-weight: bold; color: #EF7B18;">${p.asiento}</td>
                            <td style="font-weight: bold; color: #EF7B18;">$${p.valor}</td>
                            <td style="padding: 12px; text-align: center;">
                                <button onclick="eliminarPasajero(${index})" 
                                 style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                                        🗑️
                                    </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>`;
}

// ... arriba de esto estarán los otros "else if" (como Pasajeros, etc.)

    else if (subNombre === 'Roles') {
        let usuarios = JSON.parse(localStorage.getItem('kiai_users')) || [];

        htmlContent = `
        <div class="card" style="margin-top: 15px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap;">
            <h3 style="margin:0;">Control de Accesos y Roles</h3>
            
            <div style="display: flex; gap: 10px;">
                    <button onclick="exportarSistemaCompleto()" style="background: #2563eb; color: white; border: none; padding: 8px 15px; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
                        <i class="ph ph-export"></i> Exportar Todo
                    </button>
                    <button onclick="document.getElementById('input-import-todo').click()" style="background: #16a34a; color: white; border: none; padding: 8px 15px; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
                        <i class="ph ph-import"></i> Importar Todo
                    </button>
                    <input type="file" id="input-import-todo" style="display:none" accept=".json" onchange="importarSistemaCompleto(event)">

                    <button onclick="abrirModalGeneral('modal-nuevo-trabajador')" 
                            style="background: #EF7B18; color: white; border: none; padding: 8px 20px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        + NUEVO TRABAJADOR
                    </button>
                </div>
            </div>

            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 12px; text-align: left;">Nombre Completo</th>
                            <th style="padding: 12px; text-align: left;">USUARIO (NIT)</th>
                            <th style="padding: 12px; text-align: left;">ROL</th>
                            <th style="padding: 12px; text-align: left;">ACCESO</th>
                            <th style="padding: 12px; text-align: center;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${usuarios.map((user) => `
                            <tr style="border-bottom: 1px solid #edf2f7;">
                                <td style="padding: 12px; text-align: left;">${user.nombre || 'Nombre no registrado'}</td>
                                <td style="padding: 12px;"><strong>${user.nit}</strong></td>
                                <td style="padding: 12px;">
                                    <span style="background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: bold;">
                                        ${user.rol ? user.rol.toUpperCase() : 'ADMIN'}
                                    </span>
                                </td>
                                <td style="padding: 12px;">${user.rol === 'admin' ? 'Total' : 'Limitado'}</td>
                               <td style="padding: 12px; text-align: center;">
                                    <button onclick="eliminarUsuario('${user.nit}')" style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
    }
    // ... debajo de esto sigue el cierre de la función o más "else if"
    else if (subNombre === 'Conductores') {
    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin:0;">Personal de Conducción</h3>
                <button onclick="abrirModalGeneral('modal-conductor')" 
                        style="background: #EF7B18; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: bold;">
                        + Nuevo Conductor
                </button>
            </div>
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 12px; text-align: left;">NOMBRE</th>
                            <th style="padding: 12px; text-align: left;">CÉDULA</th>
                            <th style="padding: 12px; text-align: left;">PLACA ASIGNADA</th>
                            <th style="padding: 12px; text-align: center;">ESTADO</th>
                            <th style="padding: 12px; text-align: center;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${CONDUCTORES_DATOS.length === 0 ? '<tr><td colspan="5" style="text-align:center; padding:20px;">No hay conductores registrados.</td></tr>' : 
                        CONDUCTORES_DATOS.map((cond, index) => `
                            <tr style="border-bottom: 1px solid #edf2f7;">
                                <td style="padding: 12px;">${cond.nombre}</td>
                                <td style="padding: 12px;">${cond.cedula}</td>
                                <td style="padding: 12px; font-weight: bold; color: #EF7B18;">
                                    ${cond.placaAsignada || 'Sin asignar'}
                                </td>
                                <td style="padding: 12px; text-align: center;">
                                    <span style="background:#dcfce7; color:#166534; padding:4px 12px; border-radius:12px; font-size:0.75rem; font-weight:bold;">
                                        ${cond.estado || 'Vigente'}
                                    </span>
                                </td>
                                <td style="padding: 12px; text-align: center;">
                                    <button onclick="eliminarConductor(${index})"style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                                        🗑️
                                    </button>
                                </td>
                            </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}

    else if (subNombre === 'Gestión de Despachos') {
    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin:0;">Control de Salidas Diarias</h3>
                <div style="display: flex; gap: 10px;">
                    <button onclick="generarPlanilla()" 
                            style="background: #87CBC2; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; font-weight: bold;">
                        Generar Planilla
                    </button>
                    <button onclick="abrirModalDespacho()" 
                            style="background: #EF7B18; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: bold;">
                        + Programar Despacho
                    </button>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-bottom: 25px;">
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 12px; text-align: center;">
                    <span style="display: block; color: #166534; font-size: 0.8rem; font-weight: bold;">EN RUTA</span>
                    <span style="font-size: 1.5rem; font-weight: 900; color: #15803d;">
                        ${DESPACHOS_DATOS.filter(d => d.estado === 'En Camino').length}
                    </span>
                </div>
                <div style="background: #fefce8; border: 1px solid #fef08a; padding: 15px; border-radius: 12px; text-align: center;">
                    <span style="display: block; color: #854d0e; font-size: 0.8rem; font-weight: bold;">PROGRAMADOS</span>
                    <span style="font-size: 1.5rem; font-weight: 900; color: #a16207;">
                        ${DESPACHOS_DATOS.filter(d => d.estado === 'Programado' || !d.estado).length}
                    </span>
                </div>
            </div>

            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 12px; text-align: left;">FECHA</th>
                            <th style="padding: 12px; text-align: left;">HORA</th>
                            <th style="padding: 12px; text-align: left;">VEHÍCULO</th>
                            <th style="padding: 12px; text-align: left;">CONDUCTOR</th>
                            <th style="padding: 12px; text-align: left;">RUTA</th>
                            <th style="padding: 12px; text-align: left;">ESTADO</th>
                            <th style="padding: 12px; text-align: center;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${DESPACHOS_DATOS.length === 0 
                            ? '<tr><td colspan="7" style="text-align:center; padding:20px; color:gray;">No hay despachos programados para hoy</td></tr>' 
                            : DESPACHOS_DATOS.map((des, index) => `
                            <tr style="border-bottom: 1px solid #edf2f7;">
                                <td style="padding: 12px;">${des.fecha || '---'}</td>
                                
                                <td style="padding: 12px; font-weight: bold;">${des.hora || '---'}</td>
                                
                                <td style="padding: 12px; color: #EF7B18; font-weight: bold;">${des.placa || '---'}</td>
                                
                                <td style="padding: 12px;">${des.conductor || '---'}</td>
                                
                                <td style="padding: 12px;">${des.ruta || '---'}</td>
                                
                                <td style="padding: 12px;">
                                    <button onclick="cambiarEstadoDespacho(${index})" 
                                            style="background:${des.estado === 'En Camino' ? '#dcfce7' : '#e0f2fe'}; 
                                                   color:${des.estado === 'En Camino' ? '#166534' : '#0369a1'}; 
                                                   padding:4px 8px; border-radius:12px; font-size:0.75rem; 
                                                   font-weight:bold; border:none; cursor:pointer;">
                                        ${des.estado || 'Programado'}
                                    </button>
                                </td>
                                
                                <td style="padding: 12px; text-align: center;">
                                    <button onclick="eliminarDespacho(${index})" style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                                        🗑️
                                    </button>
                                </td>
                            </tr>`).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}
else if (subNombre === 'Novedad Tipo 1') {
    // Extraer datos para los selectores
    const listaVehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const listaConductores = JSON.parse(localStorage.getItem('kiai_conductores')) || [];
    const novedadesHTML = JSON.parse(localStorage.getItem('kiai_novedades')) || [];

    let opcionesPlacas = listaVehiculos.map(v => `<option value="${v.placa}">${v.placa}</option>`).join('');
    let opcionesConductores = listaConductores.map(c => `<option value="${c.nombre}">${c.nombre}</option>`).join('');

    // Crear la lista de reportes anteriores
    const listaHTML = novedadesHTML.length === 0 
        ? '<p style="color:gray; font-style:italic;">No hay novedades reportadas recientemente.</p>' 
        : novedadesHTML.map(n => `
    <div style="background:#f0f7ff; border:1px solid #bae7ff; border-left:4px solid #1890ff; padding:12px; margin-bottom:10px; border-radius:8px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
            <strong style="color:#0050b3;">${n.tipo}</strong>
            <small style="color:#64748b;">${n.fecha} - ${n.hora}</small>
        </div>
        
        <div style="font-size:0.85rem; margin-bottom:5px;">
            <b>Vehículo:</b> ${n.placa} | <b>Conductor:</b> ${n.conductor}
        </div>

        <div style="color:#262626; font-size:0.9rem; background:#ffffff; padding:8px; border-radius:5px; border: 1px solid #e8e8e8;">
            ${n.descripcion}
        </div>
    </div>`).join('');

    htmlContent = `
    <div class="card" style="margin-top: 15px;"> 
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h3 style="margin:0;">Reportar Novedad Operativa</h3>
        </div>
        
        <form id="form-novedad" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
    
            <form id="form-novedad" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">Vehículo involucrado</label>
                        <select id="nov-placa" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="">Seleccione placa...</option>
                            ${opcionesPlacas}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">¿Quién conducía?</label>
                        <select id="nov-conductor" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="">Seleccione conductor...</option>
                            ${opcionesConductores}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">Tipo de Novedad</label>
                        <select id="nov-tipo" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="Mecánica">Falla Mecánica</option>
                            <option value="Accidente">Accidente / Choque</option>
                            <option value="Retraso">Retraso en Vía</option>
                            <option value="Otro">Otro Incidente</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style="display:block; margin-bottom:5px; font-weight:bold;">Descripción de los hechos</label>
                    <textarea id="nov-desc" rows="9" placeholder="Describa lo sucedido detalladamente..." 
                              style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd; resize:none;"></textarea>
                </div>

                <div style="grid-column: span 2; text-align: right; margin-top: 10px;">
                    <button type="button" onclick="guardarNovedad()"
                            style="background: #EF7B18; color: white; border: none; padding: 12px 30px; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 1rem;">
                        ⚠️ Registrar Novedad Urgente
                    </button>
                </div>
            </form>
            <button onclick="generarReporteNovedades()" 
                style="background: #EF7B18; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: bold; display: flex; align-items: center; gap: 8px;">
            📄 Descargar Novedades / PDF
        </button>
    </div>
            <div style="margin-top: 30px; border-top: 2px dashed #eee; padding-top: 20px;">
                <h4 style="margin-bottom:15px; color:#64748b;">Historial de Novedades</h4>
                <div id="lista-novedades" style="max-height: 300px; overflow-y: auto;">
                    ${listaHTML}
                </div>
            </div>
        </div>
    `;
}
else if (subNombre === 'Novedad Tipo 2') {
    const listaVehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const objetosHTML = JSON.parse(localStorage.getItem('kiai_objetos_perdidos')) || [];

    let opcionesPlacas = listaVehiculos.map(v => `<option value="${v.placa}">${v.placa}</option>`).join('');

    const historialObjetos = objetosHTML.length === 0 
        ? '<p style="color:gray; font-style:italic;">No hay objetos reportados hoy.</p>' 
        : objetosHTML.map((o, index) => `
            <div style="background:#fff; border:1px solid #e2e8f0; border-left:4px solid ${o.estado === 'Entregado' ? '#16a34a' : '#6366f1'}; padding:12px; margin-bottom:10px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <strong style="color:${o.estado === 'Entregado' ? '#16a34a' : '#4f46e5'};">📦 ${o.objeto}</strong>
                    <div style="font-size:0.85rem; color:#64748b; margin-top:5px;">
                        Encontrado en: <b>${o.placa}</b> | Fecha: ${o.fecha}
                    </div>
                </div>
                
                <button onclick="cambiarEstadoObjeto(${index})" 
                        style="background:${o.estado === 'Entregado' ? '#dcfce7' : '#fef3c7'}; 
                               color:${o.estado === 'Entregado' ? '#15803d' : '#92400e'}; 
                               border:1px solid ${o.estado === 'Entregado' ? '#bbf7d0' : '#fde68a'};
                               padding:8px 12px; border-radius:8px; cursor:pointer; font-weight:bold; font-size:0.8rem; min-width:110px;">
                    ${o.estado === 'Entregado' ? '✅ Entregado' : '⏳ En Oficina'}
                </button>
            </div>`).join('');

    htmlContent = `
        <div class="card" style="margin-top: 15px;"> 
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h3 style="margin:0;">Control de Objetos Extraviados</h3>
            <span style="background: #e0e7ff; color: #4338ca; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem;">
                Sistema de Hallazgos
            </span>
        </div>
        
        <form id="form-objetos" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">

            <form id="form-objetos" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">¿Qué se encontró?</label>
                        <input type="text" id="obj-nombre" placeholder="Ej: Maleta azul, Celular Samsung..." 
                               style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">Vehículo donde se halló</label>
                        <select id="obj-placa" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="">Seleccione placa...</option>
                            ${opcionesPlacas}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; margin-bottom:5px; font-weight:bold;">Estado inicial</label>
                        <select id="obj-estado" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="En Custodia">En Oficina (Custodia)</option>
                            <option value="Entregado">Entregado de una vez</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style="display:block; margin-bottom:5px; font-weight:bold;">Detalles adicionales</label>
                    <textarea id="obj-desc" rows="9" placeholder="Escriba detalles adicionales..." 
                              style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd; resize:none;"></textarea>
                </div>

                <div style="grid-column: span 2; text-align: right; margin-top: 10px;">
                    <button type="button" onclick="guardarObjetoPerdido()"
                            style="background: #EF7B18; color: white; border: none; padding: 12px 30px; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 1rem;">
                        💾 Registrar Objeto
                    </button>
                </div>
            </form>
            <button onclick="generarReporteObjetos()" 
                            style="background: #EF7B18; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: bold; display: flex; align-items: center; gap: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        📄 Generar Reporte / PDF
                    </button>
                </div>

            <div style="margin-top: 30px; border-top: 2px dashed #eee; padding-top: 20px;">
                <h4 style="margin-bottom:15px; color:#64748b;">Inventario de Hallazgos</h4>
                <div id="lista-objetos" style="max-height: 250px; overflow-y: auto;">
                    ${historialObjetos}
                </div>
            </div>
        </div>
    `;
}
else if (subNombre === 'Preventivo') {
    const listaVehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const mantenimientos = JSON.parse(localStorage.getItem('kiai_mantenimientos')) || [];
    let opcionesPlacas = listaVehiculos.map(v => `<option value="${v.placa}">${v.placa}</option>`).join('');

    const generarFilasMantenimiento = (datos) => {
        return datos.length === 0 
            ? '<tr><td colspan="6" style="text-align:center; padding:20px; color:gray;">No hay mantenimientos registrados</td></tr>' 
            : datos.map((m, index) => `
                <tr class="fila-mantenimiento" data-placa="${m.placa.toUpperCase()}" style="border-bottom: 1px solid #eee;">
                    <td style="padding:10px;">${m.fecha}</td>
                    <td style="padding:10px; font-weight:bold;">${m.placa}</td>
                    <td style="padding:10px;">${m.servicio}</td>
                    <td style="padding:10px;">${Number(m.km).toLocaleString()} km</td>
                    <td style="padding:10px; color:#16a34a; font-weight:bold;">${m.proximoKm} km</td>
                    <td style="padding:10px; text-align:right;">
                        <button onclick="reimprimirMantenimiento(${index})" style="background:#6366f1; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:0.7rem;">
                            🖨️ Certificado
                        </button>
                    </td>
                </tr>`).join('');
    };

    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin:0;">Mantenimiento Preventivo</h3>
                <span style="background: #e0f2fe; color: #0369a1; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold;">Gestión Técnica</span>
            </div>

            <form id="form-mantenimiento" style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom:30px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:5px;">Vehículo</label>
                        <select id="mant-placa" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="">Seleccione...</option>
                            ${opcionesPlacas}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:5px;">Kilometraje Actual</label>
                        <input type="number" id="mant-km" placeholder="Ej: 120500" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:5px;">Tipo de Servicio</label>
                        <select id="mant-servicio" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="Cambio de Aceite">Cambio de Aceite</option>
                            <option value="Revisión de Frenos">Revisión de Frenos</option>
                            <option value="Sincronización">Sincronización</option>
                            <option value="Cambio de Llantas">Cambio de Llantas</option>
                        </select>
                    </div>
                </div>

                <div style="text-align: right;">
                    <button type="button" onclick="guardarMantenimiento()" 
                            style="background: #ff8c00; color: white; border: none; padding: 12px 30px; border-radius: 8px; cursor: pointer; font-weight: bold;">
                        🖊️ Registrar Mantenimiento
                    </button>
                </div>
            </form>

            <div style="background: #f8fafc; padding: 15px; border-radius: 12px; border: 1px solid #e2e8f0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
                    <h4 style="color:#64748b; margin:0;">Historial de Servicios</h4>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="busqueda-mant-placa" onkeyup="filtrarMantenimiento()" placeholder="🔍 Buscar placa..." 
                               style="padding: 8px 12px; border-radius: 6px; border: 1px solid #ddd; font-size: 0.8rem; width: 150px;">
                        <button onclick="generarReporteMantenimiento()" 
                                style="background: #ff8c00; color: white; border: none; padding: 8px 15px; border-radius: 8px; cursor: pointer; font-size: 0.8rem; font-weight: bold;">
                            📙 Descargar Todo
                        </button>
                    </div>
                </div>

                <table style="width:100%; border-collapse: collapse; font-size: 0.85rem; background:white;">
                    <thead style="background:#f1f5f9;">
                        <tr>
                            <th style="padding:12px; text-align:left;">FECHA</th>
                            <th style="padding:12px; text-align:left;">PLACA</th>
                            <th style="padding:12px; text-align:left;">SERVICIO</th>
                            <th style="padding:12px; text-align:left;">KM REGISTRO</th>
                            <th style="padding:12px; text-align:left;">PRÓXIMO SERVICIO</th>
                            <th style="padding:12px; text-align:right;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-mantenimiento-body">${generarFilasMantenimiento(mantenimientos)}</tbody>
                </table>
            </div>
        </div>
    `;
}
else if (subNombre === 'Protocolo Alistamiento') {
    const listaVehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const alistamientos = JSON.parse(localStorage.getItem('kiai_alistamientos')) || [];
    let opcionesPlacas = listaVehiculos.map(v => `<option value="${v.placa}">${v.placa}</option>`).join('');

    // Generamos el HTML de las filas inicialmente
    const generarFilas = (datos) => {
        return datos.length === 0 
            ? '<tr><td colspan="5" style="text-align:center; padding:20px; color:gray;">No hay registros</td></tr>' 
            : datos.map((a, index) => `
                <tr class="fila-historial" data-placa="${a.placa.toUpperCase()}" style="border-bottom: 1px solid #eee;">
                    <td style="padding:10px;">${a.fecha}</td>
                    <td style="padding:10px; font-weight:bold;">${a.placa}</td>
                    <td style="padding:10px;">${Number(a.km).toLocaleString()} km</td>
                    <td style="padding:10px; color:#16a34a; font-weight:bold;">APTO ✅</td>
                    <td style="padding:10px; text-align:right;">
                        <button onclick="reimprimirCertificado(${index})" style="background:#6366f1; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; font-size:0.7rem;">
                            🖨️ Re-Imprimir
                        </button>
                    </td>
                </tr>`).join('');
    };

    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin:0;">Inspección Pre-Operativa Diaria</h3>
                <span style="background: #dcfce7; color: #16a34a; padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold;">Seguridad Vial</span>
            </div>

            <form id="form-alistamiento" style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom:30px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:5px;">Vehículo</label>
                        <select id="ali-placa" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                            <option value="">Seleccione placa...</option>
                            ${opcionesPlacas}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:5px;">Kilometraje de Salida</label>
                        <input type="number" id="ali-km" placeholder="KM actual" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ddd;">
                    </div>
                </div>

                <h4 style="border-bottom: 2px solid #ff8c00; padding-bottom: 5px; color: #334155;">Lista de Chequeo</h4>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 15px; margin-bottom: 20px;">
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-frenos"> Frenos y Dirección OK</label>
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-luces"> Luces y Direccionales OK</label>
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-niveles"> Niveles (Aceite/Agua) OK</label>
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-llantas"> Presión de Llantas OK</label>
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-limpieza"> Aseo de Cabina y Salón</label>
                    <label style="display:flex; align-items:center; gap:10px; background:#f8fafc; padding:10px; border-radius:8px;"><input type="checkbox" id="chk-documentos"> Documentos al día</label>
                </div>

                <div style="text-align: right;">
                    <button type="button" onclick="guardarAlistamiento()" 
                            style="background: #87CBC2
; color: white; border: none; padding: 12px 30px; border-radius: 8px; cursor: pointer; font-weight: bold;">
                        ✅ Finalizar y Registrar
                    </button>
                </div>
            </form>

            <div style="background: #f8fafc; padding: 15px; border-radius: 12px; border: 1px solid #e2e8f0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
                    <h4 style="color:#64748b; margin:0;">Expediente de Alistamientos</h4>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="busqueda-placa" onkeyup="filtrarPorPlaca()" placeholder="🔍 Buscar placa..." 
                               style="padding: 8px 12px; border-radius: 6px; border: 1px solid #ddd; font-size: 0.8rem; width: 150px;">
                        <button onclick="generarReporteAlistamiento()" 
                                style="background: #ff8c00; color: white; border: none; padding: 8px 15px; border-radius: 8px; cursor: pointer; font-size: 0.8rem; font-weight: bold;">
                            📙 Descargar Todo
                        </button>
                    </div>
                </div>

                <table style="width:100%; border-collapse: collapse; font-size: 0.85rem; background:white;">
                    <thead style="background:#f1f5f9;">
                        <tr>
                            <th style="padding:12px; text-align:left;">Fecha/Hora</th>
                            <th style="padding:12px; text-align:left;">Placa</th>
                            <th style="padding:12px; text-align:left;">KM</th>
                            <th style="padding:12px; text-align:left;">Estado</th>
                            <th style="padding:12px; text-align:right;">Acción</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-historial-body">${generarFilas(alistamientos)}</tbody>
                </table>
            </div>
        </div>
    `;
}
else if (subNombre === 'Terminales') {
    // --- BUSCADOR DIRECTO ---
    // Usamos VEHICULOS_DATOS que es donde tienes tu flota registrada
    let vehiculos = typeof VEHICULOS_DATOS !== 'undefined' ? VEHICULOS_DATOS : [];
    let conductores = [];

    // Buscamos conductores en el storage como lo hacías antes
    Object.keys(localStorage).forEach(key => {
        try {
            const contenido = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(contenido) && contenido.length > 0) {
                if (contenido[0].nombre && (key.includes('usu') || key.includes('conduc'))) {
                    conductores = contenido;
                }
            }
        } catch(e) {}
    });

    let opcionesDeptos = Object.keys(window.redNacionalKIAI).map(d => `<option value="${d}">${d}</option>`).join('');

    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <h3 style="margin-bottom:20px;">📄 Generar Autorización de Despacho</h3>
            <div style="background: white; border: 1px solid #e2e8f0; padding: 25px; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">📍 Origen</label>
                        <input type="text" id="term-origen" value="Medellín" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">🚩 Departamento Destino</label>
                        <select id="term-depto" onchange="window.logicaCargarCiudades()" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                            <option value="">-- Seleccionar --</option>
                            ${opcionesDeptos}
                        </select>
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">🏢 Terminal / Ciudad</label>
                        <select id="term-ciudad" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                            <option value="">-- Elija Depto primero --</option>
                        </select>
                    </div>

                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">🚗 Placa Vehículo</label>
                        <select id="term-placa" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                            <option value="">-- Seleccione Placa --</option>
                            ${vehiculos.map(v => `<option value="${v.placa || v.numero_placa}">${v.placa || v.numero_placa}</option>`).join('')}
                        </select>
                    </div>

                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">👤 Conductor Autorizado</label>
                        <select id="term-conductor" onchange="window.autocompletarCedula()" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                            <option value="">-- Seleccione Nombre --</option>
                            ${conductores.map(c => `<option value="${c.nombre}" data-cedula="${c.cedula || c.id}">${c.nombre}</option>`).join('')}
                        </select>
                    </div>

                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">🆔 Cédula</label>
                        <input type="text" id="term-cedula" readonly style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc;" placeholder="Automático">
                    </div>
                </div>
                
                <div style="margin-top:25px; text-align:right;">
                    <button onclick="window.guardarDespacho()" style="background: #EF7B18; color: white; padding: 12px 30px; border-radius: 8px; border:none; cursor: pointer; font-weight: bold; display: inline-flex; align-items: center; gap: 8px;">
                        💾 Guardar en Sistema
                    </button>
                </div>
            </div>
        </div>

        <div id="contenedor-tabla-despachos"></div>
    `;

    // Cargamos la tabla después de renderizar
    setTimeout(() => window.cargarTablaDespachos(), 100);
}
else if (subNombre === 'Rutas') {
    // Recuperamos las rutas guardadas o empezamos con una lista vacía
    let rutas = JSON.parse(localStorage.getItem('rutas_configuradas')) || [];

    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <h3 style="margin-bottom:20px;">🛣️ Configuración de Rutas</h3>
            <div style="background: white; border: 1px solid #e2e8f0; padding: 25px; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">📍 Nombre de la Ruta</label>
                        <input type="text" id="ruta-nombre" placeholder="Ej: Medellín - Caucasia" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">⏳ Tiempo Estimado</label>
                        <input type="text" id="ruta-tiempo" placeholder="Ej: 4 horas" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">💰 Valor Pasaje</label>
                        <input type="number" id="ruta-precio" placeholder="0.00" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                    </div>
                    <div>
                        <label style="display:block; font-weight:bold; margin-bottom:8px;">🛑 Paradas Principales</label>
                        <input type="text" id="ruta-paradas" placeholder="Ej: Yarumal, Valdivia" style="width:100%; padding:12px; border-radius:8px; border:1px solid #cbd5e1;">
                    </div>
                </div>
                
                <div style="margin-top:25px; text-align:right;">
                    <button onclick="window.guardarNuevaRuta()" style="background: #EF7B18; color: white; padding: 12px 30px; border-radius: 8px; border:none; cursor: pointer; font-weight: bold; display: inline-flex; align-items: center; gap: 8px;">
                        ➕ Agregar Ruta
                    </button>
                </div>
            </div>
        </div>

        <div id="contenedor-tabla-rutas" style="margin-top:20px;">
            </div>
    `;

    // Ejecutamos la carga de la tabla apenas se renderice el HTML
    setTimeout(() => window.cargarTablaRutas(), 100);
}
else if (subNombre === 'Vehículos') {
    htmlContent = `
        <div class="card" style="margin-top: 15px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin:0;">Flota de Vehículos</h3>
                </div>
            <div style="overflow-x: auto;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 12px; text-align: left;">PLACA</th>
                            <th style="padding: 12px; text-align: left;">MODELO</th>
                            <th style="padding: 12px; text-align: center;">ESTADO SICOV</th>
                            <th style="padding: 12px; text-align: center;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${VEHICULOS_DATOS.length === 0 ? '<tr><td colspan="4" style="text-align:center; padding:20px;">No hay vehículos registrados.</td></tr>' : 
                        VEHICULOS_DATOS.map((vh, index) => {
                            const esAutorizado = vh.estado === 'Autorizado';
                            return `
                            <tr style="border-bottom: 1px solid #edf2f7;">
                                <td style="padding: 12px; font-weight: bold;">${vh.placa}</td>
                                <td style="padding: 12px;">${vh.modelo}</td>
                                <td style="padding: 12px; text-align: center;">
                                    <button onclick="cambiarEstadoVehiculo(${index})" 
                                            style="background:${esAutorizado ? '#dcfce7' : '#fee2e2'}; 
                                                   color:${esAutorizado ? '#166534' : '#991b1b'}; 
                                                   padding:4px 12px; border-radius:12px; font-size:0.75rem; 
                                                   font-weight:bold; border:none; cursor:pointer; min-width:100px;">
                                        ${vh.estado || 'No Autorizado'}
                                    </button>
                                </td>
                                <td style="padding: 12px; text-align: center;">
                                    <button onclick="eliminarVehiculo(${index})"style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                                        🗑️
                                    </button>
                                </td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>`;
}
    const container = document.getElementById('view-container');
    if(container) container.innerHTML = htmlContent;
};

// 4. MODALES Y PERSISTENCIA


window.abrirModalGeneral = function(id) {
    document.getElementById(id).classList.remove('hidden');
};

window.cerrarModalGeneral = function(id) {
    document.getElementById(id).classList.add('hidden');
};

// Funciones de Administrador: Editar y Eliminar
window.eliminarUsuario = function(nit) {
    if(confirm(`¿Está seguro de eliminar al usuario con NIT ${nit}?`)) {
        db_usuarios = db_usuarios.filter(u => u.nit !== nit);
        localStorage.setItem('kiai_users', JSON.stringify(db_usuarios));
        verSubmodulo('usuarios', 'Roles');
    }
};


window.editarUsuario = function(nit) {
    const user = db_usuarios.find(u => u.nit === nit);
    const nuevaPass = prompt(`Ingrese la nueva contraseña para ${nit}:`, user.pass);
    if(nuevaPass !== null) {
        user.pass = nuevaPass;
        localStorage.setItem('kiai_users', JSON.stringify(db_usuarios));
        alert("Usuario actualizado correctamente");
        verSubmodulo('usuarios', 'Roles');
    }
};
// FUNCIÓN PARA ABRIR EL MODAL DE PASAJEROS
// --- 1. FUNCIÓN PARA ABRIR EL MODAL Y CARGAR PLACAS ---
// --- FUNCIÓN PARA ABRIR PASAJEROS (Seleccionar placa) ---
// Para el Pasajero: LLENA el select con las placas ya registradas
window.abrirModalPasajero = function() {
    const select = document.getElementById('ps-placa-select');
    if (select) {
        select.innerHTML = '<option value="">Seleccione una placa...</option>';
        // Traemos los vehículos que ya guardaste en Conductor
        let vehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
        vehiculos.forEach(v => {
            select.innerHTML += `<option value="${v.placa}">${v.placa}</option>`;
        });
    }
    abrirModalGeneral('modal-pasajero');
};

// Para el Conductor: LIMPIA el input para escribir una placa nueva
// --- 1. FUNCIÓN PARA ABRIR MODAL CONDUCTOR ---
window.abrirModalConductor = function() {
    const input = document.getElementById('cd-placa'); // Asegúrate que en HTML sea id="cd-placa"
    if (input) input.value = ""; 
    abrirModalGeneral('modal-conductor');
};

// --- 2. FUNCIÓN PARA GUARDAR EL PASAJERO (CORREGIDA) ---
window.guardarPasajeroNuevo = function() {
    const modalPasajero = document.getElementById('modal-pasajero');
    
    // Si el modal no existe, el código se detiene aquí y te avisa
    if (!modalPasajero) {
        console.error("Error: No se encontró el elemento con ID 'modal-pasajero'");
        return;
    }

    // Captura de datos con seguridad (si el elemento no existe, devuelve vacío)
    const nombre = document.getElementById('ps-nombre')?.value.trim() || "";
    const cedula = document.getElementById('ps-cedula')?.value.trim() || "";
    const asiento = document.getElementById('ps-asiento')?.value.trim() || "";
    
    // CAPTURA DE PLACA: Aquí buscamos el select específicamente dentro de este modal
    const selectPlaca = modalPasajero.querySelector('select');
    const placa = selectPlaca ? selectPlaca.value : "";

    // VALIDACIÓN
    if (!nombre || !cedula || !asiento || !placa) {
        alert("⚠️ Por favor completa los campos obligatorios: Nombre, Cédula, Asiento y selecciona una PLACA.");
        console.log("Revisión de campos:", { nombre, cedula, asiento, placa });
        return;
    }

    // CREACIÓN DEL OBJETO
    const nuevoPasajero = {
        nombre,
        cedula,
        asiento,
        placa,
        celular: document.getElementById('ps-celular')?.value || "",
        destino: document.getElementById('ps-destino')?.value || "",
        valor: document.getElementById('ps-valor')?.value || "",
        fechaRegistro: new Date().toLocaleString()
    };

    try {
        // Guardar
        let pasajeros = JSON.parse(localStorage.getItem('kiai_pasajeros')) || [];
        pasajeros.push(nuevoPasajero);
        localStorage.setItem('kiai_pasajeros', JSON.stringify(pasajeros));

        alert("✅ Tiquete guardado con éxito");

        // CERRAR Y LIMPIAR (Muy importante)
        modalPasajero.classList.add('hidden');
        modalPasajero.style.display = 'none'; // Forzamos el cierre visual

        // Limpiar inputs
        modalPasajero.querySelectorAll('input').forEach(i => i.value = '');
        if (selectPlaca) selectPlaca.selectedIndex = 0;

        // REFRESCAR TABLA
        if (typeof verSubmodulo === 'function') {
            verSubmodulo('pasajeros', 'Gestión de Pasajeros');
        } else {
            // Si no tienes verSubmodulo, esto recarga la tabla manualmente
            location.reload(); 
        }

    } catch (error) {
        console.error("Error al guardar:", error);
    }
};

window.guardarConductorNuevo = function() {
    const nom = document.getElementById('cd-nombre').value;
    const ced = document.getElementById('cd-cedula').value;
    const pla = document.getElementById('cd-placa').value;
    const est = document.getElementById('cd-estado').checked;

    if(!nom || !ced) return alert("Nombre y Cédula son obligatorios");

    CONDUCTORES_DATOS.unshift({
        nombre: nom,
        cedula: ced,
        placa: pla.toUpperCase(),
        estado: est ? "Vigente" : "Inactivo"
    });

    localStorage.setItem('kiai_conductores', JSON.stringify(CONDUCTORES_DATOS));
    cerrarModalGeneral('modal-conductor');
    verSubmodulo('despachos', 'Conductores');
};

window.guardarTrabajadorNuevo = function() {
    // 1. Sacamos los datos del HTML usando los ID que ya pusiste
    const nombre = document.getElementById('reg-nombre').value.trim();
    const nit = document.getElementById('reg-nit').value.trim();
    const pass = document.getElementById('reg-pass').value.trim();
    const rol = document.getElementById('reg-rol').value;

    // 2. Validamos que no estén vacíos
    if(!nombre || !nit || !pass) {
        return alert("Por favor, completa Nombre, NIT y Contraseña");
    }

    // 3. Traemos la lista actual de la memoria
    let db_usuarios = JSON.parse(localStorage.getItem('kiai_users')) || [];

    // 4. Revisamos si el NIT ya existe
    if(db_usuarios.some(u => u.nit === nit)) {
        return alert("Este NIT ya está registrado");
    }

    // 5. GUARDAMOS EL NOMBRE (Esto es lo que te faltaba antes)
    db_usuarios.push({ 
        nombre: nombre, 
        nit: nit, 
        pass: pass, 
        rol: rol 
    });

    // 6. Actualizamos el LocalStorage
    localStorage.setItem('kiai_users', JSON.stringify(db_usuarios));
    
    alert("✅ Trabajador registrado con éxito");

    // 7. Cerramos y refrescamos la tabla
    cerrarModalGeneral('modal-nuevo-trabajador');
    verSubmodulo('usuarios', 'Roles');
};

// 5. LOGIN Y PERFIL

window.intentarLogin = function() {
    const nitIn = document.getElementById('login-nit').value.trim();
    const passIn = document.getElementById('login-pass').value.trim();
    
    // 1. LAS LLAVES MAESTRAS (Estas siempre funcionan en cualquier PC)
    const usuariosMaestros = [
        { nit: "admin", pass: "kiai2026", rol: "admin" },
        { nit: "901337751", pass: "Proveedor15+", rol: "admin" },
        { nit: "90000000", pass: "123456", rol: "admin" }
    ];

    // 2. Cargamos los usuarios que hayas IMPORTADO con el JSON
    let db_usuarios = JSON.parse(localStorage.getItem('kiai_users')) || [];

    // 3. Buscamos primero en los maestros y luego en los importados
    let user = usuariosMaestros.find(u => u.nit === nitIn && u.pass === passIn);
    
    if (!user) {
        user = db_usuarios.find(u => u.nit === nitIn && u.pass === passIn);
    }

    if(!user) {
        alert("❌ NIT o Contraseña incorrectos.");
        return;
    }

    // 4. VALIDACIÓN DE PERFIL (Para que no te entre como despachador por error)
    // Forzamos el rol si es uno de los maestros
    const rolReal = user.rol; 

    if (rolReal !== perfilSeleccionado) {
        alert(`❌ Error de Perfil: Este usuario es ${rolReal.toUpperCase()}, pero seleccionaste el botón de ${perfilSeleccionado.toUpperCase()}.`);
        return;
    }

    // 5. Entrar al sistema
    document.getElementById('display-nit').innerText = "NIT: " + nitIn;
    document.getElementById('display-rol').innerText = rolReal === 'admin' ? "Administrador" : "Despachador";
    
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    
    cargarMenu();
    verSubmodulo('inicio', 'Dashboard');
};
window.borrarFoto = function() {
    const visor = document.getElementById('user-photo');
    const avatarDefault = "https://ui-avatars.com/api/?name=Admin+Kiai&background=EF7B18&color=fff";
    if (confirm("¿Deseas eliminar la foto de perfil?")) {
        visor.src = avatarDefault;
        localStorage.removeItem('kiai_foto_perfil');
    }
};

window.cambiarFotoPerfil = function() {
    document.getElementById('upload-photo').click();
};

window.actualizarFotoPerfil = function(event) {
    const archivo = event.target.files[0];
    const visor = document.getElementById('user-photo');
    if (archivo && visor) {
        const reader = new FileReader();
        reader.onload = function(e) {
            visor.src = e.target.result;
            localStorage.setItem('kiai_foto_perfil', e.target.result);
        };
        reader.readAsDataURL(archivo);
    }
};

function renderCards(t, v, c) {
    return `
        <div class="card" onclick="verSubmodulo('despachos', 'Vehículos', true)" style="text-align: center; cursor: pointer;">
            <h3>Vehículos</h3>
            <p style="font-size: 2.5rem; font-weight: 900; color: #EF7B18;">${v}</p>
        </div>
        <div class="card" onclick="verSubmodulo('despachos', 'Conductores', true)" style="text-align: center; cursor: pointer;">
            <h3>Conductores</h3>
            <p style="font-size: 2.5rem; font-weight: 900; color: #EF7B18;">${c}</p>
        </div>
        <div class="card" onclick="verSubmodulo('usuarios', 'Gestión de Pasajeros', true)" style="text-align: center; cursor: pointer;">
            <h3>Tiquetes</h3>
            <p style="font-size: 2.5rem; font-weight: 900; color: #EF7B18;">${t}</p>
        </div>`;
}

window.logout = function() { location.reload(); };

window.addEventListener('DOMContentLoaded', () => {
    const fotoGuardada = localStorage.getItem('kiai_foto_perfil');
    if (fotoGuardada) document.getElementById('user-photo').src = fotoGuardada;
});
/* =============================================
   FUNCIONES DE SEGURIDAD Y RESPALDO (BACKUP)
   ============================================= */

// 1. Función para descargar toda la información del sistema
window.descargarRespaldoCompleto = function() {
    const dataAgrupada = {
        usuarios: JSON.parse(localStorage.getItem('kiai_users')) || [],
        viajeros: JSON.parse(localStorage.getItem('kiai_viajeros')) || [],
        vehiculos: JSON.parse(localStorage.getItem('kiai_vehiculos')) || [],
        conductores: JSON.parse(localStorage.getItem('kiai_conductores')) || [],
        historial: JSON.parse(localStorage.getItem('kiai_historial')) || {},
        fecha_respaldo: new Date().toLocaleString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataAgrupada, null, 2));
    const linkDescarga = document.createElement('a');
    linkDescarga.setAttribute("href", dataStr);
    linkDescarga.setAttribute("download", "KIAI_RESPALDO_" + new Date().toLocaleDateString().replace(/\//g, '-') + ".json");
    document.body.appendChild(linkDescarga);
    linkDescarga.click();
    linkDescarga.remove();
    
    alert("✅ Respaldo descargado. Guárdelo en una USB antes de entregar el cargo.");
};

// 2. Función para subir el archivo de respaldo (Restaurar)
window.subirRespaldoSistema = function(event) {
    const archivo = event.target.files[0];
    if (!archivo) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            // Guardamos todo de nuevo en el LocalStorage
            if(data.usuarios) localStorage.setItem('kiai_users', JSON.stringify(data.usuarios));
            if(data.viajeros) localStorage.setItem('kiai_viajeros', JSON.stringify(data.viajeros));
            if(data.vehiculos) localStorage.setItem('kiai_vehiculos', JSON.stringify(data.vehiculos));
            if(data.conductores) localStorage.setItem('kiai_conductores', JSON.stringify(data.conductores));
            
            alert("✅ ¡Información restaurada con éxito! El sistema se reiniciará.");
            location.reload();
        } catch (error) {
            alert("❌ Error: El archivo no es un respaldo válido de KIAI.");
        }
    };
    reader.readAsText(archivo);
};
// --- FUNCIONES DE DESPACHOS ---

// Abrir el modal específico de despachos
window.abrirModalDespacho = function() {
    // Pone fecha de hoy por defecto
    document.getElementById('desp-fecha').value = new Date().toISOString().split('T')[0];
    
    const selectPlaca = document.getElementById('desp-placa');
    const selectCond = document.getElementById('desp-conductor');

    selectPlaca.innerHTML = '<option value="">-- Seleccione Vehículo --</option>';
    VEHICULOS_DATOS.forEach(v => {
        if(v.estado === 'Autorizado') { 
            selectPlaca.innerHTML += `<option value="${v.placa}">${v.placa} (${v.modelo})</option>`;
        }
    });

    selectCond.innerHTML = '<option value="">-- Seleccione Conductor --</option>';
    CONDUCTORES_DATOS.forEach(c => {
        selectCond.innerHTML += `<option value="${c.nombre}">${c.nombre}</option>`;
    });

    abrirModalGeneral('modal-despacho');
};
// Guardar el nuevo despacho en la lista
window.guardarDespachoNuevo = function() {
    const horaVal = document.getElementById('desp-hora').value;
    const placaVal = document.getElementById('desp-placa').value;
    const conductorVal = document.getElementById('desp-conductor').value;
    const rutaVal = document.getElementById('desp-ruta').value;
    const estadoVal = document.getElementById('desp-estado').value;

    if (!horaVal || !placaVal || !conductorVal) {
        return alert("Por favor, completa la Hora, Placa y Conductor.");
    }

    const nuevoDespacho = {
        hora: horaVal,
        placa: placaVal.toUpperCase(),
        conductor: conductorVal,
        ruta: rutaVal || "Medellín -> Caucasia",
        estado: estadoVal || "Programado"
    };

    DESPACHOS_DATOS.unshift(nuevoDespacho); // Lo pone de primero en la tabla
    localStorage.setItem('kiai_despachos', JSON.stringify(DESPACHOS_DATOS));
    cerrarModalGeneral('modal-despacho');
    verSubmodulo('despachos', 'Gestión de Despachos');
    alert("✅ Despacho programado con éxito");
};

// Función para el botón rojo de la basura
window.eliminarDespacho = function(index) {
    if(confirm("¿Estás seguro de eliminar este registro de despacho?")) {
        DESPACHOS_DATOS.splice(index, 1);
        localStorage.setItem('kiai_despachos', JSON.stringify(DESPACHOS_DATOS));
        verSubmodulo('despachos', 'Gestión de Despachos');
    }
};
window.guardarPreventivo = function() {
    const placa = document.getElementById('prev-placa').value;
    const km = document.getElementById('prev-km').value;
    const tipo = document.getElementById('prev-tipo').value;

    if (!placa || !km) return alert("Por favor completa los datos.");

    const nuevo = {
        placa: placa,
        km: km,
        tipo: tipo,
        fecha: new Date().toLocaleDateString(),
        proximo: parseInt(km) + 5000 // Calcula el próximo cambio a los 5 mil km
    };

    let db = JSON.parse(localStorage.getItem('kiai_preventivos')) || [];
    db.unshift(nuevo);
    localStorage.setItem('kiai_preventivos', JSON.stringify(db));

    alert("Mantenimiento registrado. ¡Próximo servicio en " + nuevo.proximo + " km!");
    verSubmodulo('mantenimiento', 'Preventivo');
};

window.generarReportePreventivo = function() {
    const datos = JSON.parse(localStorage.getItem('kiai_preventivos')) || [];
    if (datos.length === 0) return alert("No hay datos.");

    const ventana = window.open('', '_blank');
    let filas = datos.map(d => `<tr><td>${d.fecha}</td><td>${d.placa}</td><td>${d.tipo}</td><td>${d.km}</td><td>${d.proximo}</td></tr>`).join('');

    ventana.document.write(`
        <html><head><title>Reporte Preventivo KIAI</title></head>
        <body style="font-family:sans-serif; padding:40px;">
            <h2 style="text-align:center;">KIAI TRANSPORTE - CONTROL PREVENTIVO</h2>
            <table border="1" style="width:100%; border-collapse:collapse; margin-top:20px;">
                <thead style="background:#eee;">
                    <tr><th>Fecha</th><th>Placa</th><th>Tipo</th><th>KM Actual</th><th>KM Próximo</th></tr>
                </thead>
                <tbody>${filas}</tbody>
            </table>
            <script>window.onload = function() { window.print(); }</script>
        </body></html>
    `);
    ventana.document.close();
};
// PASO 1: Generar el código y mostrarlo (Simulando el envío al celular)
window.solicitarCodigoSeguridad = function() {
    const codigoGenerado = Math.floor(100000 + Math.random() * 900000);
    localStorage.setItem('kiai_otp_temporal', codigoGenerado);
    
    // Aquí simulamos el SMS con un alert profesional
    alert("🔐 SEGURIDAD KIAI\nSe ha enviado un código de verificación a su celular registrado.\n\nSU CÓDIGO ES: " + codigoGenerado);
    
    // Cambiamos el texto del botón o mensaje en el modal para guiar al usuario
    const mensaje = document.querySelector('#modal-seguridad p');
    if(mensaje) mensaje.innerText = "Ingrese el código de 6 dígitos enviado.";
};

// PASO 2: Validar el código y usar TU LÓGICA para guardar la clave
window.actualizarClaveSegura = function() {
    const inputCodigo = document.getElementById('input-verificacion-otp'); // Necesitas este ID en tu HTML
    const codigoIngresado = inputCodigo ? inputCodigo.value.trim() : "";
    const codigoReal = localStorage.getItem('kiai_otp_temporal');

    // Validación del Código de Seguridad
    if (codigoIngresado !== codigoReal || codigoIngresado === "") {
        return alert("❌ El código de seguridad es incorrecto o ha expirado.");
    }

    // --- AQUÍ EMPIEZA TU LÓGICA ORIGINAL ---
    const inputClave = document.getElementById('nueva-pass-input');
    const nuevaClave = inputClave ? inputClave.value.trim() : "";
    
    const nitLabel = document.getElementById('display-nit').innerText;
    const nitActual = nitLabel.replace('NIT: ', '').trim();

    if(nuevaClave.length < 6) {
        return alert("La contraseña debe tener al menos 6 caracteres.");
    }

    let userIndex = db_usuarios.findIndex(u => u.nit === nitActual);
    
    if(userIndex !== -1) {
        db_usuarios[userIndex].pass = nuevaClave;
        localStorage.setItem('kiai_users', JSON.stringify(db_usuarios)); // Guardado permanente
        
        alert("✅ Verificación exitosa. Contraseña actualizada correctamente.");
        
        // Limpieza y cierre
        localStorage.removeItem('kiai_otp_temporal');
        cerrarModalGeneral('modal-seguridad');
        if(inputClave) inputClave.value = "";
        if(inputCodigo) inputCodigo.value = "";
    } else {
        alert("Error: No se pudo identificar al usuario activo.");
    }
};
// --- FUNCIONES PARA PROGRAMAR DESPACHOS ---

// 1. Función para abrir el modal
/* --- FUNCIONES DE CONTROL DE MODALES --- */

// 1. FUNCIÓN PARA ABRIR EL MODAL (Úsala en el botón naranja)
window.abrirModalDespacho = function() {
    const modal = document.getElementById('modal-despacho');
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex'; 
        
        // ESTA ES LA LÍNEA QUE TE FALTA:
        cargarOpcionesDespacho(); 
        
        console.log("Se cargaron las placas y conductores");
    }
};

// 2. FUNCIÓN PARA CERRAR EL MODAL (La que me pasaste, mejorada)
window.cerrarModalGeneral = function(id) {
    const modal = document.getElementById(id);
    if (modal) {
        // Volvemos a poner la clase que lo oculta
        modal.classList.add('hidden');
        // Quitamos el estilo flex para que desaparezca totalmente
        modal.style.display = 'none'; 
    }
};

// 2. Función para guardar el despacho y actualizar la tabla

window.cambiarEstadoDespacho = function(index) {
    // 1. Obtener el despacho actual
    let despacho = DESPACHOS_DATOS[index];

    // 2. Lógica de cambio de estados
    if (despacho.estado === 'Programado' || !despacho.estado) {
        despacho.estado = 'En Camino';
    } else if (despacho.estado === 'En Camino') {
        despacho.estado = 'Finalizado';
    } else {
        despacho.estado = 'Programado';
    }

    // 3. Guardar en LocalStorage para que no se pierda al recargar
    localStorage.setItem('kiai_despachos', JSON.stringify(DESPACHOS_DATOS));

    // 4. Refrescar la pantalla inmediatamente
    verSubmodulo('despachos', 'Gestión de Despachos');
};
// --- 3. LÓGICA DE GUARDADO ---
// 1. Definimos la función de renderizado afuera para que sea global
window.renderizarDespachos = function() {
    const tabla = document.querySelector('#tabla-despachos tbody');
    if (!tabla) return;

    const datos = JSON.parse(localStorage.getItem('kiai_despachos')) || [];
    tabla.innerHTML = ""; 

    datos.forEach((item) => {
        const fila = `
            <tr>
                <td style="padding: 12px;">${item.fecha || '---'}</td>
                <td style="padding: 12px;">${item.hora || '---'}</td>
                <td style="padding: 12px; color: #EF7B18; font-weight: bold;">${item.placa || '---'}</td>
                <td style="padding: 12px;">${item.conductor || '---'}</td>
                <td style="padding: 12px;">${item.ruta || '---'}</td>
                <td style="padding: 12px;"><span class="badge">${item.estado || '---'}</span></td>
                <td style="padding: 12px; text-align: center;">
                    <button onclick="eliminarDespacho('${item.fecha}', '${item.hora}')" style="border:none; background:none; cursor:pointer;">🗑️</button>
                </td>
            </tr>`;
        tabla.innerHTML += fila;
    });
};

// --- ESTO GUARDA EL DESPACHO ---
window.guardarDespachoNuevo = function() {
    // 1. Capturar los datos
    const fecha = document.getElementById('desp-fecha').value;
    const hora = document.getElementById('desp-hora').value;
    const placa = document.getElementById('desp-placa').value;
    const conductor = document.getElementById('desp-conductor').value;
    const ruta = document.getElementById('desp-ruta').value || "Medellín -> Caucasia";
    const estado = document.getElementById('desp-estado').value || "Programado";

    if (!fecha || !hora || !placa || !conductor) {
        return alert("⚠️ Por favor completa todos los campos.");
    }

    // 2. Crear el objeto
    const nuevo = { fecha, hora, placa: placa.toUpperCase(), conductor, ruta, estado };
    
    // 3. ACTUALIZAR LA MEMORIA
    let db_actual = JSON.parse(localStorage.getItem('kiai_despachos')) || [];
    db_actual.unshift(nuevo); 
    localStorage.setItem('kiai_despachos', JSON.stringify(db_actual));

    // 4. ACTUALIZAR VARIABLE GLOBAL
    // Esto es vital para que la tabla sepa que hay datos nuevos
    if (typeof DESPACHOS_DATOS !== 'undefined') {
        DESPACHOS_DATOS = db_actual;
    }

    // 5. RE-DIBUJAR Y FORZAR VISTA (Aquí estaba el truco)
    // Llamamos a verSubmodulo para que reconstruya el HTML con el nuevo dato
    if (typeof verSubmodulo === 'function') {
        verSubmodulo('despachos', 'Gestión de Despachos');
    } else if (typeof renderizarDespachos === 'function') {
        renderizarDespachos(); 
    }

    // 6. Cerrar modal y avisar
    cerrarModalGeneral('modal-despacho');

    // Mensaje de éxito
    alert("🚀 Despacho programado con éxito");

    // Ya NO deberías necesitar el location.reload() con el cambio del Paso 5
};

// Función para cambiar la contraseña
window.editarUsuario = function(nit) {
    let db_usuarios = JSON.parse(localStorage.getItem('kiai_users')) || [];
    const user = db_usuarios.find(u => u.nit === nit);
    const nuevaPass = prompt(`Ingrese la nueva contraseña para ${nit}:`, user.pass);
    
    if(nuevaPass !== null && nuevaPass.trim() !== "") {
        user.pass = nuevaPass;
        localStorage.setItem('kiai_users', JSON.stringify(db_usuarios));
        alert("Usuario actualizado correctamente");
        verSubmodulo('usuarios', 'Roles');
    }
};
window.exportarUsuariosJSON = function() {
    console.log("Exportando...");
    const data = localStorage.getItem('kiai_users') || "[]";
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "respaldo_usuarios.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

window.importarUsuariosJSON = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const res = JSON.parse(e.target.result);
            localStorage.setItem('kiai_users', JSON.stringify(res));
            alert("✅ Importado");
            verSubmodulo('usuarios', 'Roles'); // Esto recarga la tabla
        } catch(err) { alert("Error en el archivo"); }
    };
    reader.readAsText(file);
};
// FUNCIÓN PARA EXPORTAR TODO EL SISTEMA (USUARIOS, PASAJEROS, VEHÍCULOS, ETC)
window.exportarSistemaCompleto = function() {
    const backup = {
        usuarios: localStorage.getItem('kiai_users'),
        viajeros: localStorage.getItem('kiai_viajeros'),
        vehiculos: localStorage.getItem('kiai_vehiculos'),
        conductores: localStorage.getItem('kiai_conductores'),
        despachos: localStorage.getItem('kiai_despachos')
    };

    const dataStr = JSON.stringify(backup);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `KIAI_BACKUP_TOTAL_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    alert("✅ Archivo de respaldo total creado con éxito.");
};

// FUNCIÓN PARA IMPORTAR EL RESPALDO Y RESTAURAR TODO
window.importarSistemaCompleto = function(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const backup = JSON.parse(e.target.result);
            if (confirm("⚠️ Esto reemplazará todos los datos actuales del sistema. ¿Deseas continuar?")) {
                if (backup.usuarios) localStorage.setItem('kiai_users', backup.usuarios);
                if (backup.viajeros) localStorage.setItem('kiai_viajeros', backup.viajeros);
                if (backup.vehiculos) localStorage.setItem('kiai_vehiculos', backup.vehiculos);
                if (backup.conductores) localStorage.setItem('kiai_conductores', backup.conductores);
                if (backup.despachos) localStorage.setItem('kiai_despachos', backup.despachos);
                
                alert("✅ ¡Sistema restaurado! La página se recargará.");
                location.reload(); 
            }
        } catch (err) {
            alert("❌ Error: El archivo no es un respaldo válido de KIAI.");
        }
    };
    reader.readAsText(file);
};
window.cambiarEstadoVehiculo = function(index) {
    // 1. Verificamos que el vehículo exista
    if (VEHICULOS_DATOS[index]) {
        // 2. Cambiamos el estado (si es Autorizado pasa a No Autorizado y viceversa)
        if (VEHICULOS_DATOS[index].estado === 'Autorizado') {
            VEHICULOS_DATOS[index].estado = 'No Autorizado';
        } else {
            VEHICULOS_DATOS[index].estado = 'Autorizado';
        }

        // 3. Guardamos en el localStorage (usando la clave que usas para vehículos)
        localStorage.setItem('kiai_vehiculos', JSON.stringify(VEHICULOS_DATOS));

        // 4. Refrescamos la vista para ver el cambio de color
        verSubmodulo('despachos', 'Vehículos');
    }
};
window.eliminarConductor = function(index) {
    if(confirm("¿Estás seguro de eliminar a este conductor?")) {
        CONDUCTORES_DATOS.splice(index, 1); //
        localStorage.setItem('kiai_conductores', JSON.stringify(CONDUCTORES_DATOS)); //
        verSubmodulo('conductores', 'Conductores'); // Refresca la tabla
    }
};
// Asegúrate de que esta función exista en tu script.js
function renderizarConductores() {
    const tabla = document.querySelector('#tabla-conductores tbody'); // Usa el ID de tu tabla
    if (!tabla) return;

    tabla.innerHTML = ""; // Limpiamos la tabla vieja

    CONDUCTORES_DATOS.forEach((con, index) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${con.nombre}</td>
            <td>${con.cedula}</td>
            <td style="color: #EF7B18; font-weight: bold;">${con.placaAsignada}</td>
            <td><span class="badge-vigente">${con.estado}</span></td>
            <td>
                <button onclick="eliminarConductor(${index})" class="btn-delete">🗑️</button>
            </td>
        `;
        tabla.appendChild(fila);
    });
}

// AHORA, modifica tu función de guardar:
window.guardarTodoUnificado = function() {
    const nombre = document.getElementById('cd-nombre').value;
    const cedula = document.getElementById('cd-cedula').value;
    const placaIn = document.getElementById('cd-placa').value.trim().toUpperCase(); 
    const modeloIn = document.getElementById('cd-modelo').value;

    if (!nombre || !placaIn) return alert("Faltan datos");

    // 1. Guardar en los arreglos de memoria
    VEHICULOS_DATOS.push({ 
        placa: placaIn, 
        modelo: modeloIn, 
        estado: 'Autorizado' 
    });

    CONDUCTORES_DATOS.push({ 
        nombre: nombre, 
        cedula: cedula, 
        placaAsignada: placaIn, 
        estado: 'Vigente' 
    });

    // 2. Guardar en LocalStorage para que no se borre al reiniciar
    localStorage.setItem('kiai_vehiculos', JSON.stringify(VEHICULOS_DATOS));
    localStorage.setItem('kiai_conductores', JSON.stringify(CONDUCTORES_DATOS));

    // --- PASO CRÍTICO: RE-DIBUJAR LA TABLA AHORA MISMO ---
    // Busca la función que usas para llenar la tabla de conductores y llámala aquí.
    // Si no tienes una, aquí te dejo cómo debería llamarse:
    if (typeof mostrarConductores === 'function') {
        mostrarConductores(); 
    } else if (typeof renderizarConductores === 'function') {
        renderizarConductores();
    }

    // Si también tienes selects (listas desplegables) de placas, actualízalos
    if (typeof cargarPlacasEnSelects === 'function') {
        cargarPlacasEnSelects();
    }

    // 3. Cerrar y avisar
    cerrarModalGeneral('modal-conductor');
    alert("¡Conductor registrado y tabla actualizada!");
};
function mostrarConductores() {
    const cuerpoTabla = document.querySelector("#tabla-conductores tbody"); // Revisa este ID en tu HTML
    if (!cuerpoTabla) return;

    cuerpoTabla.innerHTML = ""; // Limpia lo que había antes

    CONDUCTORES_DATOS.forEach((conductor) => {
        const fila = `
            <tr>
                <td>${conductor.nombre}</td>
                <td>${conductor.cedula}</td>
                <td style="color: #EF7B18; font-weight: bold;">${conductor.placaAsignada}</td>
                <td><span class="estado-vigente">${conductor.estado}</span></td>
                <td><button class="btn-delete">🗑️</button></td>
            </tr>
        `;
        cuerpoTabla.innerHTML += fila;
    });
}
// --- FUNCIONES PARA ELIMINAR ---

// Función para borrar conductores
window.eliminarConductor = function(index) {
    if(confirm("¿Estás seguro de eliminar a este conductor?")) {
        CONDUCTORES_DATOS.splice(index, 1);
        localStorage.setItem('kiai_conductores', JSON.stringify(CONDUCTORES_DATOS));
        verSubmodulo('conductores', 'Conductores');
    }
};

// Función para borrar vehículos
window.eliminarVehiculo = function(index) {
    if (confirm("¿Estás seguro de que deseas eliminar este vehículo?")) {
        // Elimina del listado de la flota
        VEHICULOS_DATOS.splice(index, 1);
        
        // Guarda la flota actualizada
        localStorage.setItem('kiai_vehiculos', JSON.stringify(VEHICULOS_DATOS));
        
        // Refresca la tabla de vehículos
        verSubmodulo('vehiculos', 'Vehículos');
        
        alert("Vehículo eliminado de la flota.");
    }
};
window.eliminarPasajero = function(index) {
    if (confirm("¿Estás seguro de eliminar a este pasajero?")) {
        // 1. Usar la llave correcta: 'kiai_pasajeros'
        let datosActuales = JSON.parse(localStorage.getItem('kiai_pasajeros')) || [];
        
        // 2. Eliminar del array que acabamos de cargar
        datosActuales.splice(index, 1);
        
        // 3. Guardar de nuevo en la llave correcta: 'kiai_pasajeros'
        localStorage.setItem('kiai_pasajeros', JSON.stringify(datosActuales));
        
        // 4. Refrescar la tabla
        if (typeof verSubmodulo === 'function') {
            verSubmodulo('usuarios', 'Gestión de Pasajeros');
        } else {
            location.reload();
        }
    }
};
window.abrirModalGeneral = function(id) {
    console.log("Intentando abrir modal:", id);
    const modal = document.getElementById(id);
    if (modal) {
        // 1. Quitamos la clase hidden
        modal.classList.remove('hidden');
        // 2. IMPORTANTE: Borramos cualquier estilo manual que lo esté bloqueando
        modal.style.display = 'flex'; 
    } else {
        console.error("No existe un modal con el id:", id);
    }
};
window.cargarOpcionesDespacho = function() {
    const selectPlacas = document.getElementById('desp-placa');
    const selectConductores = document.getElementById('desp-conductor');

    // 1. Buscamos en la memoria del navegador
    const listaVehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const listaConductores = JSON.parse(localStorage.getItem('kiai_conductores')) || [];

    // 2. Llenamos las placas
    selectPlacas.innerHTML = '<option value="">Seleccionar Placa...</option>';
    listaVehiculos.forEach(veh => {
        selectPlacas.innerHTML += `<option value="${veh.placa}">${veh.placa}</option>`;
    });

    // 3. Llenamos los conductores
    selectConductores.innerHTML = '<option value="">Seleccionar Conductor...</option>';
    listaConductores.forEach(cond => {
        const nombreCond = cond.nombre || cond.cedula; 
        selectConductores.innerHTML += `<option value="${nombreCond}">${nombreCond}</option>`;
    });
};
// --- BLOQUE UNIFICADO DE DESPACHOS ---

// Esta función es la que "llena" los cuadritos con los datos de la memoria
window.cargarDatosParaDespacho = function() {
    const selectPlacas = document.getElementById('desp-placa');
    const selectConductores = document.getElementById('desp-conductor');

    // Buscamos lo que tienes guardado en el sistema
    const vehiculos = JSON.parse(localStorage.getItem('kiai_vehiculos')) || [];
    const conductores = JSON.parse(localStorage.getItem('kiai_conductores')) || [];

    // Llenamos las Placas
    if (selectPlacas) {
        selectPlacas.innerHTML = '<option value="">Seleccionar Placa...</option>';
        vehiculos.forEach(v => {
            // Usamos .placa porque así se guarda en tu sistema
            if(v.placa) {
                selectPlacas.innerHTML += `<option value="${v.placa}">${v.placa}</option>`;
            }
        });
    }

    // Llenamos los Conductores
    if (selectConductores) {
        selectConductores.innerHTML = '<option value="">Seleccionar Conductor...</option>';
        conductores.forEach(c => {
            // Usamos .nombre que es lo que arreglamos ahora
            const nombreMostrar = c.nombre || c.cedula || "Sin nombre";
            selectConductores.innerHTML += `<option value="${nombreMostrar}">${nombreMostrar}</option>`;
        });
    }
};

// Esta función es la que abre el modal y da la orden de cargar los datos
window.abrirModalDespacho = function() {
    const modal = document.getElementById('modal-despacho');
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex'; 
        
        // CORRECCIÓN: El nombre debe ser cargarOpcionesDespacho
        if (typeof cargarOpcionesDespacho === 'function') {
            cargarOpcionesDespacho(); 
        } else {
            console.error("No se encontró la función cargarOpcionesDespacho");
        }
    }
};
window.generarPlanilla = function() {
    const datos = JSON.parse(localStorage.getItem('kiai_despachos')) || [];
    
    if (datos.length === 0) {
        return alert("⚠️ No hay despachos para generar la planilla.");
    }

    const ventana = window.open('', '_blank');
    ventana.document.write(`
        <html>
        <head>
            <title>Planilla KIAI</title>
            <style>
                body { font-family: sans-serif; padding: 40px; }
                .header { text-align: center; border-bottom: 3px solid #EF7B18; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
                th { background: #f8fafc; }
                .firma-box { margin-top: 50px; display: flex; justify-content: space-around; }
                .linea { border-top: 1px solid black; width: 200px; text-align: center; padding-top: 5px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h2>KIAI TRANSPORTE - CONTROL DE DESPACHOS</h2>
                <p>Fecha de reporte: ${new Date().toLocaleDateString()}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>FECHA</th><th>HORA</th><th>VEHÍCULO</th><th>CONDUCTOR</th><th>RUTA</th>
                    </tr>
                </thead>
                <tbody>
                    ${datos.map(d => `
                        <tr>
                            <td>${d.fecha}</td>
                            <td>${d.hora}</td>
                            <td>${d.placa}</td>
                            <td>${d.conductor}</td>
                            <td>${d.ruta}</td>
                        </tr>`).join('')}
                </tbody>
            </table>
            <div class="firma-box">
                <div class="linea">Firma Despachador</div>
                <div class="linea">Firma Conductor</div>
            </div>
            <script>window.print();</script>
        </body>
        </html>
    `);
    ventana.document.close();
};
window.guardarNovedad = function() {
    const placa = document.getElementById('nov-placa').value;
    const conductor = document.getElementById('nov-conductor').value;
    const tipo = document.getElementById('nov-tipo').value;
    const descripcion = document.getElementById('nov-desc').value;

    if (!placa || !conductor || !descripcion) {
        return alert("⚠️ Completa todos los campos antes de registrar.");
    }

    const nuevaNovedad = {
        placa,
        conductor,
        tipo,
        descripcion,
        fecha: new Date().toLocaleDateString(),
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    let db = JSON.parse(localStorage.getItem('kiai_novedades')) || [];
    db.unshift(nuevaNovedad);
    localStorage.setItem('kiai_novedades', JSON.stringify(db));

    alert("✅ Novedad registrada con éxito.");
    
    // Esto refresca la pantalla para que veas la novedad en el historial de abajo
    if (typeof verSubmodulo === 'function') {
        verSubmodulo('novedades', 'Novedad Tipo 1');
    }
};
// 1. FUNCIÓN PARA CAMBIAR EL ESTADO (El botón del historial)
window.cambiarEstadoObjeto = function(index) {
    let db = JSON.parse(localStorage.getItem('kiai_objetos_perdidos')) || [];
    
    // Si está en oficina lo pasa a entregado y viceversa
    if (db[index].estado === "En Custodia") {
        db[index].estado = "Entregado";
    } else {
        db[index].estado = "En Custodia";
    }

    localStorage.setItem('kiai_objetos_perdidos', JSON.stringify(db));
    
    // Refrescar la vista para ver el cambio de color e icono
    if (typeof verSubmodulo === 'function') {
        verSubmodulo('novedades', 'Novedad Tipo 2');
    }
};

// 2. FUNCIÓN PARA GUARDAR NUEVOS OBJETOS (El botón morado)
window.guardarObjetoPerdido = function() {
    const objeto = document.getElementById('obj-nombre').value;
    const placa = document.getElementById('obj-placa').value;
    const estado = document.getElementById('obj-estado').value; 
    const descripcion = document.getElementById('obj-desc').value;

    if (!objeto || !placa || !descripcion) {
        return alert("⚠️ Por favor completa los campos del objeto.");
    }

    const nuevoObjeto = {
        objeto: objeto.toUpperCase(),
        placa: placa,
        estado: estado,
        descripcion: descripcion,
        fecha: new Date().toLocaleDateString()
    };

    let db = JSON.parse(localStorage.getItem('kiai_objetos_perdidos')) || [];
    db.unshift(nuevoObjeto);
    localStorage.setItem('kiai_objetos_perdidos', JSON.stringify(db));

    alert("📦 Objeto registrado correctamente.");
    
    if (typeof verSubmodulo === 'function') {
        verSubmodulo('novedades', 'Novedad Tipo 2');
    }
};
window.generarReporteObjetos = function() {
    const datos = JSON.parse(localStorage.getItem('kiai_objetos_perdidos')) || [];
    
    if (datos.length === 0) {
        return alert("No hay objetos registrados para generar el reporte.");
    }

    const ventanaReporte = window.open('', '_blank');
    
    // Construimos las filas de la tabla
    let tablaContenido = datos.map(item => `
        <tr>
            <td>${item.fecha}</td>
            <td style="font-weight:bold;">${item.objeto}</td>
            <td>${item.placa}</td>
            <td style="color: ${item.estado === 'Entregado' ? 'green' : 'red'}; font-weight:bold;">
                ${item.estado}
            </td>
            <td>${item.descripcion}</td>
        </tr>
    `).join('');

    ventanaReporte.document.write(`
        <html>
        <head>
            <title>Reporte_Objetos_KIAI_${new Date().toLocaleDateString()}</title>
            <style>
                @page { size: portrait; margin: 1cm; }
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.5; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                .empresa { font-size: 24px; font-weight: bold; margin: 0; }
                .titulo { font-size: 18px; color: #666; margin: 5px 0; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th { background-color: #f8fafc; color: #475569; font-weight: bold; text-transform: uppercase; font-size: 12px; }
                th, td { border: 1px solid #cbd5e1; padding: 12px; text-align: left; font-size: 13px; }
                tr:nth-child(even) { background-color: #f1f5f9; }
                .firma { margin-top: 50px; display: flex; justify-content: space-between; }
                .campo-firma { border-top: 1px solid #000; width: 200px; text-align: center; padding-top: 5px; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="header">
                <p class="empresa">KIAI TRANSPORTE S.A.S</p>
                <p class="titulo">CONTROL DE OBJETOS EXTRAVIADOS Y HALLAZGOS</p>
                <p style="font-size: 12px;">Generado el: ${new Date().toLocaleString()}</p>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Descripción del Objeto</th>
                        <th>Vehículo</th>
                        <th>Estado Actual</th>
                        <th>Observaciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${tablaContenido}
                </tbody>
            </table>

            <div class="firma">
                <div class="campo-firma">Firma Responsable KIAI</div>
                <div class="campo-firma">Firma Recibido (Cliente)</div>
            </div>

            <script>
                // Espera a que cargue y abre el menú de impresión/guardado
                window.onload = function() { 
                    window.print(); 
                    // Opcional: window.close(); // Cierra la pestaña después de imprimir
                }
            </script>
        </body>
        </html>
    `);

    ventanaReporte.document.close();
};
window.generarReporteNovedades = function() {
    const datos = JSON.parse(localStorage.getItem('kiai_novedades')) || [];
    
    if (datos.length === 0) {
        return alert("No hay novedades registradas para generar el reporte.");
    }

    const ventanaReporte = window.open('', '_blank');
    
    let tablaContenido = datos.map(item => {
        // Esta línea es la clave: busca 'tipoNovedad', 'tipo' o usa 'Novedad' por defecto
        const nombreNovedad = item.tipoNovedad || item.tipo || item.categoria || 'Novedad General';
        
        return `
            <tr>
                <td>${item.fecha || 'N/A'}</td>
                <td style="font-weight:bold; color:#b91c1c;">${nombreNovedad}</td>
                <td>${item.placa}</td>
                <td>${item.conductor}</td>
                <td>${item.descripcion}</td>
            </tr>
        `;
    }).join('');

    ventanaReporte.document.write(`
        <html>
        <head>
            <title>Reporte_Operativo_KIAI</title>
            <style>
                body { font-family: 'Segoe UI', sans-serif; padding: 20px; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; font-size: 12px; }
                th { background-color: #f1f5f9; text-transform: uppercase; }
                .firma { margin-top: 50px; display: flex; justify-content: space-around; }
                .linea { border-top: 1px solid #000; width: 220px; text-align: center; padding-top: 5px; font-size: 11px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h2 style="margin:0;">KIAI TRANSPORTE S.A.S</h2>
                <h3 style="margin:5px 0; color: #475569;">REPORTE OPERATIVO DE NOVEDADES</h3>
                <p style="font-size: 11px;">Generado el: ${new Date().toLocaleString()}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Fecha/Hora</th>
                        <th>Tipo de Novedad</th>
                        <th>Vehículo</th>
                        <th>Conductor</th>
                        <th>Descripción de los hechos</th>
                    </tr>
                </thead>
                <tbody>
                    ${tablaContenido}
                </tbody>
            </table>
            <div class="firma">
                <div class="linea">Revisado por Operaciones</div>
                <div class="linea">Firma del Conductor / Responsable</div>
            </div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `);
    ventanaReporte.document.close();
};
window.guardarAlistamiento = function() {
    const placa = document.getElementById('ali-placa').value;
    const km = document.getElementById('ali-km').value;
    
    // Verificamos que todos los checks estén marcados
    const checks = [
        document.getElementById('chk-frenos').checked,
        document.getElementById('chk-luces').checked,
        document.getElementById('chk-niveles').checked,
        document.getElementById('chk-llantas').checked,
        document.getElementById('chk-limpieza').checked,
        document.getElementById('chk-documentos').checked
    ];

    if (!placa || !km) return alert("Por favor seleccione placa y kilometraje.");
    
    if (checks.includes(false)) {
        return alert("⚠️ ATENCIÓN: No puede salir a ruta si no cumple con todos los puntos de seguridad.");
    }

    const registro = {
        placa: placa,
        km: km,
        fecha: new Date().toLocaleString(),
        estado: "Apto para Salida"
    };

    let db = JSON.parse(localStorage.getItem('kiai_alistamientos')) || [];
    db.unshift(registro);
    localStorage.setItem('kiai_alistamientos', JSON.stringify(db));

    alert("¡Protocolo exitoso! Vehículo " + placa + " autorizado para salir.");
    verSubmodulo('mantenimiento', 'Protocolo Alistamiento');
};
window.generarReporteAlistamiento = function() {
    const datos = JSON.parse(localStorage.getItem('kiai_alistamientos')) || [];
    
    if (datos.length === 0) {
        return alert("No hay registros de alistamiento para generar el reporte.");
    }

    const ventana = window.open('', '_blank');
    
    let tablaContenido = datos.map(item => `
        <tr>
            <td>${item.fecha}</td>
            <td style="font-weight:bold;">${item.placa}</td>
            <td>${Number(item.km).toLocaleString()} km</td>
            <td style="color: #16a34a; font-weight:bold;">APTO ✅</td>
            <td style="font-size: 10px;">Checklist Completo (Frenos, Luces, Niveles, Llantas, Aseo, Docs)</td>
        </tr>
    `).join('');

    ventana.document.write(`
        <html>
        <head>
            <title>Reporte_Alistamiento_KIAI</title>
            <style>
                body { font-family: 'Arial', sans-serif; padding: 30px; color: #333; }
                .header { text-align: center; border-bottom: 3px solid #ff8c00; padding-bottom: 10px; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                th { background-color: #f8fafc; font-size: 12px; text-transform: uppercase; }
                .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #64748b; }
                .sello { border: 2px solid #16a34a; color: #16a34a; display: inline-block; padding: 10px; font-weight: bold; transform: rotate(-5deg); margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1 style="margin:0; color: #1e293b;">KIAI TRANSPORTE S.A.S</h1>
                <h2 style="margin:5px 0; color: #ff8c00;">CONTROL PRE-OPERATIVO DIARIO</h2>
                <p>Certificación de Inspección Técnica y de Seguridad</p>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>Fecha y Hora</th>
                        <th>Vehículo</th>
                        <th>KM Salida</th>
                        <th>Estado</th>
                        <th>Observaciones de Seguridad</th>
                    </tr>
                </thead>
                <tbody>
                    ${tablaContenido}
                </tbody>
            </table>

            <div style="text-align: right;">
                <div class="sello">VEHÍCULOS INSPECCIONADOS</div>
            </div>

            <div class="footer">
                <p>Este documento certifica que los vehículos listados cumplieron con el protocolo de alistamiento antes de iniciar operación.</p>
                <hr style="width: 200px; margin-top: 40px;">
                <p>Firma Responsable Seguridad Vial</p>
            </div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `);
    ventana.document.close();
};
window.reimprimirCertificado = function(index) {
    const datos = JSON.parse(localStorage.getItem('kiai_alistamientos')) || [];
    const item = datos[index]; // Solo agarramos el que clickeaste

    if (!item) return;

    const ventana = window.open('', '_blank');
    ventana.document.write(`
        <html>
        <head>
            <title>Certificado_${item.placa}</title>
            <style>
                body { font-family: sans-serif; padding: 40px; text-align: center; }
                .cert-box { border: 5px double #1e293b; padding: 30px; border-radius: 15px; }
                .header h1 { color: #ff8c00; margin: 0; }
                .info { margin: 30px 0; text-align: left; font-size: 1.2rem; }
                .sello { border: 3px solid #16a34a; color: #16a34a; display: inline-block; padding: 10px 20px; font-weight: bold; text-transform: uppercase; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="cert-box">
                <div class="header">
                    <h1>KIAI TRANSPORTE S.A.S</h1>
                    <p>NIT: 900000000</p>
                    <hr>
                    <h3>CERTIFICADO INDIVIDUAL DE ALISTAMIENTO</h3>
                </div>
                <div class="info">
                    <p><b>FECHA DE INSPECCIÓN:</b> ${item.fecha}</p>
                    <p><b>VEHÍCULO (PLACA):</b> ${item.placa}</p>
                    <p><b>KILOMETRAJE DE SALIDA:</b> ${Number(item.km).toLocaleString()} KM</p>
                    <p><b>RESULTADO:</b> <span style="color:#16a34a;">APTO PARA OPERAR</span></p>
                </div>
                <p style="font-size: 0.9rem; color: #666;">Este vehículo ha superado las pruebas de frenos, luces, niveles y seguridad vial obligatorias.</p>
                <div class="sello">✅ Inspeccionado</div>
                <div style="margin-top: 50px; border-top: 1px solid #000; width: 250px; margin-left: auto; margin-right: auto; padding-top: 5px;">
                    Firma Responsable
                </div>
            </div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `);
    ventana.document.close();
};
window.filtrarPorPlaca = function() {
    try {
        const input = document.getElementById('busqueda-placa');
        if (!input) return; // Si no encuentra el input, no hace nada

        const texto = input.value.toUpperCase();
        const filas = document.querySelectorAll('.fila-historial');

        filas.forEach(fila => {
            const placa = fila.getAttribute('data-placa');
            // Verificamos que la placa exista antes de usar .includes
            if (placa) {
                fila.style.display = placa.includes(texto) ? '' : 'none';
            }
        });
    } catch (error) {
        console.error("Error en el filtro:", error);
    }
};
// Filtro específico para la tabla de mantenimiento
window.filtrarMantenimiento = function() {
    try {
        const input = document.getElementById('busqueda-mant-placa');
        if (!input) return;

        const texto = input.value.toUpperCase();
        const filas = document.querySelectorAll('.fila-mantenimiento');

        filas.forEach(fila => {
            const placa = fila.getAttribute('data-placa');
            if (placa) {
                fila.style.display = placa.includes(texto) ? '' : 'none';
            }
        });
    } catch (error) {
        console.error("Error en filtro de mantenimiento:", error);
    }
};
// --- FUNCIONES PARA MANTENIMIENTO PREVENTIVO ---

// 1. El Filtro de Búsqueda (Blindado para evitar el error de la pantalla blanca)
window.filtrarMantenimiento = function() {
    try {
        const input = document.getElementById('busqueda-mant-placa');
        if (!input) return;

        const texto = input.value.toUpperCase();
        const filas = document.querySelectorAll('.fila-mantenimiento');

        filas.forEach(fila => {
            const placa = fila.getAttribute('data-placa');
            if (placa) {
                fila.style.display = placa.includes(texto) ? '' : 'none';
            }
        });
    } catch (error) {
        console.error("Error en el filtro de preventivo:", error);
    }
};

// Función para guardar sin reiniciar la página
window.guardarMantenimiento = function() {
    const placa = document.getElementById('mant-placa').value;
    const km = document.getElementById('mant-km').value;
    const servicio = document.getElementById('mant-servicio').value;

    if (!placa || !km) {
        alert("⚠️ Por favor completa la placa y el kilometraje");
        return;
    }

    const mantenimientos = JSON.parse(localStorage.getItem('kiai_mantenimientos')) || [];
    const proximoKm = parseInt(km) + 5000;

    const nuevoMant = {
        fecha: new Date().toLocaleString(),
        placa: placa,
        servicio: servicio,
        km: km,
        proximoKm: proximoKm
    };

    mantenimientos.unshift(nuevoMant);
    localStorage.setItem('kiai_mantenimientos', JSON.stringify(mantenimientos));
    
    // MENSAJE DE ÉXITO SIN RECARGAR
    alert("✅ Mantenimiento registrado");
    
    // En lugar de reload(), llamamos a la función que pinta el módulo
    // para que la tabla se actualice sola (asumiendo que tu función principal es cargarModulo)
    if(typeof cargarModulo === 'function') {
        cargarModulo('Mantenimiento', 'Preventivo');
    }
};

// Función para descargar el Certificado Individual REAL
window.reimprimirMantenimiento = function(index) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const mantenimientos = JSON.parse(localStorage.getItem('kiai_mantenimientos')) || [];
    const m = mantenimientos[index];

    // Diseño del Certificado
    doc.setFontSize(20);
    doc.text("CERTIFICADO DE MANTENIMIENTO", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`KIAI TRANSPORTE - Seguridad y Confianza`, 105, 30, { align: "center" });
    
    doc.line(20, 35, 190, 35);
    
    doc.text(`Fecha de Servicio: ${m.fecha}`, 20, 50);
    doc.text(`Placa del Vehículo: ${m.placa}`, 20, 60);
    doc.text(`Tipo de Servicio: ${m.servicio}`, 20, 70);
    doc.text(`Kilometraje del Registro: ${Number(m.km).toLocaleString()} km`, 20, 80);
    doc.text(`Próximo Mantenimiento: ${Number(m.proximoKm).toLocaleString()} km`, 20, 90);
    
    doc.text("__________________________", 105, 130, { align: "center" });
    doc.text("Firma Responsable Técnico", 105, 140, { align: "center" });

    doc.save(`Certificado_${m.placa}_${m.servicio}.pdf`);
};

// Función para descargar el Reporte Grupal (Tabla Completa)
window.generarReporteMantenimiento = function() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const mantenimientos = JSON.parse(localStorage.getItem('kiai_mantenimientos')) || [];

    doc.text("HISTORIAL COMPLETO DE MANTENIMIENTOS - KIAI", 14, 15);

    const filas = mantenimientos.map(m => [
        m.fecha, 
        m.placa, 
        m.servicio, 
        `${Number(m.km).toLocaleString()} km`, 
        `${Number(m.proximoKm).toLocaleString()} km`
    ]);

    doc.autoTable({
        head: [['FECHA', 'PLACA', 'SERVICIO', 'KM REGISTRO', 'PRÓXIMO']],
        body: filas,
        startY: 25,
        theme: 'striped'
    });

    doc.save("Reporte_General_Mantenimientos.pdf");
};

// Eliminar Terminal
window.eliminarTerminal = function(index) {
    if(confirm("¿Estás seguro de eliminar esta terminal?")) {
        const terminales = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
        terminales.splice(index, 1);
        localStorage.setItem('kiai_terminales', JSON.stringify(terminales));
        if(typeof cargarModulo === 'function') cargarModulo('Paramétricas', 'Terminales');
    }
};
window.filtrarPorMunicipio = function() {
    const seleccion = document.getElementById('filtro-municipio').value.toUpperCase();
    const filas = document.querySelectorAll('.fila-terminal');

    filas.forEach(fila => {
        const ciudadFila = fila.getAttribute('data-ciudad');
        
        if (seleccion === "TODOS") {
            fila.style.display = ''; // Muestra todo
        } else {
            // Muestra solo si coincide con la selección
            fila.style.display = (ciudadFila === seleccion) ? '' : 'none';
        }
    });
};
// Función para filtrar la tabla automáticamente al elegir municipio
window.actualizarTablaPorMunicipio = function() {
    const municipio = document.getElementById('term-municipio').value;
    const tabla = document.getElementById('tabla-terminales-filtro');
    const titulo = document.getElementById('titulo-tabla');
    
    if (!municipio) {
        tabla.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:30px; color:#94a3b8;">Seleccione un municipio arriba para ver sus terminales</td></tr>';
        titulo.innerText = "Terminales Registradas";
        return;
    }

    const terminales = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
    // Filtramos solo las que coincidan con el municipio seleccionado
    const filtradas = terminales.filter(t => t.ciudad === municipio);
    
    titulo.innerText = `Terminales en ${municipio}`;
    
    if (filtradas.length === 0) {
        tabla.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:30px; color:#94a3b8;">No hay terminales registradas en ${municipio}</td></tr>`;
    } else {
        tabla.innerHTML = filtradas.map((t, index) => `
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding:12px; font-weight:bold;">${t.nombre}</td>
                <td style="padding:12px;">${t.direccion || 'N/A'}</td>
                <td style="padding:12px;">${t.telefono || 'N/A'}</td>
                <td style="padding:12px; text-align:right;">
                    <button onclick="eliminarTerminal(${index})" style="background:#ff4d4d; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">🗑️</button>
                </td>
            </tr>`).join('');
    }
};
window.eliminarTerminalLocal = function(nombre, ciudad) {
    if (confirm(`¿Deseas eliminar la terminal ${nombre}?`)) {
        // 1. Obtener lo que hay guardado
        let terminales = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
        
        // 2. Filtrar para quitar la que elegiste
        terminales = terminales.filter(t => !(t.nombre === nombre && t.ciudad === ciudad));
        
        // 3. Guardar la lista limpia
        localStorage.setItem('kiai_terminales', JSON.stringify(terminales));
        
        // 4. Actualizar la vista
        actualizarTablaTerminales();
    }
};

window.guardarNuevaRuta = function(event) {
    if(event) event.preventDefault();

    const origen = document.getElementById('ruta-origen').value;
    const destino = document.getElementById('ruta-destino').value;
    const duracion = document.getElementById('ruta-duracion').value;
    const precio = document.getElementById('ruta-precio').value;

    if (!origen || !destino || origen === destino) {
        alert("⚠️ Seleccione origen y destino válidos (no pueden ser iguales)");
        return;
    }

    const rutas = JSON.parse(localStorage.getItem('kiai_rutas')) || [];
    rutas.push({ origen, destino, duracion, precio });
    localStorage.setItem('kiai_rutas', JSON.stringify(rutas));

    alert("✅ Ruta creada exitosamente");
    actualizarTablaRutas();
};

window.actualizarTablaRutas = function() {
    const tabla = document.getElementById('tabla-rutas-body');
    const rutas = JSON.parse(localStorage.getItem('kiai_rutas')) || [];

    if (rutas.length === 0) {
        tabla.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px;">No hay rutas creadas.</td></tr>';
        return;
    }

    tabla.innerHTML = rutas.map((r, index) => `
        <tr style="border-bottom: 1px solid #eee;">
            <td style="padding:12px;">
                <div style="font-weight:bold; color:#1e293b;">${r.origen}</div>
                <div style="font-size:0.8rem; color:#94a3b8;">➡️ ${r.destino}</div>
            </td>
            <td style="padding:12px; color:#64748b;">${r.duracion}</td>
            <td style="padding:12px; color:#EF7B18; font-weight:bold;">$${Number(r.precio).toLocaleString()}
        </td>
                <button onclick="eliminarRuta(${index})" style="background:none; border:none; cursor:pointer;">🗑️</button>
            </td>
        </tr>
    `).join('');
};
window.cargarTerminalesPorDepto = function() {
    const depto = document.getElementById('term-depto').value;
    const selectTerminal = document.getElementById('term-nombre-select');
    
    if (!depto) {
        selectTerminal.innerHTML = '<option value="">-- Primero elija departamento --</option>';
        return;
    }

    const terminales = window.redNacionalKIAI[depto];
    selectTerminal.innerHTML = '<option value="">-- Seleccione la Terminal --</option>' + 
        terminales.map(t => `<option value="${t}">${t}</option>`).join('');
    
    // Opcional: Refrescar la tabla para mostrar solo las de ese departamento
    actualizarTablaTerminales();
};
// 1. BASE DE DATOS NACIONAL (Asegúrate de que esté fuera de cualquier función)
window.redNacionalKIAI = {
    "Antioquia": [
        "Medellín (Norte)", "Medellín (Sur)", "Caucasia", "Apartadó", 
        "Turbo", "Carepa", "Chigorodó", "Dabeiba", "Nariño (Antioquia)", 
        "Sonsón", "Rionegro", "La Ceja", "Yarumal", "Santa Fe de Antioquia",
        "Puerto Berrío", "Urrao", "Jardín"
    ],
    "Costa Caribe": [
        "Cartagena", "Coveñas", "Montería", "Sincelejo", "Santa Marta", 
        "Barranquilla", "Tolú", "Arboletes"
    ],
    "Cundinamarca": [
        "Bogotá (Salitre)", "Bogotá (Norte)", "Bogotá (Sur)", "Girardot", "Villeta"
    ],
    "Valle del Cauca": [
        "Cali", "Buenaventura", "Buga", "Tulua", "Cartago"
    ],
    "Santanderes": [
        "Bucaramanga", "Cúcuta", "Barrancabermeja", "San Gil", "Pamplona"
    ]
};

// 2. Función para llenar ciudades (Asegúrate de que el nombre coincida con el onchange del HTML)
// 1. Filtra las ciudades según el departamento elegido
window.logicaCargarCiudades = function() {
    const depto = document.getElementById('term-depto').value;
    const selectCiudad = document.getElementById('term-ciudad');
    
    if (!depto || !window.redNacionalKIAI[depto]) {
        selectCiudad.innerHTML = '<option value="">-- Seleccione Ciudad --</option>';
        return;
    }

    const ciudades = window.redNacionalKIAI[depto];
    selectCiudad.innerHTML = '<option value="">-- Seleccione Ciudad --</option>' + 
        ciudades.map(c => `<option value="${c}">${c}</option>`).join('');
};

// 2. Busca la cédula del conductor seleccionado y la pone en el campo
window.autocompletarCedula = function() {
    const selectConductor = document.getElementById('term-conductor');
    const opcionSeleccionada = selectConductor.options[selectConductor.selectedIndex];
    const cedula = opcionSeleccionada.getAttribute('data-cedula');
    document.getElementById('term-cedula').value = cedula || "";
};

// 3. FUNCIÓN PARA GUARDAR (confirmarSeleccionTerminal)
window.confirmarSeleccionTerminal = function(event) {
    if(event) event.preventDefault();

    const depto = document.getElementById('term-municipio').value;
    const terminal = document.getElementById('term-nombre-select').value;
    const direccion = document.getElementById('term-direccion').value;
    const telefono = document.getElementById('term-telefono').value;

    if (!depto || !terminal) {
        alert("⚠️ Seleccione Departamento y Terminal");
        return;
    }

    const existentes = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
    existentes.push({
        nombre: terminal,
        ubicacion: depto, // Guardamos el depto
        direccion: direccion || 'No registrada',
        telefono: telefono || 'Sin número'
    });
    
    localStorage.setItem('kiai_terminales', JSON.stringify(existentes));
    
    // Limpiar campos
    document.getElementById('term-direccion').value = '';
    document.getElementById('term-telefono').value = '';
    
    alert("✅ Terminal registrada correctamente");
    // Si tienes una función para refrescar la tabla, llámala aquí
    if(typeof window.actualizarTablaTerminales === 'function') window.actualizarTablaTerminales();
};

// 4. FUNCIÓN PARA MOSTRAR LA TABLA
window.actualizarTablaTerminales = function() {
    const depto = document.getElementById('term-municipio').value;
    const tabla = document.getElementById('tabla-terminales-body');
    
    if (!depto) {
        tabla.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:20px;">Seleccione un departamento</td></tr>';
        return;
    }

    const todas = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
    const filtradas = todas.filter(t => t.ciudad === depto);

    if (filtradas.length === 0) {
        tabla.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:20px;">No hay terminales en ${depto}</td></tr>`;
    } else {
        tabla.innerHTML = filtradas.map((t, index) => `
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding:12px; font-weight:bold;">${t.nombre}</td>
                <td style="padding:12px;">${t.direccion}</td>
                <td style="padding:12px;">${t.telefono}</td>
                <td style="padding:12px; text-align:right;">
                    <button onclick="eliminarTerminalNacional('${t.nombre}', '${t.ciudad}')" style="background:none; border:none; cursor:pointer;">🗑️</button>
                </td>
            </tr>
        `).join('');
    }
};

// 5. FUNCIÓN PARA ELIMINAR
window.eliminarTerminalNacional = function(nombre, depto) {
    if (confirm(`¿Deseas eliminar ${nombre}?`)) {
        let terminales = JSON.parse(localStorage.getItem('kiai_terminales')) || [];
        terminales = terminales.filter(t => !(t.nombre === nombre && t.ciudad === depto));
        localStorage.setItem('kiai_terminales', JSON.stringify(terminales));
        window.actualizarTablaTerminales();
    }
};
window.imprimirAutorizacion = function() {
    const origen = document.getElementById('term-origen').value;
    const destino = document.getElementById('term-ciudad').value;
    const placa = document.getElementById('term-placa').value;
    const conductor = document.getElementById('term-conductor').value;
    const cedula = document.getElementById('term-cedula').value;
    const fecha = new Date().toLocaleString();

    if (!destino || !placa || !cedula) {
        alert("⚠️ Por favor completa Origen, Destino, Placa y Cédula.");
        return;
    }

    const ventana = window.open('', '_blank');
    ventana.document.write(`
        <html>
        <head>
            <title>KIAI - Orden de Despacho</title>
            <style>
                body { font-family: 'Segoe UI', sans-serif; padding: 30px; }
                .ticket { border: 3px double #000; padding: 25px; max-width: 600px; margin: auto; }
                .header { text-align: center; border-bottom: 2px solid #333; margin-bottom: 20px; }
                .ruta { display: flex; justify-content: space-between; font-size: 1.4em; font-weight: bold; margin: 20px 0; background: #eee; padding: 10px; }
                .info { font-size: 1.1em; line-height: 1.6; }
                .footer { margin-top: 40px; text-align: center; font-size: 0.9em; }
            </style>
        </head>
        <body onload="window.print(); window.close();">
            <div class="ticket">
                <div class="header">
                    <h1>KIAI TRANSPORTE</h1>
                    <p>CONTROL NACIONAL DE DESPACHOS</p>
                </div>
                
                <div class="ruta">
                    <span>DE: ${origen.toUpperCase()}</span>
                    <span>➡️</span>
                    <span>A: ${destino.toUpperCase()}</span>
                </div>

                <div class="info">
                    <p><b>FECHA DE SALIDA:</b> ${fecha}</p>
                    <p><b>VEHÍCULO (PLACA):</b> <span style="font-size: 1.3em;">${placa.toUpperCase()}</span></p>
                    <p><b>CONDUCTOR:</b> ${conductor.toUpperCase()}</p>
                    <p><b>DOCUMENTO:</b> CC. ${cedula}</p>
                    <p><b>AUTORIZACIÓN:</b> VÁLIDA POR 24 HORAS</p>
                </div>

                <div style="margin-top: 60px; display: flex; justify-content: space-around; text-align: center;">
                    <div>________________________<br>Firma Despachador</div>
                    <div>________________________<br>Firma Conductor</div>
                </div>

                <div class="footer">Este documento autoriza el ingreso a las terminales aliadas de la Red KIAI.</div>
            </div>
        </body>
        </html>
    `);
    ventana.document.close();
};
window.autocompletarCedula = function() {
    const selectConductor = document.getElementById('term-conductor');
    const inputCedula = document.getElementById('term-cedula');
    
    if (selectConductor.selectedIndex > 0) {
        const opcion = selectConductor.options[selectConductor.selectedIndex];
        const cedula = opcion.getAttribute('data-cedula');
        inputCedula.value = cedula || "Sin documento";
    } else {
        inputCedula.value = "";
    }
};
window.guardarDespacho = function() {
    // Validar que los elementos existan antes de leerlos
    const elOrigen = document.getElementById('term-origen');
    const elDepto = document.getElementById('term-depto');
    const elCiudad = document.getElementById('term-ciudad');
    const elPlaca = document.getElementById('term-placa');
    const elConductor = document.getElementById('term-conductor');
    const elCedula = document.getElementById('term-cedula');

    if (!elPlaca.value || !elConductor.value || !elCiudad.value) {
        alert("❌ Por favor, completa todos los campos.");
        return;
    }

    const despacho = {
        id: Date.now(),
        fecha: new Date().toLocaleString(),
        origen: elOrigen.value,
        depto: elDepto.value,
        destino: elCiudad.value,
        placa: elPlaca.value,
        conductor: elConductor.value,
        cedula: elCedula.value
    };

    let historial = JSON.parse(localStorage.getItem('historial_despachos')) || [];
    historial.push(despacho);
    localStorage.setItem('historial_despachos', JSON.stringify(historial));

    alert("✅ Despacho guardado. Ya puedes imprimir desde la tabla inferior.");
    window.cargarTablaDespachos(); // Refresca la tabla automáticamente
};
window.cargarTablaDespachos = function() {
    const contenedor = document.getElementById('contenedor-tabla-despachos');
    if (!contenedor) return;

    const historial = JSON.parse(localStorage.getItem('historial_despachos')) || [];
    
    contenedor.innerHTML = `
        <div class="card" style="margin-top:20px;">
            <h3>📋 Historial de Despachos</h3>
            <table style="width:100%; border-collapse: collapse; margin-top:15px; text-align:left;">
                <thead>
                    <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
                        <th style="padding:12px;">FECHA</th>
                        <th style="padding:12px;">PLACA</th>
                        <th style="padding:12px;">CONDUCTOR</th>
                        <th style="padding:12px;">ACCIÓN</th>
                    </tr>
                </thead>
                <tbody>
                    ${historial.reverse().map(d => `
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:12px;">${d.fecha}</td>
                            <td style="padding:12px; font-weight:bold;">${d.placa}</td>
                            <td style="padding:12px;">${d.conductor}</td>
                            <td style="padding:12px;">
                                <button onclick="window.imprimirDesdeHistorial('${d.id}')" 
        style="background: #87CBC2; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; display: flex; align-items: center; gap: 5px;">
    🖨️ Imprimir
</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
};

// Esta es la función que hace que el botón de la tabla funcione
window.imprimirDesdeHistorial = function(id) {
    const historial = JSON.parse(localStorage.getItem('historial_despachos')) || [];
    const dato = historial.find(x => x.id.toString() === id.toString());
    
    if (dato) {
        // Creamos una ventana nueva para la impresión
        const ventanaImpresion = window.open('', '_blank');
        ventanaImpresion.document.write(`
            <html>
                <head>
                    <title>Autorización de Despacho - ${dato.placa}</title>
                    <style>
                        body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
                        .ticket { border: 2px solid #000; padding: 20px; max-width: 500px; margin: auto; }
                        h2 { text-align: center; border-bottom: 2px solid #000; }
                        .dato { margin-bottom: 10px; font-size: 18px; }
                        b { text-transform: uppercase; }
                    </style>
                </head>
                <body>
                    <div class="ticket">
                        <h2>ORDEN DE DESPACHO</h2>
                        <div class="dato"><b>Fecha:</b> ${dato.fecha}</div>
                        <div class="dato"><b>Placa:</b> ${dato.placa}</div>
                        <div class="dato"><b>Conductor:</b> ${dato.conductor}</div>
                        <div class="dato"><b>Cédula:</b> ${dato.cedula}</div>
                        <hr>
                        <div class="dato"><b>Origen:</b> ${dato.origen}</div>
                        <div class="dato"><b>Destino:</b> ${dato.destino}</div>
                        <br><br>
                        <div style="text-align:center;">__________________________<br>Firma Autorizada</div>
                    </div>
                </body>
            </html>
        `);
        ventanaImpresion.document.close();
        ventanaImpresion.print(); // Esta línea es la que abre la impresora
    } else {
        alert("No se encontraron los datos para imprimir.");
    }
};
window.guardarNuevaRuta = function() {
    const nombre = document.getElementById('ruta-nombre').value;
    const tiempo = document.getElementById('ruta-tiempo').value;
    const precio = document.getElementById('ruta-precio').value;
    const paradas = document.getElementById('ruta-paradas').value;

    if (!nombre || !precio) {
        alert("❌ El nombre y el precio son obligatorios.");
        return;
    }

    const nuevaRuta = {
        id: Date.now(),
        nombre: nombre,
        tiempo: tiempo,
        precio: precio,
        paradas: paradas
    };

    let rutas = JSON.parse(localStorage.getItem('rutas_configuradas')) || [];
    rutas.push(nuevaRuta);
    localStorage.setItem('rutas_configuradas', JSON.stringify(rutas));

    alert("✅ Ruta agregada exitosamente.");
    
    // Limpiar campos
    document.getElementById('ruta-nombre').value = '';
    document.getElementById('ruta-tiempo').value = '';
    document.getElementById('ruta-precio').value = '';
    document.getElementById('ruta-paradas').value = '';

    window.cargarTablaRutas();
};

window.cargarTablaRutas = function() {
    const contenedor = document.getElementById('contenedor-tabla-rutas');
    if (!contenedor) return;

    const rutas = JSON.parse(localStorage.getItem('rutas_configuradas')) || [];

    contenedor.innerHTML = `
        <div class="card">
            <h3>📋 Rutas Activas</h3>
            <div style="overflow-x: auto; margin-top:15px;">
                <table style="width: 100%; border-collapse: collapse; text-align: left;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 2px solid #e2e8f0;">
                            <th style="padding: 12px;">RUTA</th>
                            <th style="padding: 12px;">TIEMPO</th>
                            <th style="padding: 12px;">VALOR</th>
                            <th style="padding: 12px; text-align:center;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rutas.length === 0 ? '<tr><td colspan="4" style="text-align:center; padding:20px;">No hay rutas creadas.</td></tr>' : 
                        rutas.map(r => `
                            <tr style="border-bottom: 1px solid #edf2f7;">
                                <td style="padding: 12px;">
                                    <div style="font-weight:bold;">${r.nombre}</div>
                                    <div style="font-size:0.8rem; color:gray;">${r.paradas}</div>
                                </td>
                                <td style="padding: 12px;">${r.tiempo}</td>
                                <td style="padding: 12px; font-weight:bold; color:#16a34a;">$${Number(r.precio).toLocaleString()}</td>
                                <td style="padding: 12px; text-align:center;">
                                    <button onclick="window.eliminarRuta(${r.id})" style="background:none; border:none; color:#dc2626; cursor:pointer; font-size:1.2rem;">
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

window.eliminarRuta = function(id) {
    if(confirm("¿Estás seguro de eliminar esta ruta?")) {
        let rutas = JSON.parse(localStorage.getItem('rutas_configuradas')) || [];
        rutas = rutas.filter(r => r.id !== id);
        localStorage.setItem('rutas_configuradas', JSON.stringify(rutas));
        window.cargarTablaRutas();
    }
};
window.filtrarPasajeros = function() {
    const texto = document.getElementById('buscadorPasajero').value.toLowerCase();
    const todos = JSON.parse(localStorage.getItem('kiai_pasajeros')) || [];
    const cuerpoTabla = document.getElementById('tabla-pasajeros-body');

    if (!cuerpoTabla) return;

    // Filtramos los datos
    const filtrados = todos.filter(p => 
        p.nombre.toLowerCase().includes(texto) || 
        p.destino.toLowerCase().includes(texto)
    );

    // Si no hay resultados, mostramos un mensaje
    if (filtrados.length === 0) {
        cuerpoTabla.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:20px; color:gray;">No se encontraron coincidencias</td></tr>';
        return;
    }

    // Dibujamos las filas filtradas (Usa el mismo diseño de tu tabla original)
    cuerpoTabla.innerHTML = filtrados.map((p, index) => `
        <tr style="border-bottom: 1px solid #edf2f7;">
            <td style="padding: 12px;"><strong>${p.nombre}</strong></td>
            <td style="padding: 12px;">${p.cedula}</td>
            <td style="padding: 12px;">${p.celular || 'N/A'}</td>
            <td style="padding: 12px; font-weight: bold; color: #EF7B18;">${p.placa || 'Sin asignar'}</td>
            <td style="padding: 12px;">${p.destino}</td>
            <td style="text-align: center; font-weight: bold; color: #EF7B18;">${p.asiento}</td>
            <td style="font-weight: bold; color: #EF7B18;">$${p.valor}</td>
            <td style="padding: 12px; text-align: center;">
                <button onclick="eliminarPasajero(${index})" 
                        style="background:none; border:none; color:#dc2626; cursor:pointer; font-size: 1.1rem;">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
};