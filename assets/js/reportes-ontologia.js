// ===== MOTOR DE REPORTES ONTOLÓGICOS Y TOMA DE DECISIONES =====
// Saulo & Amor Salón · Exportación a Excel (.xlsx) y PDF con gráficas

(function () {
  const STORAGE_KEY = 'saulo_reportes_ontologia_v1';
  let chartRep1 = null;
  let chartRep2 = null;
  let analisisActual = null;
  let serviciosCatalogo = [];
  let estilistasCatalogo = [];

  // Plugin para fondo blanco en las gráficas al exportarlas a PDF
  const whiteBgPlugin = {
    id: 'customCanvasWhiteBg',
    beforeDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, chart.width, chart.height);
      ctx.restore();
    }
  };

  // ===== 1. INYECTAR ESTILOS Y MODALES AL CARGAR =====
  function initUI() {
    if (document.getElementById('rep-ont-styles')) return;

    const style = document.createElement('style');
    style.id = 'rep-ont-styles';
    style.textContent = `
      .rep-overlay {
        position: fixed; inset: 0; z-index: 10050;
        background: rgba(67, 50, 43, 0.52);
        backdrop-filter: blur(6px);
        display: none; align-items: center; justify-content: center;
        padding: 1rem; overflow-y: auto;
      }
      .rep-overlay.open { display: flex; }
      .rep-modal {
        background: #FFFFFF; border: 1px solid #EAE0D8;
        border-top: 5px solid var(--primary, #C97B90);
        border-radius: 18px; width: 100%; max-width: 1120px;
        max-height: 92vh; display: flex; flex-direction: column;
        box-shadow: 0 24px 60px rgba(67, 50, 43, 0.25);
        overflow: hidden;
      }
      .rep-modal.narrow { max-width: 860px; }
      .rep-header {
        padding: 1.1rem 1.5rem; background: #FCF8F5;
        border-bottom: 1px solid #EAE0D8;
        display: flex; justify-content: space-between; align-items: center; gap: 1rem;
      }
      .rep-header h2 { margin: 0; font-size: 1.3rem; color: var(--text-main, #43322B); }
      .rep-header small { color: var(--text-muted, #7C6A60); display: block; margin-top: 2px; }
      .rep-close {
        width: 34px; height: 34px; border-radius: 50%;
        border: 1px solid #DFD3CA; background: #fff; color: #43322B;
        font-size: 1.1rem; cursor: pointer;
      }
      .rep-close:hover { background: #F8D4DA; }
      .rep-body { padding: 1.25rem 1.5rem; overflow-y: auto; flex: 1; }
      .rep-filters {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
        gap: 0.75rem; background: #FAF6F3; border: 1px solid #EAE0D8;
        border-radius: 12px; padding: 1rem; margin-bottom: 1rem;
      }
      .rep-field label {
        display: block; font-size: 0.72rem; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.5px;
        color: #7C6A60; margin-bottom: 4px;
      }
      .rep-field select, .rep-field input {
        width: 100%; padding: 7px 10px; border: 1px solid #DFD3CA;
        border-radius: 8px; background: #fff; color: #43322B; font-size: 0.84rem;
      }
      .rep-actions-bar {
        display: flex; flex-wrap: wrap; gap: 0.6rem;
        justify-content: space-between; align-items: center; margin-bottom: 1.1rem;
      }
      .rep-kpis {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.75rem; margin-bottom: 1.1rem;
      }
      .rep-kpi {
        background: #FCF9F7; border: 1px solid #EAE0D8;
        border-radius: 12px; padding: 0.9rem; text-align: center;
      }
      .rep-kpi .val { font-size: 1.35rem; font-weight: 700; color: #C97B90; }
      .rep-kpi .lbl { font-size: 0.7rem; text-transform: uppercase; color: #7C6A60; margin-top: 3px; }
      .rep-charts-grid {
        display: grid; grid-template-columns: 1.35fr 1fr; gap: 1rem; margin-bottom: 1.1rem;
      }
      .rep-box {
        background: #fff; border: 1px solid #EAE0D8;
        border-radius: 12px; padding: 1rem; margin-bottom: 1rem;
      }
      .rep-box h4 { margin: 0 0 0.75rem; color: #43322B; font-size: 0.98rem; }
      .rep-chart-wrap { position: relative; height: 240px; }
      .rep-ont-list { display: flex; flex-direction: column; gap: 0.65rem; }
      .rep-rule-card {
        border-left: 4px solid #7AB6CB; background: #F7FBFD;
        border-radius: 0 10px 10px 0; padding: 0.75rem 1rem;
      }
      .rep-rule-card.alta { border-left-color: #C97B90; background: #FDF6F8; }
      .rep-rule-card.media { border-left-color: #D4A155; background: #FEFBF4; }
      .rep-rule-card .r-head {
        display: flex; justify-content: space-between; align-items: center;
        gap: 0.5rem; margin-bottom: 4px; font-size: 0.82rem; font-weight: 700; color: #43322B;
      }
      .rep-rule-card .r-pill {
        font-size: 0.66rem; padding: 2px 8px; border-radius: 999px;
        text-transform: uppercase; background: #E3F3FA; color: #356E84;
      }
      .rep-rule-card.alta .r-pill { background: #F8D4DA; color: #9E2B3E; }
      .rep-rule-card.media .r-pill { background: #FDF1DA; color: #9C6D1A; }
      .rep-rule-card p { margin: 0; font-size: 0.8rem; color: #5C4B43; line-height: 1.45; }
      .rep-triplets {
        display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.6rem;
      }
      .rep-triplet {
        font-size: 0.72rem; background: #FAF5F1; border: 1px solid #EAE0D8;
        padding: 4px 9px; border-radius: 8px; color: #43322B;
      }
      .rep-triplet b { color: #8A4A68; }
      .rep-export-row {
        display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center;
      }
      .btn-excel {
        background: #E2F2E8 !important; color: #2D6A4F !important;
        border: 1px solid #9BD1B1 !important; font-weight: 700;
      }
      .btn-excel:hover { background: #C8E7D4 !important; }
      .btn-pdf {
        background: #F8D4DA !important; color: #8F2B3B !important;
        border: 1px solid #E5A3B0 !important; font-weight: 700;
      }
      .btn-pdf:hover { background: #F3BEC7 !important; }
      .rep-saved-item {
        display: flex; justify-content: space-between; align-items: center;
        flex-wrap: wrap; gap: 0.75rem; padding: 0.85rem 1rem;
        border: 1px solid #EAE0D8; border-radius: 12px;
        background: #FCF9F7; margin-bottom: 0.65rem;
      }
      .rep-saved-meta h4 { margin: 0 0 3px; font-size: 0.92rem; color: #43322B; }
      .rep-saved-meta small { color: #7C6A60; font-size: 0.76rem; display: block; }
      @media (max-width: 820px) {
        .rep-charts-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- MODAL 1: CREAR REPORTE ONTOLÓGICO -->
      <div class="rep-overlay" id="modal-crear-reporte">
        <div class="rep-modal">
          <div class="rep-header">
            <div>
              <h2>📊 Generador de Reportes Ontológicos y Decisiones</h2>
              <small>Selecciona dominio, servicio y periodo para inferir conocimiento y exportar a Excel y PDF</small>
            </div>
            <button type="button" class="rep-close" onclick="window.ReportesOntologia.cerrarModales()">✕</button>
          </div>
          <div class="rep-body">
            <div class="rep-filters">
              <div class="rep-field">
                <label>Dominio Ontológico</label>
                <select id="rep-dominio" onchange="window.ReportesOntologia.alCambiarDominio()">
                  <option value="servicios">Servicios y Citas (Salón)</option>
                  <option value="integral">Análisis Integral (Servicios + Tienda + IA 3D)</option>
                  <option value="tienda">Productos y Compras (Tienda)</option>
                  <option value="diagnosticos">Diagnósticos 3D (Perfil Capilar)</option>
                </select>
              </div>
              <div class="rep-field" id="rep-wrap-servicio">
                <label>Servicio Específico</label>
                <select id="rep-servicio">
                  <option value="TODOS">Todos los servicios</option>
                </select>
              </div>
              <div class="rep-field" id="rep-wrap-estilista">
                <label>Estilista</label>
                <select id="rep-estilista">
                  <option value="TODOS">Todos los estilistas</option>
                </select>
              </div>
              <div class="rep-field">
                <label>Estado</label>
                <select id="rep-estado">
                  <option value="TODOS">Todos los estados</option>
                  <option value="completada">Completada / Completado</option>
                  <option value="confirmada">Confirmada / Pagado</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="cancelada">Cancelada / Cancelado</option>
                </select>
              </div>
              <div class="rep-field">
                <label>Desde</label>
                <input type="date" id="rep-desde" value="2024-12-01">
              </div>
              <div class="rep-field">
                <label>Hasta</label>
                <input type="date" id="rep-hasta" value="2026-12-31">
              </div>
            </div>

            <div class="rep-actions-bar">
              <button type="button" class="btn btn-sm btn-primary" onclick="window.ReportesOntologia.ejecutarAnalisis(true)">
                ⚙️ Analizar y Guardar Reporte
              </button>
              <div class="rep-export-row">
                <button type="button" class="btn btn-sm btn-excel" onclick="window.ReportesOntologia.exportarExcel()">
                  📗 Descargar Excel (.xlsx)
                </button>
                <button type="button" class="btn btn-sm btn-pdf" onclick="window.ReportesOntologia.exportarPDF()">
                  📕 Descargar PDF (Tablas + Gráficas)
                </button>
              </div>
            </div>

            <div id="rep-preview-container">
              <div class="rep-kpis" id="rep-kpis"></div>

              <div class="rep-charts-grid">
                <div class="rep-box">
                  <h4 id="rep-chart1-title">Evolución Mensual</h4>
                  <div class="rep-chart-wrap"><canvas id="rep-chart-1"></canvas></div>
                </div>
                <div class="rep-box">
                  <h4 id="rep-chart2-title">Distribución Analítica</h4>
                  <div class="rep-chart-wrap"><canvas id="rep-chart-2"></canvas></div>
                </div>
              </div>

              <div class="rep-box">
                <h4>🧠 Inferencias Ontológicas y Decisiones Sugeridas</h4>
                <div class="rep-ont-list" id="rep-reglas-list"></div>
                <div class="rep-triplets" id="rep-triplets-list"></div>
              </div>

              <div class="rep-box">
                <h4 id="rep-tabla-title">📋 Tabla Estadística Desglosada</h4>
                <div class="table-scroll" style="max-height:260px;" id="rep-tabla-resumen"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL 2: BUSCAR REPORTES GUARDADOS -->
      <div class="rep-overlay" id="modal-buscar-reporte">
        <div class="rep-modal narrow">
          <div class="rep-header">
            <div>
              <h2>🔍 Buscar Reportes Generados</h2>
              <small>Consulta análisis previos por folio, servicio o dominio, reábrelos o descarga su Excel y PDF</small>
            </div>
            <button type="button" class="rep-close" onclick="window.ReportesOntologia.cerrarModales()">✕</button>
          </div>
          <div class="rep-body">
            <div class="rep-filters" style="grid-template-columns: 2fr 1fr auto;">
              <div class="rep-field">
                <label>Buscar por folio, servicio o palabra clave</label>
                <input type="text" id="bus-rep-q" placeholder="Ej. Balayage, REP-2026, Corte, Integral..." oninput="window.ReportesOntologia.renderHistorial()">
              </div>
              <div class="rep-field">
                <label>Dominio</label>
                <select id="bus-rep-dom" onchange="window.ReportesOntologia.renderHistorial()">
                  <option value="TODOS">Todos</option>
                  <option value="servicios">Servicios y Citas</option>
                  <option value="integral">Análisis Integral</option>
                  <option value="tienda">Productos y Compras</option>
                  <option value="diagnosticos">Diagnósticos 3D</option>
                </select>
              </div>
              <div class="rep-field" style="display:flex;align-items:flex-end;">
                <button type="button" class="btn btn-sm btn-primary" onclick="window.ReportesOntologia.abrirCrear()">+ Nuevo Reporte</button>
              </div>
            </div>
            <div id="bus-rep-lista"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
  }

  // ===== 2. LECTURA DE DATOS ACTUALES DEL DASHBOARD =====
  function getDatosBase() {
    const citas = typeof allCitas !== 'undefined' ? allCitas : [];
    const orders = typeof allOrders !== 'undefined' ? allOrders : [];
    const diags = typeof allDiagnosticos !== 'undefined' ? allDiagnosticos : [];
    const mems = typeof allMembresias !== 'undefined' ? allMembresias : [];
    const sus = typeof allSuscripciones !== 'undefined' ? allSuscripciones : [];
    return { citas, orders, diags, mems, sus };
  }

  function nombreCliente(row) {
    if (row.usuarios && row.usuarios.nombre) return row.usuarios.nombre;
    if (typeof usersMap !== 'undefined' && row.cliente_id && usersMap[row.cliente_id]) {
      return usersMap[row.cliente_id];
    }
    return 'Cliente';
  }

  function fechaISO(val) {
    if (!val) return '';
    return String(val).slice(0, 10);
  }

  function dinero(n) {
    return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function poblarSelectores() {
    const { citas } = getDatosBase();
    const srvSet = new Set();
    const estSet = new Set();

    citas.forEach(c => {
      if (c.servicios?.nombre) srvSet.add(c.servicios.nombre);
      if (c.barberos?.nombre) estSet.add(c.barberos.nombre);
    });

    serviciosCatalogo = Array.from(srvSet).sort();
    estilistasCatalogo = Array.from(estSet).sort();

    const selSrv = document.getElementById('rep-servicio');
    const prevSrv = selSrv.value;
    selSrv.innerHTML = '<option value="TODOS">Todos los servicios</option>' +
      serviciosCatalogo.map(s => `<option value="${s}">${s}</option>`).join('');
    if (serviciosCatalogo.includes(prevSrv)) selSrv.value = prevSrv;

    const selEst = document.getElementById('rep-estilista');
    const prevEst = selEst.value;
    selEst.innerHTML = '<option value="TODOS">Todos los estilistas</option>' +
      estilistasCatalogo.map(e => `<option value="${e}">${e}</option>`).join('');
    if (estilistasCatalogo.includes(prevEst)) selEst.value = prevEst;
  }

  function alCambiarDominio() {
    const dom = document.getElementById('rep-dominio').value;
    const usaCitas = (dom === 'servicios' || dom === 'integral');
    document.getElementById('rep-wrap-servicio').style.display = usaCitas ? 'block' : 'none';
    document.getElementById('rep-wrap-estilista').style.display = usaCitas ? 'block' : 'none';
  }

  // ===== 3. MOTOR ONTOLÓGICO + ESTADÍSTICAS =====
  function construirAnalisis(filtros) {
    const { citas, orders, diags } = getDatosBase();
    const { dominio, servicio, estilista, estado, desde, hasta } = filtros;

    const matchFecha = f => {
      const iso = fechaISO(f);
      if (!iso) return true;
      if (desde && iso < desde) return false;
      if (hasta && iso > hasta) return false;
      return true;
    };

    const matchEstado = (stRaw) => {
      if (estado === 'TODOS') return true;
      const s = (stRaw || '').toLowerCase();
      if (estado === 'completada') return s === 'completada' || s === 'completado';
      if (estado === 'confirmada') return s === 'confirmada' || s === 'pagado';
      if (estado === 'cancelada') return s === 'cancelada' || s === 'cancelado';
      return s === estado;
    };

    const citasFilt = citas.filter(c => {
      if (!matchFecha(c.fecha)) return false;
      if (!matchEstado(c.estado)) return false;
      if (servicio !== 'TODOS' && (c.servicios?.nombre || '') !== servicio) return false;
      if (estilista !== 'TODOS' && (c.barberos?.nombre || '') !== estilista) return false;
      return true;
    });

    const ordersFilt = orders.filter(o => {
      if (!matchFecha(o.created_at)) return false;
      if (!matchEstado(o.estado)) return false;
      return true;
    });

    const diagsFilt = diags.filter(d => matchFecha(d.fecha));

    // Agregaciones por mes
    const porMes = {};
    const porDia = { Lun: 0, Mar: 0, Mie: 0, Jue: 0, Vie: 0, Sab: 0, Dom: 0 };
    const diasNom = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
    const porEstilista = {};
    const porServicio = {};
    const porMetodo = {};
    const porProducto = {};
    const porTextura = {};

    let ingresosCitas = 0;
    let citasComp = 0;
    let citasCanc = 0;

    citasFilt.forEach(c => {
      const mes = fechaISO(c.fecha).slice(0, 7) || 'Sin fecha';
      const st = (c.estado || 'pendiente').toLowerCase();
      const monto = Number(c.precio_total || 0);
      const srv = c.servicios?.nombre || 'Sin servicio';
      const est = c.barberos?.nombre || 'Sin estilista';
      const met = (c.metodo_pago || 'otro').toLowerCase();

      if (!porMes[mes]) porMes[mes] = { mes, citas: 0, ingresosCitas: 0, pedidos: 0, ingresosTienda: 0, diags: 0 };
      porMes[mes].citas++;

      if (st === 'completada') {
        citasComp++;
        ingresosCitas += monto;
        porMes[mes].ingresosCitas += monto;
      } else if (st === 'cancelada') {
        citasCanc++;
      }

      const dObj = new Date(fechaISO(c.fecha) + 'T12:00:00');
      if (!isNaN(dObj)) porDia[diasNom[dObj.getDay()]]++;

      if (!porEstilista[est]) porEstilista[est] = { nombre: est, total: 0, completadas: 0, canceladas: 0, ingresos: 0 };
      porEstilista[est].total++;
      if (st === 'completada') { porEstilista[est].completadas++; porEstilista[est].ingresos += monto; }
      if (st === 'cancelada') porEstilista[est].canceladas++;

      if (!porServicio[srv]) porServicio[srv] = { nombre: srv, total: 0, completadas: 0, canceladas: 0, ingresos: 0 };
      porServicio[srv].total++;
      if (st === 'completada') { porServicio[srv].completadas++; porServicio[srv].ingresos += monto; }
      if (st === 'cancelada') porServicio[srv].canceladas++;

      porMetodo[met] = (porMetodo[met] || 0) + 1;
    });

    let ingresosTienda = 0;
    let pedidosPagados = 0;
    let pedidosCanc = 0;

    ordersFilt.forEach(o => {
      const mes = fechaISO(o.created_at).slice(0, 7) || 'Sin fecha';
      const st = (o.estado || 'pendiente').toLowerCase();
      const tot = Number(o.total || 0);
      const met = (o.metodo_pago || 'otro').toLowerCase();

      if (!porMes[mes]) porMes[mes] = { mes, citas: 0, ingresosCitas: 0, pedidos: 0, ingresosTienda: 0, diags: 0 };
      porMes[mes].pedidos++;

      if (st === 'completado' || st === 'pagado') {
        pedidosPagados++;
        ingresosTienda += tot;
        porMes[mes].ingresosTienda += tot;
      } else if (st === 'cancelado') {
        pedidosCanc++;
      }

      if (dominio === 'tienda') porMetodo[met] = (porMetodo[met] || 0) + 1;

      try {
        const items = typeof o.detalles === 'string' ? JSON.parse(o.detalles) : (o.detalles || []);
        if (Array.isArray(items)) {
          items.forEach(it => {
            const pNom = it.nombre || 'Producto';
            const cant = Number(it.cantidad || 1);
            const sub = Number(it.precio || 0) * cant;
            if (!porProducto[pNom]) porProducto[pNom] = { nombre: pNom, unidades: 0, ingresos: 0 };
            porProducto[pNom].unidades += cant;
            porProducto[pNom].ingresos += sub;
          });
        }
      } catch (e) { /* noop */ }
    });

    let sumaSalud = 0;
    let contSalud = 0;
    let rizadoSeco = 0;

    diagsFilt.forEach(d => {
      const mes = fechaISO(d.fecha).slice(0, 7) || 'Sin fecha';
      if (!porMes[mes]) porMes[mes] = { mes, citas: 0, ingresosCitas: 0, pedidos: 0, ingresosTienda: 0, diags: 0 };
      porMes[mes].diags++;

      const tex = d.textura || 'No especificada';
      const score = Number(d.salud_capilar ?? d.salud_score ?? 0);
      if (score > 0) { sumaSalud += score; contSalud++; }

      if (!porTextura[tex]) porTextura[tex] = { textura: tex, total: 0, sumaSalud: 0, secos: 0 };
      porTextura[tex].total++;
      porTextura[tex].sumaSalud += score;
      if ((d.cuero_cabelludo || '').toLowerCase() === 'seca') {
        porTextura[tex].secos++;
        if (tex === 'Rizada' || tex === 'Crespa') rizadoSeco++;
      }
    });

    const mesesOrdenados = Object.values(porMes).sort((a, b) => a.mes.localeCompare(b.mes));
    const estilistasArr = Object.values(porEstilista).sort((a, b) => b.ingresos - a.ingresos);
    const serviciosArr = Object.values(porServicio).sort((a, b) => b.ingresos - a.ingresos);
    const productosArr = Object.values(porProducto).sort((a, b) => b.ingresos - a.ingresos);
    const texturasArr = Object.values(porTextura).map(t => ({
      textura: t.textura,
      total: t.total,
      promedioSalud: t.total ? Math.round((t.sumaSalud / t.total) * 10) / 10 : 0,
      pctSeco: t.total ? Math.round((t.secos / t.total) * 100) : 0
    })).sort((a, b) => b.total - a.total);

    const tasaCancelCitas = citasFilt.length ? (citasCanc / citasFilt.length) * 100 : 0;
    const ticketCitas = citasComp ? ingresosCitas / citasComp : 0;
    const ticketTienda = pedidosPagados ? ingresosTienda / pedidosPagados : 0;
    const promSalud = contSalud ? Math.round((sumaSalud / contSalud) * 10) / 10 : 0;

    // ===== REGLAS DE INFERENCIA ONTOLÓGICA Y TRIPLETAS =====
    const reglas = [];
    const tripletas = [];

    if (dominio === 'servicios' || dominio === 'integral') {
      const foco = servicio === 'TODOS' ? 'CatalogoServicios' : servicio;

      if (serviciosArr.length) {
        const topSrv = serviciosArr[0];
        tripletas.push({ s: topSrv.nombre, p: 'esServicioMasRentable', o: dinero(topSrv.ingresos), m: `${topSrv.total} citas` });
      }
      if (estilistasArr.length) {
        const topEst = estilistasArr[0];
        const share = citasFilt.length ? Math.round((topEst.total / citasFilt.length) * 100) : 0;
        tripletas.push({ s: topEst.nombre, p: 'concentraDemandaDe', o: foco, m: `${share}%` });

        if (share >= 35) {
          reglas.push({
            id: 'R1-CAPACIDAD',
            prioridad: 'media',
            regla: `SI participacion(Estilista: ${topEst.nombre}) >= 35% ENTONCES balancear_carga_operativa`,
            evidencia: `${topEst.nombre} atiende el ${share}% (${topEst.total} citas) de ${foco}, generando ${dinero(topEst.ingresos)}.`,
            decision: `Capacitar y redistribuir horarios hacia otros estilistas para evitar cuellos de botella en caso de ausencia.`
          });
        }
      }

      // Demanda Jue-Sab vs Lun-Mie
      const jueSab = porDia.Jue + porDia.Vie + porDia.Sab;
      const pctPico = citasFilt.length ? Math.round((jueSab / citasFilt.length) * 100) : 0;
      tripletas.push({ s: foco, p: 'tienePicoDemandaEn', o: 'Jueves-Sabado', m: `${pctPico}%` });

      if (pctPico >= 55) {
        reglas.push({
          id: 'R2-DEMANDA',
          prioridad: 'alta',
          regla: `SI concentracion_demanda(Jue-Sab) >= 55% ENTONCES optimizar_precios_y_turnos`,
          evidencia: `El ${pctPico}% de las citas (${jueSab} de ${citasFilt.length}) se concentra entre jueves y sabado.`,
          decision: `Lanzar promociones exclusivas de Lunes a Miercoles (10% de descuento o tratamiento express) y reforzar personal de Jueves a Sabado.`
        });
      }

      tripletas.push({ s: foco, p: 'presentaTasaCancelacion', o: `${tasaCancelCitas.toFixed(1)}%`, m: `${citasCanc} canceladas` });
      if (tasaCancelCitas >= 12) {
        reglas.push({
          id: 'R3-RETENCION',
          prioridad: 'alta',
          regla: `SI tasa_cancelacion(${foco}) >= 12% ENTONCES activar_recordatorio_y_anticipo`,
          evidencia: `Se detecto una tasa de cancelacion del ${tasaCancelCitas.toFixed(1)}% (${citasCanc} citas perdidas).`,
          decision: `Activar confirmacion automatica por correo 24 horas antes y mantener el deposito de garantia del 10% no reembolsable en cambios de ultimo minuto.`
        });
      } else {
        reglas.push({
          id: 'R3-SALUD-OP',
          prioridad: 'baja',
          regla: `SI tasa_cancelacion(${foco}) < 12% ENTONCES fomentar_fidelizacion`,
          evidencia: `Cancelacion controlada (${tasaCancelCitas.toFixed(1)}%) con ticket promedio de ${dinero(ticketCitas)}.`,
          decision: `Impulsar migracion de clientes recurrentes hacia planes de membresia mensual para asegurar flujo recurrente.`
        });
      }

      // Estacionalidad mensual
      const mesesConCitas = mesesOrdenados.filter(m => m.ingresosCitas > 0);
      if (mesesConCitas.length >= 2) {
        const picoMes = mesesConCitas.reduce((a, b) => (b.ingresosCitas > a.ingresosCitas ? b : a));
        const valleMes = mesesConCitas.reduce((a, b) => (b.ingresosCitas < a.ingresosCitas ? b : a));
        tripletas.push({ s: foco, p: 'tieneMesPico', o: picoMes.mes, m: dinero(picoMes.ingresosCitas) });
        reglas.push({
          id: 'R4-ESTACIONALIDAD',
          prioridad: 'media',
          regla: `SI variacion_estacional(Pico: ${picoMes.mes} vs Valle: ${valleMes.mes}) ENTONCES planear_campanas`,
          evidencia: `Mayor facturacion en ${picoMes.mes} (${dinero(picoMes.ingresosCitas)}) frente a menor actividad en ${valleMes.mes} (${dinero(valleMes.ingresosCitas)}).`,
          decision: `Asegurar inventario de insumos antes de meses pico y programar paquetes de mantenimiento en meses de baja afluencia.`
        });
      }
    }

    if (dominio === 'tienda' || dominio === 'integral') {
      if (productosArr.length) {
        const topProd = productosArr[0];
        tripletas.push({ s: topProd.nombre, p: 'lideraVentasTienda', o: dinero(topProd.ingresos), m: `${topProd.unidades} uds` });
        reglas.push({
          id: 'R5-INVENTARIO',
          prioridad: 'media',
          regla: `SI producto_lider = "${topProd.nombre}" ENTONCES asegurar_stock_y_combos`,
          evidencia: `${topProd.nombre} acumula ${topProd.unidades} unidades vendidas (${dinero(topProd.ingresos)}). Ticket promedio tienda: ${dinero(ticketTienda)}.`,
          decision: `Mantener stock de seguridad prioritario y ofrecerlo como venta cruzada al finalizar citas en salon para superar el umbral de $500 de envio gratis.`
        });
      }
    }

    if (dominio === 'diagnosticos' || dominio === 'integral') {
      if (diagsFilt.length) {
        const pctRizSeco = Math.round((rizadoSeco / diagsFilt.length) * 100);
        tripletas.push({ s: 'Textura:Rizada/Crespa', p: 'correlacionaCon', o: 'CueroCabelludo:Seca', m: `${pctRizSeco}% muestra` });
        tripletas.push({ s: 'Diagnosticos3D', p: 'tieneSaludPromedio', o: `${promSalud}/100`, m: `${diagsFilt.length} escaneos` });
        reglas.push({
          id: 'R6-ONTOLOGIA-IA',
          prioridad: pctRizSeco >= 25 ? 'alta' : 'media',
          regla: `SI PerfilCapilar(Textura IN {Rizada,Crespa} AND Cuero=Seca) ENTONCES recomendar_paquete_hidratacion`,
          evidencia: `Salud capilar promedio de ${promSalud}/100; ${rizadoSeco} diagnosticos (${pctRizSeco}%) combinan textura rizada/crespa con cuero cabelludo seco.`,
          decision: `Vincular el resultado del Smart Mirror 3D con recomendacion directa de Mascarilla Nutritiva Intensiva y Aceite de Argan con cupon inmediato.`
        });
      }
    }

    // KPIs y datasets según dominio
    let kpis = [];
    let chart1Cfg = {};
    let chart2Cfg = {};
    let tablaResumenCols = [];
    let tablaResumenRows = [];
    let tituloTabla = '';

    if (dominio === 'servicios') {
      kpis = [
        { lbl: 'Citas Analizadas', val: String(citasFilt.length) },
        { lbl: 'Completadas', val: String(citasComp) },
        { lbl: 'Tasa Cancelacion', val: `${tasaCancelCitas.toFixed(1)}%` },
        { lbl: 'Ingresos Generados', val: dinero(ingresosCitas) },
        { lbl: 'Ticket Promedio', val: dinero(ticketCitas) }
      ];
      chart1Cfg = {
        titulo: `Ingresos Mensuales (${servicio === 'TODOS' ? 'Todos los Servicios' : servicio})`,
        tipo: 'bar',
        labels: mesesOrdenados.map(m => m.mes),
        label: 'Ingresos ($)',
        data: mesesOrdenados.map(m => Number(m.ingresosCitas.toFixed(2))),
        color: '#C97B90'
      };
      chart2Cfg = {
        titulo: servicio === 'TODOS' ? 'Top Servicios por Ingreso' : 'Distribucion por Estilista',
        tipo: 'doughnut',
        labels: (servicio === 'TODOS' ? serviciosArr.slice(0, 6) : estilistasArr).map(x => x.nombre),
        data: (servicio === 'TODOS' ? serviciosArr.slice(0, 6) : estilistasArr).map(x => Number(x.ingresos.toFixed(2)))
      };
      tituloTabla = servicio === 'TODOS' ? 'Estadisticas por Servicio' : `Desempeno por Estilista en: ${servicio}`;
      const srcRows = servicio === 'TODOS' ? serviciosArr : estilistasArr;
      tablaResumenCols = [servicio === 'TODOS' ? 'Servicio' : 'Estilista', 'Total Citas', 'Completadas', 'Canceladas', '% Cancelacion', 'Ingresos'];
      tablaResumenRows = srcRows.map(r => [
        r.nombre,
        r.total,
        r.completadas,
        r.canceladas,
        r.total ? `${((r.canceladas / r.total) * 100).toFixed(1)}%` : '0%',
        Number(r.ingresos.toFixed(2))
      ]);
    } else if (dominio === 'tienda') {
      kpis = [
        { lbl: 'Pedidos Analizados', val: String(ordersFilt.length) },
        { lbl: 'Pagados / Comp.', val: String(pedidosPagados) },
        { lbl: 'Cancelados', val: String(pedidosCanc) },
        { lbl: 'Ventas Totales', val: dinero(ingresosTienda) },
        { lbl: 'Ticket Promedio', val: dinero(ticketTienda) }
      ];
      chart1Cfg = {
        titulo: 'Ventas Mensuales de Tienda ($)',
        tipo: 'bar',
        labels: mesesOrdenados.map(m => m.mes),
        label: 'Ventas ($)',
        data: mesesOrdenados.map(m => Number(m.ingresosTienda.toFixed(2))),
        color: '#5390A6'
      };
      chart2Cfg = {
        titulo: 'Top 6 Productos por Ingreso',
        tipo: 'doughnut',
        labels: productosArr.slice(0, 6).map(p => p.nombre),
        data: productosArr.slice(0, 6).map(p => Number(p.ingresos.toFixed(2)))
      };
      tituloTabla = 'Ranking de Productos Vendidos';
      tablaResumenCols = ['Producto', 'Unidades Vendidas', 'Ingresos Totales', 'Precio Promedio'];
      tablaResumenRows = productosArr.map(p => [
        p.nombre,
        p.unidades,
        Number(p.ingresos.toFixed(2)),
        p.unidades ? Number((p.ingresos / p.unidades).toFixed(2)) : 0
      ]);
    } else if (dominio === 'diagnosticos') {
      kpis = [
        { lbl: 'Diagnosticos 3D', val: String(diagsFilt.length) },
        { lbl: 'Salud Capilar Prom.', val: `${promSalud}/100` },
        { lbl: 'Texturas Distintas', val: String(texturasArr.length) },
        { lbl: 'Rizado/Crespo Seco', val: String(rizadoSeco) }
      ];
      chart1Cfg = {
        titulo: 'Escaneos 3D por Mes',
        tipo: 'bar',
        labels: mesesOrdenados.map(m => m.mes),
        label: 'Escaneos',
        data: mesesOrdenados.map(m => m.diags),
        color: '#7AB6CB'
      };
      chart2Cfg = {
        titulo: 'Distribucion por Textura Capilar',
        tipo: 'doughnut',
        labels: texturasArr.map(t => t.textura),
        data: texturasArr.map(t => t.total)
      };
      tituloTabla = 'Perfil Capilar por Textura (Ontologia Diagnostico 3D)';
      tablaResumenCols = ['Textura', 'Diagnosticos', 'Salud Promedio', '% Cuero Cabelludo Seco'];
      tablaResumenRows = texturasArr.map(t => [t.textura, t.total, t.promedioSalud, `${t.pctSeco}%`]);
    } else {
      // Integral
      const ingresoGlobal = ingresosCitas + ingresosTienda;
      kpis = [
        { lbl: 'Ingreso Integral', val: dinero(ingresoGlobal) },
        { lbl: 'Citas Salon', val: `${citasFilt.length} (${dinero(ingresosCitas)})` },
        { lbl: 'Pedidos Tienda', val: `${ordersFilt.length} (${dinero(ingresosTienda)})` },
        { lbl: 'Diagnosticos 3D', val: `${diagsFilt.length} (${promSalud}/100)` },
        { lbl: 'Tasa Cancelacion', val: `${tasaCancelCitas.toFixed(1)}%` }
      ];
      chart1Cfg = {
        titulo: 'Ingresos Mensuales Combinados (Citas + Tienda)',
        tipo: 'bar',
        labels: mesesOrdenados.map(m => m.mes),
        label: 'Ingreso Total ($)',
        data: mesesOrdenados.map(m => Number((m.ingresosCitas + m.ingresosTienda).toFixed(2))),
        color: '#8A4A68'
      };
      chart2Cfg = {
        titulo: 'Composicion de Ingresos',
        tipo: 'doughnut',
        labels: ['Servicios (Citas)', 'Productos (Tienda)'],
        data: [Number(ingresosCitas.toFixed(2)), Number(ingresosTienda.toFixed(2))]
      };
      tituloTabla = 'Resumen Mensual Integral';
      tablaResumenCols = ['Mes', 'Citas', 'Ingresos Citas', 'Pedidos', 'Ingresos Tienda', 'Diagnosticos 3D', 'Ingreso Total'];
      tablaResumenRows = mesesOrdenados.map(m => [
        m.mes,
        m.citas,
        Number(m.ingresosCitas.toFixed(2)),
        m.pedidos,
        Number(m.ingresosTienda.toFixed(2)),
        m.diags,
        Number((m.ingresosCitas + m.ingresosTienda).toFixed(2))
      ]);
    }

    const ahora = new Date();
    const folio = 'REP-' + ahora.getFullYear() +
      String(ahora.getMonth() + 1).padStart(2, '0') +
      String(ahora.getDate()).padStart(2, '0') + '-' +
      String(Math.floor(1000 + Math.random() * 9000));

    return {
      folio,
      creadoEn: ahora.toISOString(),
      filtros,
      kpis,
      chart1Cfg,
      chart2Cfg,
      tituloTabla,
      tablaResumenCols,
      tablaResumenRows,
      reglas,
      tripletas,
      mesesOrdenados,
      estilistasArr,
      serviciosArr,
      productosArr,
      texturasArr,
      porDia,
      citasFilt,
      ordersFilt,
      diagsFilt
    };
  }

  // ===== 4. PINTAR VISTA PREVIA Y GRÁFICAS =====
  function renderAnalisisUI(an) {
    document.getElementById('rep-kpis').innerHTML = an.kpis.map(k => `
      <div class="rep-kpi">
        <div class="val">${k.val}</div>
        <div class="lbl">${k.lbl}</div>
      </div>
    `).join('');

    document.getElementById('rep-chart1-title').textContent = an.chart1Cfg.titulo;
    document.getElementById('rep-chart2-title').textContent = an.chart2Cfg.titulo;
    document.getElementById('rep-tabla-title').textContent = '📋 ' + an.tituloTabla;

    if (chartRep1) chartRep1.destroy();
    if (chartRep2) chartRep2.destroy();

    const ctx1 = document.getElementById('rep-chart-1');
    chartRep1 = new Chart(ctx1, {
      type: an.chart1Cfg.tipo,
      plugins: [whiteBgPlugin],
      data: {
        labels: an.chart1Cfg.labels,
        datasets: [{
          label: an.chart1Cfg.label,
          data: an.chart1Cfg.data,
          backgroundColor: an.chart1Cfg.color,
          borderRadius: 6
        }]
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });

    const palette = ['#F3C2CF', '#A8D4E4', '#B9DFC8', '#F2D3A8', '#D6BFE8', '#E6B5A5'];
    const ctx2 = document.getElementById('rep-chart-2');
    chartRep2 = new Chart(ctx2, {
      type: an.chart2Cfg.tipo,
      plugins: [whiteBgPlugin],
      data: {
        labels: an.chart2Cfg.labels.length ? an.chart2Cfg.labels : ['Sin datos'],
        datasets: [{
          data: an.chart2Cfg.data.length ? an.chart2Cfg.data : [1],
          backgroundColor: palette,
          borderColor: '#FFFFFF',
          borderWidth: 2
        }]
      },
      options: {
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }
      }
    });

    // Reglas Ontológicas
    document.getElementById('rep-reglas-list').innerHTML = an.reglas.length
      ? an.reglas.map(r => `
          <div class="rep-rule-card ${r.prioridad}">
            <div class="r-head">
              <span>${r.id} · ${r.regla}</span>
              <span class="r-pill">Prioridad ${r.prioridad}</span>
            </div>
            <p><strong>Evidencia:</strong> ${r.evidencia}<br><strong>Decision sugerida:</strong> ${r.decision}</p>
          </div>
        `).join('')
      : '<p style="color:#7C6A60;font-size:0.85rem;">No hay suficientes registros en este rango para disparar reglas de inferencia.</p>';

    // Tripletas RDF / Ontología
    document.getElementById('rep-triplets-list').innerHTML = an.tripletas.map(t => `
      <span class="rep-triplet">(${t.s} → <b>${t.p}</b> → ${t.o} · <i>${t.m}</i>)</span>
    `).join('');

    // Tabla resumen
    const colsHtml = an.tablaResumenCols.map(c => `<th>${c}</th>`).join('');
    const rowsHtml = an.tablaResumenRows.length
      ? an.tablaResumenRows.map(row => '<tr>' + row.map((cell, idx) => {
          const isMoney = typeof cell === 'number' && /ingreso|venta|precio/i.test(an.tablaResumenCols[idx] || '');
          return `<td>${isMoney ? dinero(cell) : cell}</td>`;
        }).join('') + '</tr>').join('')
      : `<tr><td colspan="${an.tablaResumenCols.length}" style="text-align:center;padding:1.5rem;color:#7C6A60;">Sin registros para este filtro.</td></tr>`;

    document.getElementById('rep-tabla-resumen').innerHTML = `
      <table>
        <thead><tr>${colsHtml}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;
  }

  // ===== 5. GUARDAR Y BUSCAR REPORTES (LOCAL + SUPABASE OPCIONAL) =====
  function leerHistorialLocal() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch (e) { return []; }
  }

  async function guardarReporte(an) {
    const registro = {
      folio: an.folio,
      creadoEn: an.creadoEn,
      dominio: an.filtros.dominio,
      servicio: an.filtros.servicio,
      estilista: an.filtros.estilista,
      estado: an.filtros.estado,
      desde: an.filtros.desde,
      hasta: an.filtros.hasta,
      kpis: an.kpis,
      totalReglas: an.reglas.length
    };

    const hist = leerHistorialLocal();
    hist.unshift(registro);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hist.slice(0, 60)));

    // Intento silencioso de respaldo en Supabase si existe la tabla reportes_generados
    try {
      if (window.sb) {
        await window.sb.from('reportes_generados').insert([{
          folio: registro.folio,
          dominio: registro.dominio,
          servicio: registro.servicio,
          filtros: an.filtros,
          resumen_kpis: an.kpis,
          inferencias: an.reglas
        }]);
      }
    } catch (e) { /* Si la tabla no se ha creado, funciona sin problema con localStorage */ }
  }

  function renderHistorial() {
    const q = (document.getElementById('bus-rep-q')?.value || '').toLowerCase().trim();
    const dom = document.getElementById('bus-rep-dom')?.value || 'TODOS';
    const cont = document.getElementById('bus-rep-lista');
    if (!cont) return;

    const hist = leerHistorialLocal().filter(r => {
      if (dom !== 'TODOS' && r.dominio !== dom) return false;
      if (!q) return true;
      const txt = `${r.folio} ${r.dominio} ${r.servicio} ${r.estilista} ${r.desde} ${r.hasta}`.toLowerCase();
      return txt.includes(q);
    });

    if (!hist.length) {
      cont.innerHTML = `
        <div style="text-align:center;padding:2rem;color:#7C6A60;">
          <p style="margin-bottom:0.75rem;">No hay reportes guardados con ese criterio todavía.</p>
          <button type="button" class="btn btn-sm btn-primary" onclick="window.ReportesOntologia.abrirCrear()">Crear primer reporte</button>
        </div>
      `;
      return;
    }

    cont.innerHTML = hist.map(r => {
      const kpiResumen = (r.kpis || []).slice(0, 3).map(k => `${k.lbl}: <strong>${k.val}</strong>`).join(' · ');
      const fechaStr = new Date(r.creadoEn).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
      return `
        <div class="rep-saved-item">
          <div class="rep-saved-meta">
            <h4>${r.folio} · <span style="text-transform:capitalize;">${r.dominio}</span> (${r.servicio})</h4>
            <small>Periodo: ${r.desde || 'Inicio'} a ${r.hasta || 'Hoy'} · Estilista: ${r.estilista} · Generado: ${fechaStr}</small>
            <small style="margin-top:4px;">${kpiResumen}</small>
          </div>
          <div class="rep-export-row">
            <button type="button" class="btn btn-sm btn-outline" onclick="window.ReportesOntologia.reabrirReporte('${r.folio}')">👁️ Abrir</button>
            <button type="button" class="btn btn-sm btn-excel" onclick="window.ReportesOntologia.descargarDesdeHistorial('${r.folio}', 'excel')">📗 Excel</button>
            <button type="button" class="btn btn-sm btn-pdf" onclick="window.ReportesOntologia.descargarDesdeHistorial('${r.folio}', 'pdf')">📕 PDF</button>
            <button type="button" class="act-btn del" style="color:#9E2B3E;" onclick="window.ReportesOntologia.eliminarReporte('${r.folio}')" title="Eliminar">✕</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ===== 6. EXPORTAR A EXCEL (.XLSX) EDITABLE CON MÚLTIPLES HOJAS =====
  function exportarExcel() {
    if (!window.XLSX) {
      alert('No se cargo la libreria SheetJS (XLSX). Recarga la pagina.');
      return;
    }
    if (!analisisActual) ejecutarAnalisis(false);
    const an = analisisActual;
    const wb = XLSX.utils.book_new();

    // Hoja 1: Resumen Ejecutivo + Reglas Ontológicas
    const resumenAoa = [
      ['SAULO & AMOR SALON - REPORTE ONTOLOGICO PARA TOMA DE DECISIONES'],
      ['Folio', an.folio, 'Fecha Generacion', new Date(an.creadoEn).toLocaleString('es-MX')],
      ['Dominio', an.filtros.dominio, 'Servicio', an.filtros.servicio],
      ['Estilista', an.filtros.estilista, 'Estado', an.filtros.estado],
      ['Rango Fechas', `${an.filtros.desde} a ${an.filtros.hasta}`],
      [],
      ['INDICADORES CLAVE (KPIs)'],
      ['Metrica', 'Valor'],
      ...an.kpis.map(k => [k.lbl, k.val]),
      [],
      ['MOTOR DE INFERENCIA ONTOLOGICA Y DECISIONES'],
      ['Regla ID', 'Prioridad', 'Regla Logica', 'Evidencia Detectada', 'Decision Recomendada'],
      ...an.reglas.map(r => [r.id, r.prioridad.toUpperCase(), r.regla, r.evidencia, r.decision])
    ];
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenAoa);
    wsResumen['!cols'] = [{ wch: 24 }, { wch: 16 }, { wch: 44 }, { wch: 44 }, { wch: 48 }];
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen_Decisiones');

    // Hoja 2: Tablas Estadísticas (con valores numéricos reales para manipular/graficar)
    const statsAoa = [
      [an.tituloTabla.toUpperCase()],
      an.tablaResumenCols,
      ...an.tablaResumenRows,
      [],
      ['EVOLUCION MENSUAL'],
      ['Mes', 'Citas', 'Ingresos Citas', 'Pedidos', 'Ingresos Tienda', 'Diagnosticos 3D', 'Ingreso Combinado'],
      ...an.mesesOrdenados.map(m => [
        m.mes,
        m.citas,
        Number(m.ingresosCitas.toFixed(2)),
        m.pedidos,
        Number(m.ingresosTienda.toFixed(2)),
        m.diags,
        Number((m.ingresosCitas + m.ingresosTienda).toFixed(2))
      ]),
      [],
      ['DEMANDA DE CITAS POR DIA DE LA SEMANA'],
      ['Dia', 'Cantidad de Citas'],
      ...Object.entries(an.porDia)
    ];
    const wsStats = XLSX.utils.aoa_to_sheet(statsAoa);
    wsStats['!cols'] = [{ wch: 28 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsStats, 'Tablas_Estadisticas');

    // Hoja 3: Datos crudos de Citas (para tablas dinámicas y filtros libres)
    if (an.filtros.dominio === 'servicios' || an.filtros.dominio === 'integral') {
      const citasJson = an.citasFilt.map(c => ({
        ID: c.id,
        Fecha: fechaISO(c.fecha),
        Hora: c.hora ? String(c.hora).slice(0, 5) : '',
        Cliente: nombreCliente(c),
        Estilista: c.barberos?.nombre || '',
        Servicio: c.servicios?.nombre || '',
        Estado: c.estado || '',
        Metodo_Pago: c.metodo_pago || '',
        Precio_Total: Number(c.precio_total || 0),
        Deposito_Garantia: Number(c.deposito_garantia || 0),
        Pendiente: Number(c.pendiente || 0)
      }));
      const wsCitas = XLSX.utils.json_to_sheet(citasJson.length ? citasJson : [{ Aviso: 'Sin citas en este filtro' }]);
      wsCitas['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 8 }, { wch: 22 }, { wch: 18 }, { wch: 24 }, { wch: 13 }, { wch: 13 }, { wch: 13 }, { wch: 15 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsCitas, 'Datos_Citas');
    }

    // Hoja 4: Datos crudos de Pedidos
    if (an.filtros.dominio === 'tienda' || an.filtros.dominio === 'integral') {
      const ordersJson = an.ordersFilt.map(o => {
        let prods = '';
        try {
          const arr = typeof o.detalles === 'string' ? JSON.parse(o.detalles) : (o.detalles || []);
          prods = Array.isArray(arr) ? arr.map(i => `${i.cantidad || 1}x ${i.nombre}`).join('; ') : '';
        } catch (e) { prods = ''; }
        return {
          Referencia: o.referencia_pago || o.id,
          Fecha: fechaISO(o.created_at),
          Cliente: nombreCliente(o),
          Productos: prods,
          Metodo_Pago: o.metodo_pago || '',
          Estado: o.estado || '',
          Total: Number(o.total || 0)
        };
      });
      const wsOrders = XLSX.utils.json_to_sheet(ordersJson.length ? ordersJson : [{ Aviso: 'Sin pedidos en este filtro' }]);
      wsOrders['!cols'] = [{ wch: 18 }, { wch: 12 }, { wch: 22 }, { wch: 42 }, { wch: 13 }, { wch: 13 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, wsOrders, 'Datos_Pedidos');
    }

    // Hoja 5: Datos crudos de Diagnósticos 3D
    if (an.filtros.dominio === 'diagnosticos' || an.filtros.dominio === 'integral') {
      const diagsJson = an.diagsFilt.map(d => ({
        Fecha: fechaISO(d.fecha),
        Cliente: nombreCliente(d),
        Forma_Rostro: d.forma_rostro || '',
        Textura: d.textura || '',
        Densidad: d.densidad_capilar || '',
        Cuero_Cabelludo: d.cuero_cabelludo || '',
        Salud_Capilar: Number(d.salud_capilar ?? d.salud_score ?? 0)
      }));
      const wsDiags = XLSX.utils.json_to_sheet(diagsJson.length ? diagsJson : [{ Aviso: 'Sin diagnosticos en este filtro' }]);
      wsDiags['!cols'] = [{ wch: 12 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 16 }, { wch: 14 }];
      XLSX.utils.book_append_sheet(wb, wsDiags, 'Datos_Diagnosticos3D');
    }

    // Hoja 6: Tripletas Ontológicas (Sujeto - Predicado - Objeto)
    const ontJson = an.tripletas.map(t => ({
      Sujeto: t.s,
      Relacion_Predicado: t.p,
      Objeto: t.o,
      Evidencia_Metrica: t.m
    }));
    const wsOnt = XLSX.utils.json_to_sheet(ontJson.length ? ontJson : [{ Aviso: 'Sin tripletas generadas' }]);
    wsOnt['!cols'] = [{ wch: 26 }, { wch: 26 }, { wch: 24 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, wsOnt, 'Ontologia_Tripletas');

    XLSX.writeFile(wb, `SauloAmor_${an.folio}_${an.filtros.dominio}.xlsx`);
  }

  // ===== 7. EXPORTAR A PDF CON TABLAS Y GRÁFICAS =====
  function exportarPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('No se cargo la libreria jsPDF. Recarga la pagina.');
      return;
    }
    if (!analisisActual) ejecutarAnalisis(false);
    const an = analisisActual;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
    const pageW = doc.internal.pageSize.getWidth();

    // Encabezado pastel/café
    doc.setFillColor(67, 50, 43);
    doc.rect(0, 0, pageW, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('SAULO & AMOR SALON · REPORTE ONTOLOGICO', 14, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Folio: ${an.folio}  |  Dominio: ${an.filtros.dominio.toUpperCase()}  |  Servicio: ${an.filtros.servicio}`, 14, 19);
    doc.text(`Periodo: ${an.filtros.desde} a ${an.filtros.hasta}  |  Estilista: ${an.filtros.estilista}  |  Generado: ${new Date(an.creadoEn).toLocaleString('es-MX')}`, 14, 24);

    // KPIs
    let y = 35;
    doc.setTextColor(67, 50, 43);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('1. Indicadores Clave (KPIs)', 14, y);
    y += 3;

    doc.autoTable({
      startY: y,
      head: [an.kpis.map(k => k.lbl)],
      body: [an.kpis.map(k => k.val)],
      theme: 'grid',
      headStyles: { fillColor: [243, 194, 207], textColor: [67, 50, 43], fontStyle: 'bold', halign: 'center', fontSize: 8 },
      bodyStyles: { halign: 'center', fontStyle: 'bold', fontSize: 9.5, textColor: [67, 50, 43] },
      margin: { left: 14, right: 14 }
    });

    // Gráficas incrustadas desde los canvas de Chart.js
    y = doc.lastAutoTable.finalY + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('2. Analisis Grafico', 14, y);
    y += 4;

    const c1 = document.getElementById('rep-chart-1');
    const c2 = document.getElementById('rep-chart-2');
    if (c1 && c2) {
      const img1 = c1.toDataURL('image/png', 1.0);
      const img2 = c2.toDataURL('image/png', 1.0);
      doc.setDrawColor(234, 224, 216);
      doc.rect(14, y, 108, 60);
      doc.addImage(img1, 'PNG', 15, y + 1, 106, 58);
      doc.rect(126, y, 76, 60);
      doc.addImage(img2, 'PNG', 127, y + 1, 74, 58);
      y += 67;
    }

    // Motor Ontológico y Toma de Decisiones
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('3. Inferencias Ontologicas y Decisiones Recomendadas', 14, y);
    y += 3;

    doc.autoTable({
      startY: y,
      head: [['Regla', 'Prioridad', 'Evidencia Detectada', 'Accion / Decision Recomendada']],
      body: an.reglas.length
        ? an.reglas.map(r => [r.id, r.prioridad.toUpperCase(), r.evidencia, r.decision])
        : [['—', '—', 'Sin reglas activadas en este rango.', 'Amplia el filtro de fechas o servicio.']],
      theme: 'striped',
      headStyles: { fillColor: [122, 182, 203], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8, textColor: [55, 45, 40] },
      columnStyles: { 0: { cellWidth: 28, fontStyle: 'bold' }, 1: { cellWidth: 18 }, 2: { cellWidth: 66 }, 3: { cellWidth: 76 } },
      margin: { left: 14, right: 14 }
    });

    // Tabla Estadística Principal
    y = doc.lastAutoTable.finalY + 9;
    if (y > 230) { doc.addPage(); y = 18; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`4. ${an.tituloTabla}`, 14, y);
    y += 3;

    const bodyTabla = an.tablaResumenRows.map(row => row.map((cell, idx) => {
      const isMoney = typeof cell === 'number' && /ingreso|venta|precio/i.test(an.tablaResumenCols[idx] || '');
      return isMoney ? dinero(cell) : String(cell);
    }));

    doc.autoTable({
      startY: y,
      head: [an.tablaResumenCols],
      body: bodyTabla.length ? bodyTabla : [['Sin registros']],
      theme: 'striped',
      headStyles: { fillColor: [201, 123, 144], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8, textColor: [55, 45, 40] },
      margin: { left: 14, right: 14 }
    });

    // Tripletas Ontológicas
    if (an.tripletas.length) {
      y = doc.lastAutoTable.finalY + 9;
      if (y > 235) { doc.addPage(); y = 18; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('5. Grafo de Relaciones Ontologicas (Tripletas)', 14, y);
      y += 3;

      doc.autoTable({
        startY: y,
        head: [['Sujeto (Entidad)', 'Predicado (Relacion)', 'Objeto', 'Evidencia']],
        body: an.tripletas.map(t => [t.s, t.p, t.o, t.m]),
        theme: 'grid',
        headStyles: { fillColor: [67, 50, 43], textColor: [255, 255, 255], fontSize: 8 },
        bodyStyles: { fontSize: 8 },
        margin: { left: 14, right: 14 }
      });
    }

    // Pie de página numerado
    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFontSize(8);
      doc.setTextColor(130, 115, 105);
      doc.text(`Saulo & Amor Salon · Sistema de Ingenieria del Conocimiento · Pagina ${p} de ${totalPages}`, 14, doc.internal.pageSize.getHeight() - 8);
    }

    doc.save(`SauloAmor_${an.folio}_${an.filtros.dominio}.pdf`);
  }

  // ===== 8. ACCIONES PÚBLICAS PARA LOS BOTONES =====
  function ejecutarAnalisis(guardar) {
    const filtros = {
      dominio: document.getElementById('rep-dominio').value,
      servicio: document.getElementById('rep-servicio').value,
      estilista: document.getElementById('rep-estilista').value,
      estado: document.getElementById('rep-estado').value,
      desde: document.getElementById('rep-desde').value,
      hasta: document.getElementById('rep-hasta').value
    };
    analisisActual = construirAnalisis(filtros);
    renderAnalisisUI(analisisActual);
    if (guardar) guardarReporte(analisisActual);
  }

  function abrirCrear() {
    initUI();
    cerrarModales();
    poblarSelectores();
    alCambiarDominio();
    document.getElementById('modal-crear-reporte').classList.add('open');
    ejecutarAnalisis(false);
  }

  function abrirBuscar() {
    initUI();
    cerrarModales();
    renderHistorial();
    document.getElementById('modal-buscar-reporte').classList.add('open');
  }

  function cerrarModales() {
    document.querySelectorAll('.rep-overlay').forEach(el => el.classList.remove('open'));
  }

  function aplicarFiltrosDeHistorial(folio) {
    const item = leerHistorialLocal().find(r => r.folio === folio);
    if (!item) return null;
    poblarSelectores();
    document.getElementById('rep-dominio').value = item.dominio || 'servicios';
    alCambiarDominio();
    document.getElementById('rep-servicio').value = item.servicio || 'TODOS';
    document.getElementById('rep-estilista').value = item.estilista || 'TODOS';
    document.getElementById('rep-estado').value = item.estado || 'TODOS';
    document.getElementById('rep-desde').value = item.desde || '2024-12-01';
    document.getElementById('rep-hasta').value = item.hasta || '2026-12-31';

    analisisActual = construirAnalisis({
      dominio: item.dominio,
      servicio: item.servicio,
      estilista: item.estilista,
      estado: item.estado,
      desde: item.desde,
      hasta: item.hasta
    });
    analisisActual.folio = item.folio;
    return analisisActual;
  }

  function reabrirReporte(folio) {
    cerrarModales();
    document.getElementById('modal-crear-reporte').classList.add('open');
    const an = aplicarFiltrosDeHistorial(folio);
    if (an) renderAnalisisUI(an);
  }

  function descargarDesdeHistorial(folio, tipo) {
    reabrirReporte(folio);
    setTimeout(() => {
      if (tipo === 'excel') exportarExcel();
      if (tipo === 'pdf') exportarPDF();
    }, 120);
  }

  function eliminarReporte(folio) {
    if (!confirm(`¿Eliminar el reporte ${folio} del historial?`)) return;
    const nuevo = leerHistorialLocal().filter(r => r.folio !== folio);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevo));
    renderHistorial();
  }

  document.addEventListener('DOMContentLoaded', initUI);

  window.ReportesOntologia = {
    abrirCrear,
    abrirBuscar,
    cerrarModales,
    alCambiarDominio,
    ejecutarAnalisis,
    exportarExcel,
    exportarPDF,
    renderHistorial,
    reabrirReporte,
    descargarDesdeHistorial,
    eliminarReporte
  };
})();