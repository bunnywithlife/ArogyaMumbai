/* ============================================================
   ArogyaRail Mumbai — Interactive Geographic Rail & Hospital Map
   Pure SVG projection from real Mumbai lat/lng bounds.
   Supports zoom, pan, railway line toggles, distance rings,
   live availability pins, and rich hospital popups.
   ============================================================ */

class MumbaiRailMap {
  constructor(containerEl, options = {}) {
    this.el = containerEl;
    this.options = {
      showPopup: true,
      onSelectHospital: () => {},
      onBookHospital: () => {},
      onDetailsHospital: () => {},
      ...options
    };

    // Real lat/lng bounds covering Colaba/Churchgate -> Borivali -> Thane -> Belapur
    this.bounds = {
      minLat: 18.902,
      maxLat: 19.255,
      minLng: 72.768,
      maxLng: 73.068
    };
    this.vbW = 680;
    this.vbH = 740;

    // View transform (pan + zoom)
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0, panX: 0, panY: 0 };

    // State
    this.hospitals = [];
    this.activeLines = new Set(['WR', 'CR', 'HR', 'TH']);
    this.selectedHospitalId = null;
    this.refPoint = null; // { lat, lng, label }
    this.radiusKm = null;

    this._initDOM();
    this._bindEvents();
  }

  // Real equirectangular projection calibrated for 19°N latitude (cos(19°) ≈ 0.945)
  project(lat, lng) {
    const xRatio = (lng - this.bounds.minLng) / (this.bounds.maxLng - this.bounds.minLng);
    const yRatio = (this.bounds.maxLat - lat) / (this.bounds.maxLat - this.bounds.minLat);
    return {
      x: +(xRatio * this.vbW).toFixed(1),
      y: +(yRatio * this.vbH).toFixed(1)
    };
  }

  kmToSvgPx(km) {
    // 1 deg lat ≈ 111 km
    const degLat = km / 111;
    return (degLat / (this.bounds.maxLat - this.bounds.minLat)) * this.vbH;
  }

  _polygonPoints(coords) {
    return coords.map(([lat, lng]) => {
      const p = this.project(lat, lng);
      return `${p.x},${p.y}`;
    }).join(' ');
  }

  _initDOM() {
    this.el.innerHTML = `
      <div class="map-canvas-wrap" data-role="wrap">
        <svg class="map-svg" viewBox="0 0 ${this.vbW} ${this.vbH}" preserveAspectRatio="xMidYMid meet" data-role="svg" role="img" aria-label="Interactive Mumbai railway and hospital availability map">
          <defs>
            <pattern id="seaGrid-${this.el.id}" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 0 18 Q 9 14 18 18 T 36 18" fill="none" stroke="rgba(11,79,108,0.08)" stroke-width="1"/>
            </pattern>
            <filter id="pinShadow-${this.el.id}" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#0e1e2b" flood-opacity="0.32"/>
            </filter>
          </defs>
          <g data-role="viewport">
            <rect x="-400" y="-400" width="${this.vbW + 800}" height="${this.vbH + 800}" fill="#d6e7f0"/>
            <rect x="-400" y="-400" width="${this.vbW + 800}" height="${this.vbH + 800}" fill="url(#seaGrid-${this.el.id})"/>
            <g data-role="land"></g>
            <g data-role="rings"></g>
            <g data-role="lines"></g>
            <g data-role="stations"></g>
            <g data-role="ref"></g>
            <g data-role="hospitals"></g>
          </g>
        </svg>

        <div class="map-controls">
          <button type="button" class="map-ctrl-btn" data-action="zoom-in" title="Zoom in" aria-label="Zoom in">+</button>
          <button type="button" class="map-ctrl-btn" data-action="zoom-out" title="Zoom out" aria-label="Zoom out">−</button>
          <button type="button" class="map-ctrl-btn" data-action="reset" title="Reset view" aria-label="Reset map view">⌖</button>
        </div>

        <div class="map-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#116b45"></span>AVL</span>
          <span class="legend-item"><span class="legend-dot" style="background:#9a5b04"></span>LOW</span>
          <span class="legend-item"><span class="legend-dot" style="background:#b34712"></span>WL</span>
          <span class="legend-item"><span class="legend-dot" style="background:#9e212b"></span>FULL</span>
        </div>

        <div class="map-popup" data-role="popup" style="display:none;"></div>
      </div>
    `;

    this.wrap = this.el.querySelector('[data-role="wrap"]');
    this.svg = this.el.querySelector('[data-role="svg"]');
    this.viewport = this.el.querySelector('[data-role="viewport"]');
    this.landLayer = this.el.querySelector('[data-role="land"]');
    this.ringsLayer = this.el.querySelector('[data-role="rings"]');
    this.linesLayer = this.el.querySelector('[data-role="lines"]');
    this.stationsLayer = this.el.querySelector('[data-role="stations"]');
    this.refLayer = this.el.querySelector('[data-role="ref"]');
    this.hospLayer = this.el.querySelector('[data-role="hospitals"]');
    this.popup = this.el.querySelector('[data-role="popup"]');

    this._renderGeography();
    this._renderLocalities();
  }

  _renderGeography() {
    // Simplified, accurate Mumbai + Salsette Island + Trombay + Navi Mumbai mainland polygons
    const mumbaiIsland = [
      [18.905, 72.815], [18.922, 72.804], [18.940, 72.808], [18.955, 72.800],
      [18.972, 72.803], [18.994, 72.811], [19.018, 72.815], [19.035, 72.828],
      [19.048, 72.822], [19.064, 72.820], [19.088, 72.822], [19.115, 72.818],
      [19.142, 72.810], [19.170, 72.796], [19.205, 72.785], [19.245, 72.792],
      [19.255, 72.828], [19.255, 72.978], [19.222, 72.988], [19.190, 72.985],
      [19.160, 72.970], [19.128, 72.952], [19.092, 72.946], [19.068, 72.948],
      [19.035, 72.936], [19.010, 72.905], [19.000, 72.874], [18.985, 72.862],
      [18.960, 72.852], [18.938, 72.842], [18.918, 72.835], [18.905, 72.825]
    ];

    // Navi Mumbai & Thane East mainland across Thane Creek
    const naviMumbai = [
      [19.255, 72.996], [19.210, 72.998], [19.170, 72.990], [19.130, 72.992],
      [19.090, 72.985], [19.060, 72.982], [19.032, 72.988], [19.005, 73.012],
      [18.972, 73.015], [18.950, 73.068], [19.255, 73.068]
    ];

    // Sanjay Gandhi National Park + Powai Green Reserve
    const sgnp = [
      [19.245, 72.872], [19.240, 72.948], [19.198, 72.946], [19.162, 72.922],
      [19.138, 72.904], [19.136, 72.880], [19.168, 72.876], [19.205, 72.868]
    ];

    // Water labels
    const seaLabel = this.project(19.035, 72.785);
    const creekLabel = this.project(19.088, 72.968);
    const sgnpLabel = this.project(19.202, 72.908);
    const mumbaiLabel = this.project(19.152, 72.835);
    const naviLabel = this.project(19.092, 73.032);
    const southLabel = this.project(18.918, 72.868);

    this.landLayer.innerHTML = `
      <polygon points="${this._polygonPoints(mumbaiIsland)}" fill="#f2efe8" stroke="#b9c8d0" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="${this._polygonPoints(naviMumbai)}" fill="#efece4" stroke="#b9c8d0" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="${this._polygonPoints(sgnp)}" fill="#dcead8" stroke="#bcd3b5" stroke-width="1" stroke-linejoin="round" opacity="0.85"/>
      <text x="${seaLabel.x}" y="${seaLabel.y}" font-size="11" font-style="italic" fill="#5b8499" letter-spacing="1.6" text-anchor="middle" transform="rotate(-82 ${seaLabel.x} ${seaLabel.y})">ARABIAN SEA</text>
      <text x="${creekLabel.x}" y="${creekLabel.y}" font-size="9" font-style="italic" fill="#5b8499" letter-spacing="1" text-anchor="middle" transform="rotate(78 ${creekLabel.x} ${creekLabel.y})">THANE CREEK</text>
      <text x="${sgnpLabel.x}" y="${sgnpLabel.y}" font-size="8.5" font-weight="600" fill="#4f7447" text-anchor="middle">SGNP</text>
      <text x="${mumbaiLabel.x}" y="${mumbaiLabel.y}" font-size="9" font-weight="700" fill="#8b96a0" letter-spacing="1.2" text-anchor="middle">SUBURBS</text>
      <text x="${naviLabel.x}" y="${naviLabel.y}" font-size="8.5" font-weight="700" fill="#8b96a0" letter-spacing="1" text-anchor="middle">NAVI MUMBAI</text>
      <text x="${southLabel.x}" y="${southLabel.y}" font-size="8.5" font-weight="600" fill="#5b8499" text-anchor="middle">MUMBAI HARBOUR</text>
    `;
  }

  _renderLocalities() {
    this.linesLayer.innerHTML = '';

    const labelOffsets = {
      CCG: { dx: -8, dy: 3, anchor: 'end' },
      CSMT: { dx: 8, dy: 6, anchor: 'start' },
      MMCT: { dx: -9, dy: 4, anchor: 'end' },
      PR: { dx: -10, dy: -6, anchor: 'end' },
      DR: { dx: 9, dy: -6, anchor: 'start' },
      BA: { dx: -9, dy: 2, anchor: 'end' },
      ADH: { dx: -9, dy: 3, anchor: 'end' },
      BVI: { dx: -9, dy: 3, anchor: 'end' },
      SIN: { dx: 9, dy: -2, anchor: 'start' },
      CLA: { dx: 9, dy: -5, anchor: 'start' },
      GC: { dx: 8, dy: 11, anchor: 'start' },
      MLND: { dx: -9, dy: 3, anchor: 'end' },
      TNA: { dx: 8, dy: -6, anchor: 'start' },
      CMBR: { dx: 8, dy: 10, anchor: 'start' },
      VSH: { dx: 8, dy: -4, anchor: 'start' },
      BEPR: { dx: -8, dy: 12, anchor: 'end' }
    };
    const stationsHtml = STATIONS.map(st => {
      const visible = st.lines.some(l => this.activeLines.has(l));
      if (!visible) return '';
      const p = this.project(st.lat, st.lng);
      const off = labelOffsets[st.id];
      if (!off) return '';
      return `
        <g class="map-station" data-station="${st.id}">
          <circle cx="${p.x}" cy="${p.y}" r="2.2" fill="#8fa0ae" opacity="0.85"/>
          <text x="${p.x + off.dx}" y="${p.y + off.dy}" font-size="8.4" font-weight="600" fill="#4b5e6f" text-anchor="${off.anchor}" paint-order="stroke" stroke="#f2efe8" stroke-width="2.6" stroke-linejoin="round">${st.name}</text>
        </g>
      `;
    }).join('');
    this.stationsLayer.innerHTML = stationsHtml;
  }

  _bindEvents() {
    this.el.querySelector('[data-action="zoom-in"]').addEventListener('click', () => this.setZoom(this.zoom * 1.35));
    this.el.querySelector('[data-action="zoom-out"]').addEventListener('click', () => this.setZoom(this.zoom / 1.35));
    this.el.querySelector('[data-action="reset"]').addEventListener('click', () => this.resetView());

    // Wheel zoom
    this.wrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      this.setZoom(this.zoom * factor);
    }, { passive: false });

    // Drag pan
    this.wrap.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.map-controls') || e.target.closest('.map-popup') || e.target.closest('.map-pin')) return;
      this.isDragging = true;
      this.dragStart = { x: e.clientX, y: e.clientY, panX: this.panX, panY: this.panY };
      this.wrap.setPointerCapture(e.pointerId);
    });

    this.wrap.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const rect = this.svg.getBoundingClientRect();
      const scale = this.vbW / Math.max(rect.width, 1);
      this.panX = this.dragStart.panX + (e.clientX - this.dragStart.x) * scale;
      this.panY = this.dragStart.panY + (e.clientY - this.dragStart.y) * scale;
      this._applyTransform();
    });

    this.wrap.addEventListener('pointerup', () => {
      this.isDragging = false;
    });
    this.wrap.addEventListener('pointercancel', () => {
      this.isDragging = false;
    });
  }

  _applyTransform() {
    const cx = this.vbW / 2;
    const cy = this.vbH / 2;
    const tx = cx + this.panX - cx * this.zoom;
    const ty = cy + this.panY - cy * this.zoom;
    this.viewport.setAttribute('transform', `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${this.zoom.toFixed(3)})`);
  }

  setZoom(next) {
    this.zoom = Math.max(0.85, Math.min(4.2, next));
    this._applyTransform();
  }

  resetView() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this._applyTransform();
  }

  focusPoint(lat, lng, zoomLevel = 2.0) {
    const p = this.project(lat, lng);
    this.zoom = zoomLevel;
    this.panX = (this.vbW / 2 - p.x) * this.zoom;
    this.panY = (this.vbH / 2 - p.y) * this.zoom;
    this._applyTransform();
  }

  setActiveLines(lineCodes) {
    this.activeLines = new Set(lineCodes);
    this._renderLocalities();
  }

  setRefPoint(refPoint, radiusKm = 5) {
    this.refPoint = refPoint;
    this.radiusKm = radiusKm;
    this._renderRefAndRings();
  }

  _renderRefAndRings() {
    if (!this.refPoint) {
      this.ringsLayer.innerHTML = '';
      this.refLayer.innerHTML = '';
      return;
    }
    const p = this.project(this.refPoint.lat, this.refPoint.lng);
    const r3 = this.kmToSvgPx(3);
    const r6 = this.kmToSvgPx(6);
    this.ringsLayer.innerHTML = `
      <circle cx="${p.x}" cy="${p.y}" r="${r6}" fill="rgba(11,79,108,0.06)" stroke="#0b4f6c" stroke-width="1" stroke-dasharray="4,4" opacity="0.65"/>
      <circle cx="${p.x}" cy="${p.y}" r="${r3}" fill="rgba(11,79,108,0.08)" stroke="#0b4f6c" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.8"/>
      <text x="${p.x}" y="${p.y - r3 - 3}" font-size="8" font-weight="600" fill="#0b4f6c" text-anchor="middle">3 km</text>
      <text x="${p.x}" y="${p.y - r6 - 3}" font-size="8" font-weight="600" fill="#0b4f6c" text-anchor="middle">6 km</text>
    `;
    this.refLayer.innerHTML = `
      <circle cx="${p.x}" cy="${p.y}" r="8" fill="rgba(11,79,108,0.25)"/>
      <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#0b4f6c" stroke="#fff" stroke-width="1.8"/>
      <text x="${p.x}" y="${p.y - 11}" font-size="9" font-weight="700" fill="#0b4f6c" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="2.5">${this.refPoint.label}</text>
    `;
  }

  _bestStatus(hosp) {
    const rank = { AVL: 0, LOW: 1, WL: 2, FULL: 3, CLOSED: 4 };
    let best = 'FULL';
    for (const o of hosp.offerings) {
      const today = o.days[0];
      if (today && rank[today.status] < rank[best]) best = today.status;
    }
    return best;
  }

  _statusColor(st) {
    return {
      AVL: '#116b45',
      LOW: '#9a5b04',
      WL: '#b34712',
      FULL: '#9e212b',
      CLOSED: '#6b7280'
    }[st] || '#0b4f6c';
  }

  setHospitals(hospitalList, selectedId = null) {
    this.hospitals = hospitalList;
    if (selectedId !== null) this.selectedHospitalId = selectedId;

    // Slight visual offsets for co-located clusters (real lat/lng stays intact for Haversine)
    const pinJitter = {
      kem: [12, 8],
      tmh: [10, -10],
      gleneagles: [-12, 4],
      nair: [-10, -4],
      wockhardt: [12, 2],
      bhabha: [-8, -2],
      lilavati: [-14, 10]
    };

    const html = hospitalList.map(h => {
      const raw = this.project(h.lat, h.lng);
      const jit = pinJitter[h.id] || [0, 0];
      const p = { x: raw.x + jit[0], y: raw.y + jit[1] };
      const st = this._bestStatus(h);
      const color = this._statusColor(st);
      const isSel = h.id === this.selectedHospitalId;
      const r = isSel ? 11.5 : 8.2;
      return `
        <g class="map-pin" data-hosp="${h.id}" style="cursor:pointer;" filter="url(#pinShadow-${this.el.id})">
          ${isSel ? `<circle cx="${p.x}" cy="${p.y}" r="16" fill="${color}" opacity="0.24"/>` : ''}
          <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${color}" stroke="#ffffff" stroke-width="${isSel ? 2.8 : 2}"/>
          <path d="M ${p.x - 3.2} ${p.y} h 6.4 M ${p.x} ${p.y - 3.2} v 6.4" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/>
          ${isSel || this.zoom >= 1.45 ? `<text x="${p.x}" y="${p.y + r + 10}" font-size="8.8" font-weight="700" fill="#14212e" text-anchor="middle" paint-order="stroke" stroke="#ffffff" stroke-width="2.6">${h.code}</text>` : ''}
        </g>
      `;
    }).join('');
    this.hospLayer.innerHTML = html;

    this.hospLayer.querySelectorAll('.map-pin').forEach(pin => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        const hid = pin.dataset.hosp;
        this.selectHospital(hid, true);
      });
    });
  }

  selectHospital(hospId, focus = false) {
    this.selectedHospitalId = hospId;
    const hosp = this.hospitals.find(h => h.id === hospId);
    this.setHospitals(this.hospitals, hospId);
    if (!hosp) {
      this.popup.style.display = 'none';
      return;
    }
    if (focus) {
      this.focusPoint(hosp.lat, hosp.lng, Math.max(this.zoom, 1.65));
    }
    this.options.onSelectHospital(hosp);
    if (this.options.showPopup) {
      this._showPopup(hosp);
    }
  }

  _showPopup(h) {
    const station = STATIONS.find(s => s.id === h.stationId);
    const st = this._bestStatus(h);
    const minFee = Math.min(...h.offerings.map(o => o.fee));
    const feeLabel = minFee === 0 ? 'Free / ₹0' : `From ₹${minFee.toLocaleString('en-IN')}`;
    const lineColor = station ? RAIL_LINES[station.line].color : '#0b4f6c';
    const distExtra = h._userDistKm != null ? ` · <strong>${h._userDistKm.toFixed(1)} km from you</strong>` : '';

    this.popup.innerHTML = `
      <button type="button" class="map-popup__close" data-role="close-popup" aria-label="Close popup">×</button>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;padding-right:18px;">
        <span class="hosp-code" style="font-size:10px;padding:2px 5px;">${h.code}</span>
        <span class="type-badge type-${h.type}">${h.type}</span>
        <span style="font-family:var(--font-mono);font-size:10.5px;font-weight:700;color:${this._statusColor(st)};">${st}</span>
      </div>
      <div style="font-family:var(--font-display);font-weight:700;font-size:14px;line-height:1.2;margin-bottom:4px;">${h.name}</div>
      <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:6px;">
        <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${lineColor};margin-right:3px;"></span>
        ${station ? `${station.name} (${h.stationDistKm} km / ${h.walkMins}m walk)` : h.locality}${distExtra}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;font-family:var(--font-mono);font-size:11px;margin-bottom:8px;">
        <span style="background:var(--bg-subtle);padding:2px 6px;border-radius:3px;">${feeLabel}</span>
        <span style="background:var(--bg-subtle);padding:2px 6px;border-radius:3px;">ICU ${h.beds.icu} · ER ${h.beds.er}</span>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn-primary btn-xs" data-role="popup-book" style="flex:1;">Book Slot</button>
        <button type="button" class="btn btn-secondary btn-xs" data-role="popup-details">Details</button>
      </div>
    `;
    this.popup.style.display = 'block';

    this.popup.querySelector('[data-role="close-popup"]').addEventListener('click', () => {
      this.popup.style.display = 'none';
    });
    this.popup.querySelector('[data-role="popup-book"]').addEventListener('click', () => {
      this.options.onBookHospital(h);
    });
    this.popup.querySelector('[data-role="popup-details"]').addEventListener('click', () => {
      this.options.onDetailsHospital(h);
    });
  }
}
