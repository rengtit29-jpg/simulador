/**
 * Cambia la pestaña activa y el botón seleccionado en la interfaz.
 * @param {string} tabId - Identificador del panel ('loteria', 'tienda', 'bus').
 * @param {HTMLElement} boton - Botón presionado por el usuario.
 * @returns {void}
 */
function mostrarTab(tabId, boton) {
    document.querySelectorAll(".panel").forEach(panel => panel.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    document.getElementById(tabId).classList.add("active");
    boton.classList.add("active");
}

/* =========================================================================
   1. SIMULACIÓN DE LOTERÍA (SIN MODIFICACIONES)
   ========================================================================= */

/**
 * Construye el tablero de números del 1 al 45 para seleccionar el boleto.
 * @returns {void}
 */
function inicializarTableroLoteria() {
    const tablero = document.getElementById("loteria-tablero");
    if (!tablero) return;

    tablero.innerHTML = "";
    for (let n = 1; n <= 45; n++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "num-ball";
        btn.dataset.num = String(n);
        btn.textContent = String(n);
        btn.onclick = () => alternarNumeroTablero(n);
        tablero.appendChild(btn);
    }
    sincronizarTableroDesdeInput();
}

/**
 * Lee los números válidos del campo de texto del boleto.
 * @returns {number[]} Arreglo de números únicos entre 1 y 45.
 */
function obtenerBoletoDesdeInput() {
    const raw = document.getElementById("lot-boleto").value;
    const nums = raw
        .split(",")
        .map(n => parseInt(n.trim(), 10))
        .filter(n => !isNaN(n) && n >= 1 && n <= 45);
    return Array.from(new Set(nums));
}

/**
 * Marca o desmarca un número en el tablero y actualiza el campo de texto.
 * @param {number} numero - Número seleccionado entre 1 y 45.
 * @returns {void}
 */
function alternarNumeroTablero(numero) {
    let seleccionados = obtenerBoletoDesdeInput();
    if (seleccionados.includes(numero)) {
        seleccionados = seleccionados.filter(n => n !== numero);
    } else {
        if (seleccionados.length >= 6) {
            seleccionados.shift();
        }
        seleccionados.push(numero);
    }
    seleccionados.sort((a, b) => a - b);
    document.getElementById("lot-boleto").value = seleccionados.join(", ");
    sincronizarTableroDesdeInput();
}

/**
 * Sincroniza visualmente las bolas seleccionadas del tablero con el input.
 * @returns {void}
 */
function sincronizarTableroDesdeInput() {
    const seleccionados = obtenerBoletoDesdeInput();
    document.querySelectorAll("#loteria-tablero .num-ball").forEach(btn => {
        const num = parseInt(btn.dataset.num, 10);
        btn.classList.toggle("selected", seleccionados.includes(num));
    });
}

/**
 * Genera un boleto aleatorio de 6 números únicos del 1 al 45 y lo muestra.
 * @returns {void}
 */
function boletoAleatorio() {
    const set = new Set();
    while (set.size < 6) {
        set.add(Math.floor(Math.random() * 45) + 1);
    }
    const aleatorios = Array.from(set).sort((a, b) => a - b);
    document.getElementById("lot-boleto").value = aleatorios.join(", ");
    sincronizarTableroDesdeInput();
}

/**
 * Simula sorteos de lotería y calcula probabilidades y balance económico.
 */
class SimulacionLoteria {
    /**
     * Crea una instancia de simulación de lotería.
     * @param {number[]} boletoJugador - Arreglo de 6 números únicos del 1 al 45.
     * @param {number} cantidadSorteos - Número total de sorteos a simular.
     * @param {number} [costoBoleto=2] - Costo por boleto en cada sorteo.
     * @param {number} [maxNumero=45] - Límite superior del sorteo.
     */
    constructor(boletoJugador, cantidadSorteos, costoBoleto = 2, maxNumero = 45) {
        this.boletoJugador = boletoJugador;
        this.cantidadSorteos = cantidadSorteos;
        this.costoBoleto = costoBoleto;
        this.maxNumero = maxNumero;
        this.tablaPremios = {
            0: 0,
            1: 0,
            2: 2,
            3: 10,
            4: 100,
            5: 2500,
            6: 100000
        };
    }

    /**
     * Genera una combinación ganadora aleatoria de 6 números sin repetir.
     * @returns {number[]} Números ganadores ordenados de menor a mayor.
     */
    generarSorteo() {
        const sorteo = new Set();
        while (sorteo.size < 6) {
            const numero = Math.floor(Math.random() * this.maxNumero) + 1;
            sorteo.add(numero);
        }
        return Array.from(sorteo).sort((a, b) => a - b);
    }

    /**
     * Cuenta cuántos números del boleto del jugador salieron en el sorteo.
     * @param {number[]} sorteo - Combinación ganadora del sorteo.
     * @returns {number} Cantidad de aciertos (0 a 6).
     */
    contarAciertos(sorteo) {
        return this.boletoJugador.filter(num => sorteo.includes(num)).length;
    }

    /**
     * Ejecuta todos los sorteos y consolida resultados estadísticos y financieros.
     * @returns {object} Resumen de conteos, premios, inversión, ingresos y último sorteo.
     */
    ejecutar() {
        const conteo = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
        let premiosTotales = 0;
        let ultimoSorteo = [];

        for (let i = 0; i < this.cantidadSorteos; i++) {
            ultimoSorteo = this.generarSorteo();
            const aciertos = this.contarAciertos(ultimoSorteo);
            conteo[aciertos]++;
            premiosTotales += this.tablaPremios[aciertos];
        }

        const inversionTotal = this.cantidadSorteos * this.costoBoleto;
        const balanceNeto = premiosTotales - inversionTotal;

        return {
            conteo,
            premiosTotales,
            inversionTotal,
            balanceNeto,
            ultimoSorteo
        };
    }
}

/**
 * Ejecuta la simulación de lotería y renderiza números ganadores, KPIs y tabla.
 * @returns {void}
 */
function ejecutarLoteria() {
    const contenedor = document.getElementById("res-loteria");
    const boletoUnico = obtenerBoletoDesdeInput();
    const sorteos = parseInt(document.getElementById("lot-sorteos").value, 10);
    const costo = parseFloat(document.getElementById("lot-costo").value);

    if (boletoUnico.length !== 6 || isNaN(sorteos) || sorteos < 1 || isNaN(costo) || costo < 0) {
        contenedor.innerHTML = `<div class="alert-error">Selecciona o ingresa 6 números únicos entre 1 y 45, sorteos >= 1 y costo válido.</div>`;
        return;
    }

    const sim = new SimulacionLoteria(boletoUnico, sorteos, costo);
    const res = sim.ejecutar();

    const chipsGanadores = res.ultimoSorteo.map(num => {
        const acerto = boletoUnico.includes(num);
        return `<span class="win-chip ${acerto ? "match" : ""}">${num}</span>`;
    }).join("");

    let filasHtml = "";
    for (let i = 0; i <= 6; i++) {
        const cant = res.conteo[i];
        const porc = ((cant / sorteos) * 100).toFixed(2);
        const premioUnit = sim.tablaPremios[i];
        filasHtml += `
            <tr>
                <td>${i} aciertos</td>
                <td>${cant}</td>
                <td>${porc}%</td>
                <td>$${premioUnit}</td>
            </tr>
        `;
    }

    const signoBalance = res.balanceNeto >= 0 ? "+" : "-";
    const balanceFormateado = `${signoBalance}$${Math.abs(res.balanceNeto).toFixed(2)}`;

    contenedor.innerHTML = `
        <div class="winning-strip">
            <strong>ÚLTIMO SORTEO:</strong>
            ${chipsGanadores}
            <span style="margin-left:auto; font-size:0.82rem; color:#cbd5e1;">Dorado = coincide con tu boleto</span>
        </div>
        <div class="kpis">
            <div class="kpi"><div class="label">Sorteos simulados</div><div class="value">${sorteos}</div></div>
            <div class="kpi"><div class="label">Inversión total</div><div class="value">$${res.inversionTotal.toFixed(2)}</div></div>
            <div class="kpi"><div class="label">Premios obtenidos</div><div class="value">$${res.premiosTotales.toFixed(2)}</div></div>
            <div class="kpi"><div class="label">Balance neto</div><div class="value">${balanceFormateado}</div></div>
        </div>
        <p class="meta-note"><strong>Boleto seleccionado:</strong> [${boletoUnico.join(", ")}]</p>
        <table>
            <thead>
                <tr><th>Categoría</th><th>Frecuencia</th><th>Probabilidad empírica</th><th>Premio base</th></tr>
            </thead>
            <tbody>${filasHtml}</tbody>
        </table>
    `;
}

/**
 * Carga un caso de prueba para la simulación de lotería.
 * @returns {void}
 */
function casoPruebaLoteria() {
    document.getElementById("lot-boleto").value = "7, 14, 21, 28, 35, 42";
    document.getElementById("lot-sorteos").value = "5000";
    document.getElementById("lot-costo").value = "2";
    sincronizarTableroDesdeInput();
    ejecutarLoteria();
}

/* =========================================================================
   2. SIMULACIÓN DE TIENDA DE VIDEOS (PELÍCULAS, SERIES, RENTAR Y CREAR)
   ========================================================================= */

/**
 * Gestiona el catálogo de películas y series, rentas activas, devoluciones y simulación.
 */
class SimulacionTiendaVideos {
    /**
     * Inicializa el catálogo de la tienda de videos y el registro de movimientos.
     */
    constructor() {
        this.reiniciarDatos();
    }

    /**
     * Restablece los títulos iniciales, rentas activas, ingresos y bitácora.
     * @returns {void}
     */
    reiniciarDatos() {
        this.catalogo = [
            { id: 1, titulo: "Interestelar", tipo: "Película", stock: 5, precio: 5 },
            { id: 2, titulo: "Matrix", tipo: "Película", stock: 4, precio: 4.5 },
            { id: 3, titulo: "Gladiador", tipo: "Película", stock: 3, precio: 5 },
            { id: 4, titulo: "Dark", tipo: "Serie", stock: 4, precio: 6 },
            { id: 5, titulo: "Breaking Bad", tipo: "Serie", stock: 3, precio: 6.5 }
        ];
        this.rentasActivas = [];
        this.ingresosTotales = 0;
        this.totalRentasHistoricas = 0;
        this.historial = [];
        this._nextId = 6;
    }

    /**
     * Agrega una nueva película o serie al catálogo.
     * @param {string} titulo - Nombre del título.
     * @param {string} tipo - Categoría ('Película' o 'Serie').
     * @param {number} stock - Copias iniciales disponibles.
     * @param {number} precio - Tarifa de renta.
     * @returns {{ok: boolean, mensaje: string}} Resultado de la operación.
     */
    crearTitulo(titulo, tipo, stock, precio) {
        const limpio = titulo.trim();
        if (!limpio || isNaN(stock) || stock < 1 || isNaN(precio) || precio <= 0) {
            return { ok: false, mensaje: "Completa un título válido, copias >= 1 y precio mayor a 0." };
        }
        this.catalogo.push({
            id: this._nextId++,
            titulo: limpio,
            tipo,
            stock,
            precio
        });
        this.historial.unshift(`Creado: "${limpio}" (${tipo}) con ${stock} copias a $${precio.toFixed(2)}.`);
        return { ok: true, mensaje: `"${limpio}" agregado a ${tipo === "Película" ? "Películas" : "Series"}.` };
    }

    /**
     * Registra la renta de una copia de un título para un cliente.
     * @param {number} idTitulo - Identificador del título en el catálogo.
     * @param {string} cliente - Nombre del cliente.
     * @returns {{ok: boolean, mensaje: string}} Resultado de la renta.
     */
    rentarTitulo(idTitulo, cliente) {
        const item = this.catalogo.find(t => t.id === idTitulo);
        if (!item) {
            return { ok: false, mensaje: "Título no encontrado." };
        }
        if (item.stock <= 0) {
            return { ok: false, mensaje: `Sin copias disponibles de "${item.titulo}".` };
        }

        const nombreCliente = (cliente || "Cliente General").trim();
        item.stock -= 1;
        this.ingresosTotales += item.precio;
        this.totalRentasHistoricas += 1;

        this.rentasActivas.push({
            rentaId: Date.now() + Math.random(),
            tituloId: item.id,
            titulo: item.titulo,
            tipo: item.tipo,
            cliente: nombreCliente,
            precio: item.precio
        });

        this.historial.unshift(`Renta: ${nombreCliente} rentó "${item.titulo}" ($${item.precio.toFixed(2)}).`);
        return { ok: true, mensaje: `Renta registrada: "${item.titulo}" para ${nombreCliente}.` };
    }

    /**
     * Devuelve una copia rentada y restaura su stock en el catálogo.
     * @param {number} rentaId - Identificador de la renta activa.
     * @returns {void}
     */
    devolverRenta(rentaId) {
        const idx = this.rentasActivas.findIndex(r => r.rentaId === rentaId);
        if (idx === -1) return;

        const [devuelta] = this.rentasActivas.splice(idx, 1);
        const item = this.catalogo.find(t => t.id === devuelta.tituloId);
        if (item) {
            item.stock += 1;
        }
        this.historial.unshift(`Devolución: "${devuelta.titulo}" devuelto por ${devuelta.cliente}.`);
    }

    /**
     * Simula varios días de demanda aleatoria sobre el catálogo actual.
     * @param {number} dias - Cantidad de días a simular.
     * @returns {object} Resumen de alquileres simulados, rechazos e ingresos generados.
     */
    simularDemanda(dias) {
        let rentasSimuladas = 0;
        let rechazosSimulados = 0;
        let ingresosSimulados = 0;

        for (let d = 1; d <= dias; d++) {
            const clientesDia = Math.floor(Math.random() * 6) + 3;
            for (let c = 0; c < clientesDia; c++) {
                const elegido = this.catalogo[Math.floor(Math.random() * this.catalogo.length)];
                if (elegido && elegido.stock > 0) {
                    elegido.stock -= 1;
                    rentasSimuladas += 1;
                    ingresosSimulados += elegido.precio;
                    this.ingresosTotales += elegido.precio;
                    this.totalRentasHistoricas += 1;
                    this.rentasActivas.push({
                        rentaId: Date.now() + Math.random(),
                        tituloId: elegido.id,
                        titulo: elegido.titulo,
                        tipo: elegido.tipo,
                        cliente: `Cliente Sim D${d}`,
                        precio: elegido.precio
                    });
                } else if (elegido) {
                    rechazosSimulados += 1;
                }
            }
        }

        this.historial.unshift(
            `Simulación (${dias} días): ${rentasSimuladas} rentas, ${rechazosSimulados} sin stock, +$${ingresosSimulados.toFixed(2)}.`
        );

        return { rentasSimuladas, rechazosSimulados, ingresosSimulados };
    }
}

const tiendaApp = new SimulacionTiendaVideos();

/**
 * Cambia entre las subsecciones de Tienda de Videos (Películas, Series, Rentar, Crear).
 * @param {string} vista - Identificador de subvista ('peliculas', 'series', 'rentar', 'crear').
 * @param {HTMLElement} btn - Botón presionado.
 * @returns {void}
 */
function mostrarSubtabVideo(vista, btn) {
    document.querySelectorAll("#tienda .vsub-view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll("#tienda .vsub-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(`vsub-${vista}`).classList.add("active");
    btn.classList.add("active");
    renderizarTiendaVideos();
}

/**
 * Actualiza KPIs, tarjetas de películas/series, selector de renta y tablas.
 * @returns {void}
 */
function renderizarTiendaVideos() {
    const kpisEl = document.getElementById("video-kpis");
    const peliculasEl = document.getElementById("grid-peliculas");
    const seriesEl = document.getElementById("grid-series");
    const selectEl = document.getElementById("renta-titulo");
    const resEl = document.getElementById("res-tienda");
    if (!kpisEl) return;

    const stockTotal = tiendaApp.catalogo.reduce((acc, item) => acc + item.stock, 0);

    kpisEl.innerHTML = `
        <div class="kpi"><div class="label">Títulos en catálogo</div><div class="value">${tiendaApp.catalogo.length}</div></div>
        <div class="kpi"><div class="label">Copias disponibles</div><div class="value">${stockTotal}</div></div>
        <div class="kpi"><div class="label">Rentas activas</div><div class="value">${tiendaApp.rentasActivas.length}</div></div>
        <div class="kpi"><div class="label">Ingresos acumulados</div><div class="value">$${tiendaApp.ingresosTotales.toFixed(2)}</div></div>
    `;

    const crearTarjeta = (item) => `
        <div class="media-card">
            <div class="media-banner ${item.tipo === "Serie" ? "serie" : ""}">${item.titulo}</div>
            <div class="media-body">
                <div class="media-meta">
                    <span>${item.tipo}</span>
                    <span><strong>$${item.precio.toFixed(2)}</strong> · Stock: <strong>${item.stock}</strong></span>
                </div>
                <button type="button" class="btn-rent" ${item.stock <= 0 ? "disabled" : ""} onclick="rentarRapido(${item.id})">
                    ${item.stock > 0 ? "Rentar" : "Agotado"}
                </button>
            </div>
        </div>
    `;

    const peliculas = tiendaApp.catalogo.filter(i => i.tipo === "Película");
    const series = tiendaApp.catalogo.filter(i => i.tipo === "Serie");

    peliculasEl.innerHTML = peliculas.length ? peliculas.map(crearTarjeta).join("") : `<p class="meta-note">No hay películas registradas.</p>`;
    seriesEl.innerHTML = series.length ? series.map(crearTarjeta).join("") : `<p class="meta-note">No hay series registradas.</p>`;

    selectEl.innerHTML = tiendaApp.catalogo.map(item =>
        `<option value="${item.id}" ${item.stock <= 0 ? "disabled" : ""}>${item.titulo} (${item.tipo}) — Stock: ${item.stock} — $${item.precio.toFixed(2)}</option>`
    ).join("");

    const filasActivas = tiendaApp.rentasActivas.length
        ? tiendaApp.rentasActivas.map(r => `
            <tr>
                <td>${r.cliente}</td>
                <td>${r.titulo} (${r.tipo})</td>
                <td>$${r.precio.toFixed(2)}</td>
                <td><button type="button" class="btn-return" onclick="devolverTitulo(${r.rentaId})">Devolver</button></td>
            </tr>
        `).join("")
        : `<tr><td colspan="4">No hay rentas activas en este momento.</td></tr>`;

    const listaHistorial = tiendaApp.historial.length
        ? `<ul>${tiendaApp.historial.slice(0, 8).map(h => `<li>${h}</li>`).join("")}</ul>`
        : `<p class="meta-note">Sin movimientos registrados aún.</p>`;

    resEl.innerHTML = `
        <h3 style="margin:10px 0 8px; font-size:1rem;">Rentas activas (con devolución)</h3>
        <table>
            <thead>
                <tr><th>Cliente</th><th>Título</th><th>Tarifa</th><th>Acción</th></tr>
            </thead>
            <tbody>${filasActivas}</tbody>
        </table>
        <h3 style="margin:18px 0 6px; font-size:1rem;">Registro reciente</h3>
        ${listaHistorial}
    `;
}

/**
 * Renta rápidamente un título desde su tarjeta y lleva al usuario a la vista de Rentar.
 * @param {number} idTitulo - Identificador del título.
 * @returns {void}
 */
function rentarRapido(idTitulo) {
    const cliente = document.getElementById("renta-cliente").value || "Cliente General";
    const resp = tiendaApp.rentarTitulo(idTitulo, cliente);
    const btnRentar = document.querySelectorAll("#tienda .vsub-btn")[2];
    mostrarSubtabVideo("rentar", btnRentar);
    document.getElementById("res-tienda").insertAdjacentHTML(
        "afterbegin",
        `<p class="meta-note"><strong>${resp.mensaje}</strong></p>`
    );
}

/**
 * Renta el título seleccionado en el formulario de Rentar.
 * @returns {void}
 */
function rentarTituloSeleccionado() {
    const idTitulo = parseInt(document.getElementById("renta-titulo").value, 10);
    const cliente = document.getElementById("renta-cliente").value;
    const resp = tiendaApp.rentarTitulo(idTitulo, cliente);
    renderizarTiendaVideos();
    document.getElementById("res-tienda").insertAdjacentHTML(
        "afterbegin",
        `<p class="meta-note"><strong>${resp.mensaje}</strong></p>`
    );
}

/**
 * Devuelve un título rentado según su ID de renta.
 * @param {number} rentaId - Identificador de la renta.
 * @returns {void}
 */
function devolverTitulo(rentaId) {
    tiendaApp.devolverRenta(rentaId);
    renderizarTiendaVideos();
}

/**
 * Ejecuta una simulación de demanda diaria en la tienda de videos.
 * @returns {void}
 */
function simularDemandaTienda() {
    const dias = parseInt(document.getElementById("renta-sim-dias").value, 10);
    if (isNaN(dias) || dias < 1) return;
    const res = tiendaApp.simularDemanda(dias);
    renderizarTiendaVideos();
    document.getElementById("res-tienda").insertAdjacentHTML(
        "afterbegin",
        `<p class="meta-note"><strong>Simulación (${dias} días):</strong> ${res.rentasSimuladas} rentas, ${res.rechazosSimulados} rechazos, +$${res.ingresosSimulados.toFixed(2)}.</p>`
    );
}

/**
 * Crea una nueva película o serie desde el formulario correspondiente.
 * @returns {void}
 */
function crearNuevaPelicula() {
    const titulo = document.getElementById("nueva-titulo").value;
    const tipo = document.getElementById("nueva-tipo").value;
    const stock = parseInt(document.getElementById("nueva-stock").value, 10);
    const precio = parseFloat(document.getElementById("nueva-precio").value);
    const msgEl = document.getElementById("msg-crear-video");

    const resp = tiendaApp.crearTitulo(titulo, tipo, stock, precio);
    if (!resp.ok) {
        msgEl.innerHTML = `<div class="alert-error">${resp.mensaje}</div>`;
        return;
    }

    document.getElementById("nueva-titulo").value = "";
    msgEl.innerHTML = `<p class="meta-note"><strong>${resp.mensaje}</strong></p>`;
    renderizarTiendaVideos();
}

/**
 * Carga un caso de prueba rápido para la tienda de videos.
 * @returns {void}
 */
function casoPruebaTienda() {
    tiendaApp.reiniciarDatos();
    tiendaApp.crearTitulo("Dune: Parte Dos", "Película", 4, 5.5);
    tiendaApp.rentarTitulo(1, "Ana");
    tiendaApp.rentarTitulo(4, "Carlos");
    tiendaApp.simularDemanda(3);
    renderizarTiendaVideos();
}

/**
 * Reinicia el estado de la tienda de videos a sus valores iniciales.
 * @returns {void}
 */
function reiniciarTienda() {
    tiendaApp.reiniciarDatos();
    renderizarTiendaVideos();
}

/* =========================================================================
   3. SIMULACIÓN DE PARADAS DE BUS (SIN MODIFICACIONES)
   ========================================================================= */

/**
 * Simula una parada de bus mediante eventos discretos (llegada de cliente y autobús)
 * hasta un tiempo total T, calculando tiempos de espera y ocupación de cola.
 */
class SimulacionParadasBus {
    /**
     * Inicializa los parámetros de la simulación de eventos en la parada.
     * @param {number} tiempoTotal - Tiempo total de simulación T en minutos.
     * @param {number} mediaLlegadaCliente - Media del tiempo entre llegadas de clientes.
     * @param {number} mediaLlegadaBus - Media del tiempo entre llegadas de autobuses.
     * @param {number} capacidadBus - Máximo de pasajeros en espera que sube por autobús.
     */
    constructor(tiempoTotal, mediaLlegadaCliente, mediaLlegadaBus, capacidadBus) {
        this.tiempoTotal = tiempoTotal;
        this.mediaLlegadaCliente = mediaLlegadaCliente;
        this.mediaLlegadaBus = mediaLlegadaBus;
        this.capacidadBus = capacidadBus;
    }

    /**
     * Genera un intervalo aleatorio con distribución exponencial dada su media.
     * @param {number} media - Valor medio del intervalo de tiempo.
     * @returns {number} Intervalo de tiempo positivo.
     */
    generarIntervaloExponencial(media) {
        const u = Math.max(1e-6, Math.random());
        return -media * Math.log(u);
    }

    /**
     * Ejecuta la simulación hasta tiempoTotal y calcula métricas y tablas de estado.
     * @returns {object} Resultados de eventos, espera de clientes y fracciones de tiempo.
     */
    ejecutar() {
        let tiempoActual = 0;
        let clientesEnEspera = 0;
        let totalClientesLlegaron = 0;
        let tiempoEsperaTotal = 0;
        const tiempoPorEstado = {};

        let proxCliente = Number(this.generarIntervaloExponencial(this.mediaLlegadaCliente).toFixed(2));
        let proxBus = Number(this.generarIntervaloExponencial(this.mediaLlegadaBus).toFixed(2));

        const eventos = [{
            tiempo: "0.00",
            evento: "Inicio",
            clientes: 0,
            sigCliente: proxCliente.toFixed(2),
            sigBus: proxBus.toFixed(2)
        }];

        while (true) {
            const sigEventoTiempo = Math.min(proxCliente, proxBus);
            if (sigEventoTiempo > this.tiempoTotal) {
                break;
            }

            const deltaTiempo = sigEventoTiempo - tiempoActual;
            tiempoEsperaTotal += clientesEnEspera * deltaTiempo;
            tiempoPorEstado[clientesEnEspera] = (tiempoPorEstado[clientesEnEspera] || 0) + deltaTiempo;

            tiempoActual = sigEventoTiempo;

            let tipoEvento = "";
            if (proxCliente <= proxBus) {
                tipoEvento = "Cliente";
                clientesEnEspera += 1;
                totalClientesLlegaron += 1;
                proxCliente = Number((tiempoActual + this.generarIntervaloExponencial(this.mediaLlegadaCliente)).toFixed(2));
            } else {
                tipoEvento = "Autobús";
                const suben = Math.min(clientesEnEspera, this.capacidadBus);
                clientesEnEspera -= suben;
                proxBus = Number((tiempoActual + this.generarIntervaloExponencial(this.mediaLlegadaBus)).toFixed(2));
            }

            eventos.push({
                tiempo: tiempoActual.toFixed(2),
                evento: tipoEvento,
                clientes: clientesEnEspera,
                sigCliente: proxCliente.toFixed(2),
                sigBus: proxBus.toFixed(2)
            });
        }

        if (this.tiempoTotal > tiempoActual) {
            const deltaFinal = this.tiempoTotal - tiempoActual;
            tiempoEsperaTotal += clientesEnEspera * deltaFinal;
            tiempoPorEstado[clientesEnEspera] = (tiempoPorEstado[clientesEnEspera] || 0) + deltaFinal;
        }

        const tiempoEsperaPromedio = totalClientesLlegaron > 0
            ? (tiempoEsperaTotal / totalClientesLlegaron)
            : 0;

        const estadosOrdenados = Object.keys(tiempoPorEstado)
            .map(Number)
            .sort((a, b) => a - b);

        let numeroPromedioClientes = 0;
        const tablaEstados = estadosOrdenados.map(n => {
            const tTotal = tiempoPorEstado[n];
            const fraccion = tTotal / this.tiempoTotal;
            numeroPromedioClientes += n * fraccion;
            return {
                clientes: n,
                tiempoTotal: tTotal.toFixed(2),
                fraccion: fraccion.toFixed(4)
            };
        });

        return {
            totalClientesLlegaron,
            tiempoEsperaTotal: tiempoEsperaTotal.toFixed(2),
            tiempoEsperaPromedio: tiempoEsperaPromedio.toFixed(4),
            numeroPromedioClientes: numeroPromedioClientes.toFixed(4),
            eventos,
            tablaEstados
        };
    }
}

/**
 * Ejecuta la simulación de parada de bus y muestra KPIs, tabla de estados y eventos.
 * @returns {void}
 */
function ejecutarBus() {
    const contenedor = document.getElementById("res-bus");
    const tiempoTotal = parseFloat(document.getElementById("bus-tiempo").value);
    const mediaCliente = parseFloat(document.getElementById("bus-llegada-cli").value);
    const mediaBus = parseFloat(document.getElementById("bus-llegada-bus").value);
    const capacidad = parseInt(document.getElementById("bus-capacidad").value, 10);

    if (
        isNaN(tiempoTotal) || tiempoTotal <= 0 ||
        isNaN(mediaCliente) || mediaCliente <= 0 ||
        isNaN(mediaBus) || mediaBus <= 0 ||
        isNaN(capacidad) || capacidad < 1
    ) {
        contenedor.innerHTML = `<div class="alert-error">Ingresa valores numéricos válidos mayores a cero.</div>`;
        return;
    }

    const sim = new SimulacionParadasBus(tiempoTotal, mediaCliente, mediaBus, capacidad);
    const res = sim.ejecutar();

    const filasEstados = res.tablaEstados.map(row => `
        <tr>
            <td>${row.clientes}</td>
            <td>${row.tiempoTotal}</td>
            <td>${row.fraccion}</td>
        </tr>
    `).join("");

    const filasEventos = res.eventos.map(ev => `
        <tr>
            <td>${ev.tiempo}</td>
            <td>${ev.evento}</td>
            <td>${ev.clientes}</td>
            <td>${ev.sigCliente}</td>
            <td>${ev.sigBus}</td>
        </tr>
    `).join("");

    contenedor.innerHTML = `
        <div class="kpis">
            <div class="kpi"><div class="label">Total de clientes</div><div class="value">${res.totalClientesLlegaron}</div></div>
            <div class="kpi"><div class="label">Tiempo espera total</div><div class="value">${res.tiempoEsperaTotal} min</div></div>
            <div class="kpi"><div class="label">Tiempo espera promedio</div><div class="value">${res.tiempoEsperaPromedio} min</div></div>
            <div class="kpi"><div class="label">Promedio en parada</div><div class="value">${res.numeroPromedioClientes} cli</div></div>
        </div>

        <h3 style="margin-top:20px; font-size:1rem;">Fracción de tiempo según número de clientes esperando (T = ${tiempoTotal})</h3>
        <table>
            <thead>
                <tr><th>Número esperando</th><th>Tiempo total (min)</th><th>Fracción de tiempo</th></tr>
            </thead>
            <tbody>${filasEstados}</tbody>
        </table>

        <h3 style="margin-top:24px; font-size:1rem;">Cronología de eventos</h3>
        <table>
            <thead>
                <tr><th>Tiempo</th><th>Evento</th><th>N° clientes</th><th>Sig. cliente</th><th>Sig. autobús</th></tr>
            </thead>
            <tbody>${filasEventos}</tbody>
        </table>
    `;
}

/**
 * Carga un caso de prueba de 60 minutos para la simulación de parada de bus.
 * @returns {void}
 */
function casoPruebaBus() {
    document.getElementById("bus-tiempo").value = "60";
    document.getElementById("bus-llegada-cli").value = "2.2";
    document.getElementById("bus-llegada-bus").value = "15";
    document.getElementById("bus-capacidad").value = "20";
    ejecutarBus();
}

// Inicializa el tablero de lotería y la vista de tienda de videos al cargar la página
document.addEventListener("DOMContentLoaded", () => {
    inicializarTableroLoteria();
    renderizarTiendaVideos();
});