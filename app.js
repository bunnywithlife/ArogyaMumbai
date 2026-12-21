/* ============================================================
   ArogyaMumbai — Application Logic
   Centralized hospital search, slot booking, Express + SQLite
   backend sync (with localStorage fallback), price guide, map,
   govt schemes eligibility checker, token tracker, admin stats.
   ============================================================ */

(() => {
  'use strict';

  const STORAGE = {
    users: 'arogyarail_users_v1',
    session: 'arogyarail_session_v1',
    tokens: 'arogyarail_tokens_v1',
    saved: 'arogyarail_saved_v1',
    authToken: 'arogyamumbai_auth_token_v1'
  };

  // App State
  const state = {
    apiOnline: false,
    authToken: localStorage.getItem(STORAGE.authToken) || '',
    lang: 'en',
    view: 'search',
    hospitals: hydrateHospitals(),
    query: '',
    stationId: '',
    locality: '',
    line: '',
    quota: '',
    hospType: '',
    maxPrice: 300000,
    maxStationDist: 99,
    avlToday: false,
    cashlessOnly: false,
    savedOnly: false,
    bloodBankOnly: false,
    icuOnly: false,
    ambulanceOnly: false,
    sortBy: 'best',
    showSplitMap: true,
    refPoint: null, // { lat, lng, label }
    compareIds: [],
    savedIds: loadJSON(STORAGE.saved, ['kem', 'tmh']),
    tokens: loadJSON(STORAGE.tokens, null),
    user: loadJSON(STORAGE.session, null),
    fullMapLines: new Set(['WR', 'CR', 'HR', 'TH']),
    highlightedHospId: null
  };

  async function apiFetch(url, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (state.authToken) headers.Authorization = `Bearer ${state.authToken}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  // Seed default demo account + sample PNR token on first visit
  function seedDefaults() {
    const users = loadJSON(STORAGE.users, []);
    if (users.length === 0) {
      users.push({
        id: 'u_demo',
        name: 'Ananya Patil',
        email: 'ananya.patil@example.com',
        phone: '9820123456',
        password: 'demo',
        abhaId: '91-4820-7315-6621',
        rationCard: 'Orange (MH-MJPJAY)',
        stationId: 'PR',
        family: [
          { id: 'f1', name: 'Ananya Patil', age: 31, gender: 'F', relation: 'Self' },
          { id: 'f2', name: 'Prakash Patil', age: 64, gender: 'M', relation: 'Father' },
          { id: 'f3', name: 'Sunita Patil', age: 59, gender: 'F', relation: 'Mother' }
        ]
      });
      saveJSON(STORAGE.users, users);
    }

    if (!state.tokens) {
      const today = getUpcomingDates()[0];
      state.tokens = [
        {
          pnr: 'MUM-KEM-48291',
          hospId: 'kem',
          hospCode: 'KEM',
          hospName: 'KEM Hospital (Seth G.S. Medical College)',
          stationText: 'Parel (PR) · 0.5 km',
          procId: 'gen-opd',
          procName: 'General OPD / Fever Consultation',
          doctor: 'Dr. Ramesh Kulkarni',
          room: 'OPD 104 · Ground',
          patientName: 'Prakash Patil',
          patientAge: 64,
          patientGender: 'M',
          dateKey: today.key,
          dateLabel: today.full,
          timeSlot: '10:15 AM',
          fee: 20,
          paidLabel: '₹20 (Pay at Counter)',
          quota: 'BMC',
          status: 'CONFIRMED',
          queuePos: 7,
          estWaitMins: 28,
          createdAt: new Date().toISOString()
        }
      ];
      saveJSON(STORAGE.tokens, state.tokens);
    }
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch { /* ignore storage quota errors */ }
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function fmtRupee(num) {
    if (num === 0) return '₹0 FREE';
    return `₹${Number(num).toLocaleString('en-IN')}`;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getStation(id) {
    return STATIONS.find(s => s.id === id);
  }

  function getProc(id) {
    return PROCEDURES.find(p => p.id === id);
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function showToast(msg, kind = 'ok') {
    const wrap = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${kind === 'error' ? 'error' : kind === 'warn' ? 'warn' : ''}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  // deterministic clean SVG pseudo-QR for token slips
  function miniQR(seedText) {
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
    const size = 9;
    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const corner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const bit = ((Math.abs(hash * (r + 3) + c * 31) >> ((r + c) % 7)) & 1) === 1;
        if (corner && (r === 0 || r === 2 || r === size - 1 || r === size - 3 || c === 0 || c === 2 || c === size - 1 || c === size - 3 || (r === 1 && c === 1) || (r === 1 && c === size - 2) || (r === size - 2 && c === 1))) {
          rects += `<rect x="${c * 6}" y="${r * 6}" width="5.4" height="5.4" fill="#14212e"/>`;
        } else if (!corner && bit) {
          rects += `<rect x="${c * 6}" y="${r * 6}" width="5.4" height="5.4" fill="#14212e"/>`;
        }
      }
    }
    return `<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">${rects}</svg>`;
  }

  /* ============================================================
     Map Instances
     ============================================================ */
  let splitMapInstance = null;
  let fullMapInstance = null;

  function initMaps() {
    splitMapInstance = new MumbaiRailMap(document.getElementById('splitMap'), {
      onSelectHospital: (h) => highlightCard(h.id),
      onBookHospital: (h) => openBookModal(h.id, h.offerings[0].id, 0),
      onDetailsHospital: (h) => openDetailsModal(h.id)
    });
    fullMapInstance = new MumbaiRailMap(document.getElementById('fullMap'), {
      onSelectHospital: (h) => {
        document.querySelectorAll('.map-list-item').forEach(el => {
          el.classList.toggle('active', el.dataset.hid === h.id);
        });
      },
      onBookHospital: (h) => openBookModal(h.id, h.offerings[0].id, 0),
      onDetailsHospital: (h) => openDetailsModal(h.id)
    });
  }

  function highlightCard(hospId) {
    state.highlightedHospId = hospId;
    document.querySelectorAll('.hosp-card').forEach(c => {
      c.classList.toggle('highlighted', c.dataset.hid === hospId);
    });
    const el = document.querySelector(`.hosp-card[data-hid="${hospId}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ============================================================
     Populate Dropdowns & Hero Stats
     ============================================================ */
  function populateStaticControls() {
    // Datalist suggestions (procedures + doctors + localities)
    const dl = document.getElementById('procSuggestions');
    const items = [];
    PROCEDURES.forEach(p => items.push(`<option value="${esc(p.name)}">${esc(p.category)}</option>`));
    state.hospitals.forEach(h => {
      h.offerings.forEach(o => items.push(`<option value="${esc(o.doctor)}">${esc(h.code)} · ${esc(o.qual)}</option>`));
    });
    dl.innerHTML = items.join('');

    // Station select grouped by Mumbai zone
    const stSelect = document.getElementById('stationSelect');
    const grouped = { WR: [], CR: [], HR: [], TH: [] };
    const zoneNames = {
      WR: 'Western Suburbs',
      CR: 'Central Suburbs',
      HR: 'Harbour & East',
      TH: 'Thane – Navi Mumbai'
    };
    STATIONS.forEach(s => grouped[s.line].push(s));
    let html = '<option value="">All Mumbai Localities &amp; Stations</option>';
    Object.entries(grouped).forEach(([code, list]) => {
      if (!list.length) return;
      html += `<optgroup label="${zoneNames[code]}">`;
      list.forEach(s => {
        html += `<option value="${s.id}">${esc(s.name)} (${s.id})</option>`;
      });
      html += '</optgroup>';
    });
    stSelect.innerHTML = html;

    // Locality select
    const localities = [...new Set(state.hospitals.map(h => h.locality))].sort();
    document.getElementById('localitySelect').innerHTML =
      '<option value="">All Mumbai Localities</option>' +
      localities.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('');

    // Price Guide categories
    const cats = [...new Set(PROCEDURES.map(p => p.category))].sort();
    document.getElementById('priceCategoryFilter').innerHTML =
      '<option value="">All Categories</option>' +
      cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    updateHeroStats();
  }

  function updateHeroStats() {
    document.getElementById('statHosp').textContent = state.hospitals.length;
    document.getElementById('statStations').textContent = STATIONS.length;
    let totalSlots = 0;
    state.hospitals.forEach(h => h.offerings.forEach(o => {
      if (o.days[0].status === 'AVL' || o.days[0].status === 'LOW') totalSlots += o.days[0].count;
    }));
    document.getElementById('statOpenSlots').textContent = totalSlots;
    document.getElementById('tokenCountBadge').textContent = state.tokens.filter(tk => tk.status !== 'CANCELLED').length;
  }

  /* ============================================================
     Core Filtering & Sorting Engine
     ============================================================ */
  function matchesQuery(h, o, q) {
    if (!q) return true;
    const norm = q.toLowerCase().trim();
    const proc = getProc(o.procId);
    const st = getStation(h.stationId);
    const hay = [
      h.name, h.code, h.locality, h.type,
      st ? `${st.name} ${st.id}` : '',
      o.doctor, o.qual, o.quota,
      proc ? `${proc.name} ${proc.category} ${proc.keywords}` : ''
    ].join(' ').toLowerCase();
    return norm.split(/\s+/).every(tok => hay.includes(tok));
  }

  function getFilteredResults() {
    const q = state.query.trim();
    const ref = state.refPoint || (state.stationId ? (() => {
      const s = getStation(state.stationId);
      return s ? { lat: s.lat, lng: s.lng, label: s.name } : null;
    })() : null);

    const out = [];
    for (const h of state.hospitals) {
      const st = getStation(h.stationId);
      const userDistKm = ref ? haversineKm(ref.lat, ref.lng, h.lat, h.lng) : null;

      // Hospital-level filters
      if (state.hospType && h.type !== state.hospType) continue;
      if (state.locality && h.locality !== state.locality) continue;
      if (state.line && (!st || !st.lines.includes(state.line))) continue;
      if (state.stationId && h.stationId !== state.stationId) {
        // Also allow hospitals within 3.5 km of selected station when searching nearby!
        const selSt = getStation(state.stationId);
        const distToSel = selSt ? haversineKm(selSt.lat, selSt.lng, h.lat, h.lng) : 99;
        if (distToSel > 3.5) continue;
      }
      if (h.stationDistKm > state.maxStationDist) continue;
      if (state.savedOnly && !state.savedIds.includes(h.id)) continue;
      if (state.bloodBankOnly && !h.bloodBank) continue;
      if (state.icuOnly && h.beds.icu <= 0) continue;
      if (state.ambulanceOnly && !h.ambulance) continue;

      if (state.quota && state.quota !== 'CASHLESS' && !h.schemes.includes(state.quota)) continue;

      // Offering-level filters
      const matchingOfferings = h.offerings.filter(o => {
        if (!matchesQuery(h, o, q)) return false;
        const effectivePrice = (state.cashlessOnly || state.quota === 'CASHLESS') && o.cashless ? 0 : o.fee;
        if (effectivePrice > state.maxPrice) return false;
        if (state.cashlessOnly && !o.cashless) return false;
        if (state.quota === 'CASHLESS' && !o.cashless) return false;
        if (state.avlToday && !['AVL', 'LOW'].includes(o.days[0].status)) return false;
        return true;
      });

      if (matchingOfferings.length === 0) continue;

      out.push({
        ...h,
        _userDistKm: userDistKm,
        _offerings: matchingOfferings,
        _minFee: Math.min(...matchingOfferings.map(o => o.fee)),
        _bestRank: Math.min(...matchingOfferings.map(o => ({ AVL: 0, LOW: 1, WL: 2, FULL: 3, CLOSED: 4 }[o.days[0].status]))),
        _minWait: Math.min(...matchingOfferings.map(o => o.avgWaitMins))
      });
    }

    // Sorting
    const sortFn = {
      best: (a, b) => a._bestRank - b._bestRank || (a._userDistKm ?? 99) - (b._userDistKm ?? 99) || a._minFee - b._minFee,
      'price-asc': (a, b) => a._minFee - b._minFee || a._bestRank - b._bestRank,
      'price-desc': (a, b) => b._minFee - a._minFee,
      'station-dist': (a, b) => a.stationDistKm - b.stationDistKm,
      nearest: (a, b) => (a._userDistKm ?? a.stationDistKm) - (b._userDistKm ?? b.stationDistKm),
      wait: (a, b) => a._minWait - b._minWait,
      rating: (a, b) => b.rating - a.rating
    }[state.sortBy] || ((a, b) => a._bestRank - b._bestRank);

    out.sort(sortFn);
    return out;
  }

  // Smart Alternate ("Vikalp") finder when a slot is FULL or WL
  function findAlternate(currHosp, procId) {
    let best = null;
    for (const h of state.hospitals) {
      if (h.id === currHosp.id) continue;
      const o = h.offerings.find(x => x.procId === procId && ['AVL', 'LOW'].includes(x.days[0].status));
      if (!o) continue;
      const dist = haversineKm(currHosp.lat, currHosp.lng, h.lat, h.lng);
      if (!best || dist < best.dist) {
        best = { hosp: h, offering: o, dist };
      }
    }
    return best;
  }

  /* ============================================================
     Render Search & Slot Board
     ============================================================ */
  function renderSearchView() {
    const results = getFilteredResults();
    const listEl = document.getElementById('resultsList');
    const totalOfferings = results.reduce((sum, h) => sum + h._offerings.length, 0);

    document.getElementById('resultsCount').textContent = `${results.length} Hospital${results.length === 1 ? '' : 's'} · ${totalOfferings} Slot Boards`;
    const metaParts = ['Live 4-day availability'];
    if (state.stationId) {
      const s = getStation(state.stationId);
      if (s) metaParts.push(`Near ${s.name} (${s.id})`);
    } else if (state.refPoint) {
      metaParts.push(`Sorted from ${state.refPoint.label}`);
    }
    if (state.maxPrice < 300000) metaParts.push(`Max ${fmtRupee(state.maxPrice)}`);
    if (state.quota) metaParts.push(`Quota: ${state.quota}`);
    document.getElementById('resultsMeta').textContent = metaParts.join(' · ');

    // Sync split map
    if (splitMapInstance) {
      const ref = state.refPoint || (state.stationId ? (() => {
        const s = getStation(state.stationId);
        return s ? { lat: s.lat, lng: s.lng, label: s.name } : null;
      })() : null);
      splitMapInstance.setRefPoint(ref);
      splitMapInstance.setActiveLines(state.line ? [state.line] : ['WR', 'CR', 'HR', 'TH']);
      splitMapInstance.setHospitals(results, state.highlightedHospId);
      document.getElementById('splitMapCount').textContent = `${results.length} pin${results.length === 1 ? '' : 's'}`;
    }

    if (results.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching hospital slots found</h3>
          <p>Try clearing the max price limit, switching railway line to All Lines, or searching a broader term like <strong>OPD</strong>, <strong>Cataract</strong>, or <strong>MRI</strong>.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn" style="margin-top:8px;">Reset All Filters</button>
        </div>
      `;
      document.getElementById('emptyResetBtn').addEventListener('click', resetAllFilters);
      return;
    }

    listEl.innerHTML = results.map(h => {
      const st = getStation(h.stationId);
      const isSaved = state.savedIds.includes(h.id);
      const inCompare = state.compareIds.includes(h.id);
      const distBadge = h._userDistKm != null
        ? `<span class="bed-pill" style="background:var(--brand-soft);color:var(--brand-ink);border-color:#b6d4e0;">${h._userDistKm.toFixed(1)} km away</span>`
        : '';

      const rowsHtml = h._offerings.map(o => {
        const proc = getProc(o.procId);
        const daysHtml = o.days.map((d, di) => {
          const stText = d.status === 'AVL' ? `${t('avl')} ${d.count}`
            : d.status === 'LOW' ? `${t('low')} ${d.count}`
              : d.status === 'WL' ? `${t('wl')} ${d.count}`
                : d.status === 'CLOSED' ? t('closed') : t('full');
          const clickable = d.status !== 'FULL' && d.status !== 'CLOSED';
          return `
            <button type="button" class="day-cell st-${d.status}"
              ${clickable ? `data-book="${h.id}|${o.id}|${di}"` : 'disabled'}
              title="${clickable ? 'Click to book slot' : 'No slots available on this date'}">
              <span class="day-cell__date">${d.short}</span>
              <span class="day-cell__status">${stText}</span>
              <span class="day-cell__time">${d.nextTime}</span>
            </button>
          `;
        }).join('');

        // Alternate ("Vikalp") banner if today is FULL or WL
        let altHtml = '';
        if (['FULL', 'WL'].includes(o.days[0].status)) {
          const alt = findAlternate(h, o.procId);
          if (alt) {
            const altSt = getStation(alt.hosp.stationId);
            altHtml = `
              <div class="alt-banner">
                <span><strong>Alternate Available:</strong> ${esc(alt.hosp.name)} (${altSt ? altSt.name : alt.hosp.locality}, ${alt.dist.toFixed(1)} km away) has <strong class="mono">AVL ${alt.offering.days[0].count}</strong> today at <strong class="mono">${fmtRupee(alt.offering.fee)}</strong>.</span>
                <button type="button" class="btn btn-secondary btn-xs" data-book="${alt.hosp.id}|${alt.offering.id}|0">Book Alternate</button>
              </div>
            `;
          }
        }

        const priceDisplay = o.cashless && o.fee > 0
          ? `<div class="price-main">₹0*</div><div class="price-strike">₹${o.fee.toLocaleString('en-IN')}</div><div class="price-note">Govt Scheme Cover</div>`
          : `<div class="price-main">${fmtRupee(o.fee)}</div><div class="price-sub">${o.fee <= 20 ? 'BMC Case Paper' : h.type === 'Govt' ? 'Subsidized Tariff' : 'Published Fee'}</div>`;

        return `
          <div class="slot-row">
            <div class="doc-info">
              <div class="doc-proc">
                ${esc(proc ? proc.name : o.procId)}
                ${o.cashless ? `<span class="scheme-tag">${esc(o.quota)}</span>` : ''}
              </div>
              <div class="doc-name">${esc(o.doctor)} <span style="color:var(--ink-faint);">· ${esc(o.qual)}</span></div>
              <div class="doc-meta">
                <span>${esc(o.room)}</span>
                <span>· ~${o.avgWaitMins} min wait</span>
              </div>
            </div>
            <div class="price-block">${priceDisplay}</div>
            <div>
              <div class="day-strip">${daysHtml}</div>
            </div>
          </div>
          ${altHtml}
        `;
      }).join('');

      return `
        <article class="hosp-card ${state.highlightedHospId === h.id ? 'highlighted' : ''}" data-hid="${h.id}">
          <div class="hosp-card__head">
            <div class="hosp-title-group">
              <span class="hosp-code">${esc(h.code)}</span>
              <div class="hosp-name-wrap">
                <h3 class="hosp-name">
                  ${esc(h.name)}
                  <span class="type-badge type-${h.type}">${h.type}</span>
                </h3>
                <div class="hosp-station-meta">
                  ${st ? `<span class="line-badge line-${st.line}">${st.line}</span><span><strong>${esc(st.name)} (${st.id})</strong> · ${h.stationDistKm} km (${h.walkMins}m walk)</span>` : ''}
                  <span>· ${esc(h.locality)}</span>
                  <span>· ★ ${h.rating}</span>
                </div>
              </div>
            </div>
            <div class="hosp-head-right">
              ${distBadge}
              <span class="bed-pill">ICU ${h.beds.icu}</span>
              <span class="bed-pill">ER ${h.beds.er}</span>
              <button type="button" class="btn btn-ghost btn-xs" data-save="${h.id}" title="${isSaved ? 'Remove bookmark' : 'Save hospital'}" aria-label="Bookmark hospital">
                ${isSaved ? '★ Saved' : '☆ Save'}
              </button>
            </div>
          </div>

          <div class="hosp-card__body">${rowsHtml}</div>

          <div class="hosp-card__foot">
            <div class="foot-schemes">
              ${h.schemes.slice(0, 5).map(sc => `<span class="bed-pill" style="font-size:10px;">${esc(sc)}</span>`).join('')}
              ${h.schemes.length > 5 ? `<span style="font-size:11px;color:var(--ink-muted);">+${h.schemes.length - 5} more</span>` : ''}
            </div>
            <div class="foot-actions">
              <button type="button" class="btn btn-ghost btn-xs" data-locate="${h.id}">View on Map</button>
              <button type="button" class="btn ${inCompare ? 'btn-primary' : 'btn-secondary'} btn-xs" data-compare="${h.id}">${inCompare ? '✓ Comparing' : '+ Compare'}</button>
              <button type="button" class="btn btn-secondary btn-xs" data-details="${h.id}">Hospital Info</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Wire dynamic actions inside results list
    listEl.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [hid, oid, di] = btn.dataset.book.split('|');
        openBookModal(hid, oid, Number(di));
      });
    });
    listEl.querySelectorAll('[data-save]').forEach(btn => {
      btn.addEventListener('click', () => toggleSaved(btn.dataset.save));
    });
    listEl.querySelectorAll('[data-compare]').forEach(btn => {
      btn.addEventListener('click', () => toggleCompare(btn.dataset.compare));
    });
    listEl.querySelectorAll('[data-details]').forEach(btn => {
      btn.addEventListener('click', () => openDetailsModal(btn.dataset.details));
    });
    listEl.querySelectorAll('[data-locate]').forEach(btn => {
      btn.addEventListener('click', () => {
        const hid = btn.dataset.locate;
        if (!state.showSplitMap) {
          state.showSplitMap = true;
          updateSplitMapVisibility();
        }
        splitMapInstance.selectHospital(hid, true);
        if (window.innerWidth < 1120) {
          document.getElementById('splitMapPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  function toggleSaved(hid) {
    if (state.savedIds.includes(hid)) {
      state.savedIds = state.savedIds.filter(x => x !== hid);
      showToast('Removed from saved hospitals', 'warn');
    } else {
      state.savedIds.push(hid);
      showToast('Hospital saved for quick access');
    }
    saveJSON(STORAGE.saved, state.savedIds);
    renderSearchView();
  }

  function toggleCompare(hid) {
    if (state.compareIds.includes(hid)) {
      state.compareIds = state.compareIds.filter(x => x !== hid);
    } else {
      if (state.compareIds.length >= 3) {
        showToast('You can compare up to 3 hospitals at once', 'warn');
        return;
      }
      state.compareIds.push(hid);
    }
    renderCompareTray();
    renderSearchView();
  }

  function renderCompareTray() {
    const tray = document.getElementById('compareTray');
    if (state.compareIds.length === 0) {
      tray.classList.add('hidden');
      return;
    }
    tray.classList.remove('hidden');
    document.getElementById('comparePills').innerHTML = state.compareIds.map(id => {
      const h = state.hospitals.find(x => x.id === id);
      return `<span class="compare-pill">${esc(h ? h.code : id)} <button type="button" data-rm-cmp="${id}" aria-label="Remove">×</button></span>`;
    }).join('');
    tray.querySelectorAll('[data-rm-cmp]').forEach(btn => {
      btn.addEventListener('click', () => toggleCompare(btn.dataset.rmCmp));
    });
  }

  function openCompareModal() {
    const list = state.compareIds.map(id => state.hospitals.find(h => h.id === id)).filter(Boolean);
    if (list.length < 2) {
      showToast('Select at least 2 hospitals to compare', 'warn');
      return;
    }
    const cols = list.map(h => {
      const st = getStation(h.stationId);
      const minFee = Math.min(...h.offerings.map(o => o.fee));
      const maxFee = Math.max(...h.offerings.map(o => o.fee));
      const avlCount = h.offerings.reduce((s, o) => s + (['AVL', 'LOW'].includes(o.days[0].status) ? o.days[0].count : 0), 0);
      return { h, st, minFee, maxFee, avlCount };
    });

    const rows = [
      ['Type / Accreditation', c => `<span class="type-badge type-${c.h.type}">${c.h.type}</span><br/><small>${esc(c.h.accreditation)}</small>`],
      ['Nearest Station', c => c.st ? `<span class="line-badge line-${c.st.line}">${c.st.line}</span> ${esc(c.st.name)}<br/><small>${c.h.stationDistKm} km (${c.h.walkMins}m walk)</small>` : esc(c.h.locality)],
      ['Published Fee Range', c => `<strong class="mono">${fmtRupee(c.minFee)}</strong> – <span class="mono">${fmtRupee(c.maxFee)}</span>`],
      ['Open Slots Today', c => `<strong class="mono" style="color:var(--avl);">${c.avlCount} slots</strong>`],
      ['Live Beds (Gen / ICU / ER)', c => `<span class="mono">${c.h.beds.general} / ${c.h.beds.icu} / ${c.h.beds.er}</span>`],
      ['Govt Schemes', c => c.h.schemes.map(s => `<span class="bed-pill" style="font-size:10px;margin:1px;">${esc(s)}</span>`).join(' ')],
      ['Blood Bank / Ambulance', c => `${c.h.bloodBank ? '✓ Blood Bank' : '— No Blood Bank'}<br/>${c.h.ambulance ? '✓ 24×7 Ambulance' : '—'}`],
      ['Rating', c => `<strong>★ ${c.h.rating}</strong> / 5`],
      ['OPD Hours', c => `<small>${esc(c.h.opdHours)}</small>`]
    ];

    document.getElementById('compareModalBody').innerHTML = `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Metric</th>
              ${cols.map(c => `<th><span class="hosp-code" style="font-size:10px;padding:2px 5px;margin-right:4px;">${c.h.code}</span>${esc(c.h.name)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(([label, fn]) => `
              <tr>
                <td><strong>${label}</strong></td>
                ${cols.map(c => `<td>${fn(c)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    openModal('compareModal');
  }

  /* ============================================================
     View 2: Transparent Price Guide
     ============================================================ */
  function renderPriceGuide() {
    const q = document.getElementById('priceSearchInput').value.trim().toLowerCase();
    const cat = document.getElementById('priceCategoryFilter').value;

    const filteredProcs = PROCEDURES.filter(p => {
      if (cat && p.category !== cat) return false;
      if (!q) return true;
      return `${p.name} ${p.category} ${p.keywords}`.toLowerCase().includes(q);
    });

    const maxPrivate = Math.max(...PROCEDURES.map(p => p.privateRange[1]));
    const schemeCount = PROCEDURES.filter(p => p.schemeCovered).length;
    const avgGovt = Math.round(PROCEDURES.reduce((s, p) => s + p.govtRange[0], 0) / PROCEDURES.length);
    const savingsPct = 82;

    document.getElementById('priceStats').innerHTML = `
      <div class="stat-card">
        <div class="stat-card__label">Procedures Indexed</div>
        <div class="stat-card__val">${PROCEDURES.length}</div>
        <div class="stat-card__sub">Across ${state.hospitals.length} Mumbai hospitals</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Govt Scheme Covered</div>
        <div class="stat-card__val" style="color:var(--avl);">${schemeCount}</div>
        <div class="stat-card__sub">MJPJAY / AB-PMJAY / JSSK / PMNDP</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Avg. Govt Starting Fee</div>
        <div class="stat-card__val">₹${avgGovt.toLocaleString('en-IN')}</div>
        <div class="stat-card__sub">BMC OPD starts at ₹10–₹20</div>
      </div>
      <div class="stat-card">
        <div class="stat-card__label">Typical Govt Savings</div>
        <div class="stat-card__val" style="color:var(--brand);">~${savingsPct}%</div>
        <div class="stat-card__sub">Compared to private tariffs</div>
      </div>
    `;

    document.getElementById('priceTableBody').innerHTML = filteredProcs.map(p => {
      const pct = Math.max(8, Math.round((p.privateRange[1] / maxPrivate) * 100));
      return `
        <tr>
          <td><strong>${esc(p.name)}</strong></td>
          <td><span class="bed-pill">${esc(p.category)}</span></td>
          <td class="mono" style="color:var(--avl);font-weight:600;">${fmtRupee(p.govtRange[0])} – ${fmtRupee(p.govtRange[1])}</td>
          <td class="mono">${fmtRupee(p.trustRange[0])} – ${fmtRupee(p.trustRange[1])}</td>
          <td class="mono" style="color:var(--ink-2);">${fmtRupee(p.privateRange[0])} – ${fmtRupee(p.privateRange[1])}</td>
          <td>
            <div class="cost-bar-track" title="Relative max private cost">
              <div class="cost-bar-fill" style="width:${pct}%;"></div>
            </div>
          </td>
          <td>${p.schemeCovered ? '<span class="scheme-tag">YES · ₹0*</span>' : '<span style="font-size:11.5px;color:var(--ink-faint);">Standard</span>'}</td>
          <td><button type="button" class="btn btn-secondary btn-xs" data-jump-proc="${esc(p.name)}">Check Slots</button></td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('[data-jump-proc]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.query = btn.dataset.jumpProc.split('/')[0].trim();
        document.getElementById('qInput').value = state.query;
        switchView('search');
        renderSearchView();
      });
    });

    // Flattened hospital-wise published fees sorted lowest first
    const flat = [];
    state.hospitals.forEach(h => {
      h.offerings.forEach(o => {
        const proc = getProc(o.procId);
        if (cat && (!proc || proc.category !== cat)) return;
        const hay = `${h.name} ${h.locality} ${o.doctor} ${proc ? proc.name + ' ' + proc.keywords : ''}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        flat.push({ h, o, proc });
      });
    });
    flat.sort((a, b) => a.o.fee - b.o.fee);

    document.getElementById('priceOfferingsBody').innerHTML = flat.slice(0, 40).map(({ h, o, proc }) => {
      const st = getStation(h.stationId);
      const d = o.days[0];
      const clickable = d.status !== 'FULL' && d.status !== 'CLOSED';
      return `
        <tr>
          <td><strong>${esc(h.code)}</strong> · ${esc(h.name)}</td>
          <td><span class="type-badge type-${h.type}">${h.type}</span> ${st ? `<span class="line-badge line-${st.line}">${st.id}</span>` : ''}</td>
          <td><strong>${esc(proc ? proc.name : o.procId)}</strong><br/><small style="color:var(--ink-muted);">${esc(o.doctor)}</small></td>
          <td class="mono" style="font-weight:700;">${fmtRupee(o.fee)}${o.cashless ? ' <span class="scheme-tag">₹0*</span>' : ''}</td>
          <td><span class="day-cell st-${d.status}" style="display:inline-flex;padding:2px 7px;flex-direction:row;gap:4px;"><span class="day-cell__status">${d.status} ${d.count || ''}</span></span></td>
          <td>${clickable ? `<button type="button" class="btn btn-primary btn-xs" data-pbook="${h.id}|${o.id}">Book</button>` : '<span style="font-size:11px;color:var(--ink-faint);">Full</span>'}</td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('[data-pbook]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [hid, oid] = btn.dataset.pbook.split('|');
        openBookModal(hid, oid, 0);
      });
    });
  }

  /* ============================================================
     View 3: Full-Screen Live Map
     ============================================================ */
  function renderFullMapView() {
    if (!fullMapInstance) return;
    const q = document.getElementById('fullMapFilter').value.trim().toLowerCase();
    const list = state.hospitals
      .filter(h => {
        const st = getStation(h.stationId);
        if (st && !st.lines.some(l => state.fullMapLines.has(l))) return false;
        if (!q) return true;
        return `${h.name} ${h.code} ${h.locality} ${st ? st.name + ' ' + st.id : ''}`.toLowerCase().includes(q);
      })
      .map(h => ({
        ...h,
        _userDistKm: state.refPoint ? haversineKm(state.refPoint.lat, state.refPoint.lng, h.lat, h.lng) : null
      }))
      .sort((a, b) => (a._userDistKm ?? a.stationDistKm) - (b._userDistKm ?? b.stationDistKm));

    fullMapInstance.setActiveLines([...state.fullMapLines]);
    fullMapInstance.setRefPoint(state.refPoint);
    fullMapInstance.setHospitals(list, state.highlightedHospId);

    const listEl = document.getElementById('fullMapList');
    listEl.innerHTML = list.map(h => {
      const st = getStation(h.stationId);
      const minFee = Math.min(...h.offerings.map(o => o.fee));
      return `
        <div class="map-list-item ${state.highlightedHospId === h.id ? 'active' : ''}" data-hid="${h.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:13px;"><span class="hosp-code" style="font-size:10px;padding:1px 5px;margin-right:5px;">${h.code}</span>${esc(h.name)}</strong>
          </div>
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;">
            ${st ? `<span class="line-badge line-${st.line}">${st.line}</span> ${esc(st.name)} (${h.stationDistKm} km)` : esc(h.locality)}
            ${h._userDistKm != null ? ` · <strong style="color:var(--brand);">${h._userDistKm.toFixed(1)} km from you</strong>` : ''}
          </div>
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:11px;margin-top:4px;color:var(--ink-2);">
            <span>From ${fmtRupee(minFee)}</span>
            <span>ICU ${h.beds.icu} · ER ${h.beds.er}</span>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.map-list-item').forEach(item => {
      item.addEventListener('click', () => {
        fullMapInstance.selectHospital(item.dataset.hid, true);
      });
    });
  }

  /* ============================================================
     View 4: Government Schemes Hub + Eligibility Checker
     ============================================================ */
  function renderSchemesView() {
    const q = document.getElementById('schemeSearchInput').value.trim().toLowerCase();
    const lvl = document.getElementById('schemeLevelFilter').value;

    const list = GOVT_SCHEMES.filter(s => {
      if (lvl && !s.level.toLowerCase().includes(lvl.toLowerCase())) return false;
      if (!q) return true;
      return `${s.code} ${s.title} ${s.summary} ${s.eligibility.join(' ')} ${s.documents.join(' ')} ${s.tags.join(' ')}`.toLowerCase().includes(q);
    });

    document.getElementById('schemeGrid').innerHTML = list.map(s => {
      const empCount = state.hospitals.filter(h => h.schemes.includes(s.code)).length;
      return `
        <article class="scheme-card">
          <div class="scheme-card__top">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="scheme-code">${esc(s.code)}</span>
                <span class="scheme-level">${esc(s.level)}</span>
              </div>
              <h2 class="scheme-title">${esc(s.title)}</h2>
            </div>
            <span class="scheme-cover">${esc(s.coverage)}</span>
          </div>
          <p style="margin:0;font-size:13px;color:var(--ink-2);">${esc(s.summary)}</p>
          <div>
            <div class="scheme-section-label">Who Is Eligible</div>
            <ul class="scheme-list">${s.eligibility.map(e => `<li>${esc(e)}</li>`).join('')}</ul>
          </div>
          <div>
            <div class="scheme-section-label">Documents Required</div>
            <ul class="scheme-list">${s.documents.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
          </div>
          <div>
            <div class="scheme-section-label">How to Avail</div>
            <ol class="scheme-list">${s.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>
          </div>
          <div class="scheme-card__foot">
            <span style="font-size:12px;color:var(--ink-muted);">Helpline: <strong class="mono">${esc(s.helpline)}</strong></span>
            <div style="display:flex;gap:6px;">
              ${empCount > 0 ? `<button type="button" class="btn btn-primary btn-xs" data-filter-scheme="${esc(s.code)}">View ${empCount} Hospitals</button>` : ''}
              <a href="${esc(s.portal)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">Official Site ↗</a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    document.querySelectorAll('[data-filter-scheme]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.quota = btn.dataset.filterScheme;
        document.getElementById('quotaSelect').value = state.quota;
        switchView('search');
        renderSearchView();
      });
    });
  }

  function runEligibilityCheck() {
    const card = document.getElementById('eligCard').value;
    const age = document.getElementById('eligAge').value;
    const need = document.getElementById('eligNeed').value;

    const matched = ['BMC-HBT', 'ABHA'];
    if (card === 'bpl' || card === 'white') matched.push('MJPJAY');
    if (card === 'bpl' || age === 'senior70') matched.push('AB-PMJAY');
    if (card === 'salaried') matched.push('ESIC');
    if (card === 'govt') matched.push('CGHS');
    if (age === 'child') matched.push('RBSK');
    if (age === 'maternity') matched.push('JSSK');
    if (need === 'surgery' && card === 'bpl') matched.push('CMRF-MH');
    if (need === 'dialysis') matched.push('PMNDP');
    if (need === 'medicines') matched.push('PMBJP');

    const uniq = [...new Set(matched)];
    const box = document.getElementById('eligResult');
    box.style.display = 'block';
    box.innerHTML = `
      <strong>Likely Eligible Schemes (${uniq.length}):</strong>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
        ${uniq.map(code => {
          const s = GOVT_SCHEMES.find(x => x.code === code);
          return `<button type="button" class="btn btn-secondary btn-xs" data-elig-jump="${code}"><strong>${code}</strong> · ${esc(s ? s.coverage : '')}</button>`;
        }).join('')}
      </div>
    `;
    box.querySelectorAll('[data-elig-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('schemeSearchInput').value = btn.dataset.eligJump;
        renderSchemesView();
      });
    });
  }

  /* ============================================================
     View 5: PNR / Token Tracker
     ============================================================ */
  function renderTicketCard(tk, allowCancel = true) {
    const isCancelled = tk.status === 'CANCELLED';
    const statusColor = tk.status === 'CONFIRMED' ? 'var(--avl)' : tk.status === 'WAITLIST' ? 'var(--wl)' : 'var(--full)';
    return `
      <article class="ticket-card" style="${isCancelled ? 'opacity:0.65;' : ''}">
        <div class="ticket-head">
          <div>
            <span style="font-size:10.5px;letter-spacing:0.06em;opacity:0.75;text-transform:uppercase;">Arogya Token / PNR</span>
            <div class="ticket-pnr">${esc(tk.pnr)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="background:#fff;color:${statusColor};font-family:var(--font-mono);font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:4px;">${esc(tk.status)}</span>
            ${tk.quota ? `<span style="background:rgba(255,255,255,0.16);font-family:var(--font-mono);font-size:11px;padding:3px 8px;border-radius:4px;">${esc(tk.quota)}</span>` : ''}
          </div>
        </div>
        <div class="ticket-body">
          <div>
            <div class="ticket-field-label">Hospital &amp; Station</div>
            <div class="ticket-field-val">${esc(tk.hospName)}</div>
            <div style="font-size:12px;color:var(--ink-muted);">${esc(tk.stationText)}</div>
          </div>
          <div>
            <div class="ticket-field-label">Doctor &amp; Procedure</div>
            <div class="ticket-field-val">${esc(tk.procName)}</div>
            <div style="font-size:12px;color:var(--ink-muted);">${esc(tk.doctor)} · ${esc(tk.room)}</div>
          </div>
          <div>
            <div class="ticket-field-label">Patient &amp; Date</div>
            <div class="ticket-field-val">${esc(tk.patientName)} (${tk.patientAge}/${tk.patientGender})</div>
            <div style="font-size:12px;color:var(--ink-muted);">${esc(tk.dateLabel)} · <strong class="mono">${esc(tk.timeSlot)}</strong></div>
          </div>
          <div>
            <div class="ticket-field-label">Fare &amp; Live Queue</div>
            <div class="ticket-field-val mono">${esc(tk.paidLabel)}</div>
            <div style="font-size:12px;color:var(--ink-muted);">${isCancelled ? 'Slot released' : `Queue #${tk.queuePos} · Est. ${tk.estWaitMins}m wait`}</div>
          </div>
          <div class="qr-stub" title="Scan at hospital OPD desk">${miniQR(tk.pnr)}</div>
        </div>
        <div class="ticket-foot no-print">
          <span>Carry valid ID / ABHA card. Report 15 min before slot time.</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-secondary btn-xs" onclick="window.print()">Print Slip</button>
            ${allowCancel && !isCancelled ? `<button type="button" class="btn btn-danger btn-xs" data-cancel-pnr="${esc(tk.pnr)}">Cancel Token</button>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function renderTokensView() {
    const wrap = document.getElementById('myTokensList');
    if (state.tokens.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><h3>No bookings yet</h3><p>Search any hospital or doctor and click a green or amber slot box to book your first token.</p></div>`;
      return;
    }
    wrap.innerHTML = state.tokens.map(tk => renderTicketCard(tk, true)).join('');
    wrap.querySelectorAll('[data-cancel-pnr]').forEach(btn => {
      btn.addEventListener('click', () => cancelToken(btn.dataset.cancelPnr));
    });
  }

  async function cancelToken(pnr) {
    const tk = state.tokens.find(x => x.pnr === pnr);
    if (!tk || tk.status === 'CANCELLED') return;
    if (state.apiOnline) {
      try {
        await apiFetch(`/api/appointments/${encodeURIComponent(pnr)}/cancel`, { method: 'PATCH' });
      } catch (err) {
        showToast(err.message, 'error');
        return;
      }
    }
    tk.status = 'CANCELLED';
    saveJSON(STORAGE.tokens, state.tokens);

    // Restore slot availability count
    const hosp = state.hospitals.find(h => h.id === tk.hospId);
    const off = hosp && hosp.offerings.find(o => o.procId === tk.procId);
    const day = off && off.days.find(d => d.dateKey === tk.dateKey);
    if (day && (day.status === 'AVL' || day.status === 'LOW')) {
      day.count += 1;
      if (day.count > 3) day.status = 'AVL';
    }
    updateHeroStats();
    renderTokensView();
    renderSearchView();
    showToast(`Token ${pnr} cancelled and slot released.`, 'warn');
  }

  /* ============================================================
     Booking Modal
     ============================================================ */
  function openBookModal(hospId, offeringId, dayIdx) {
    const hosp = state.hospitals.find(h => h.id === hospId);
    if (!hosp) return;
    const off = hosp.offerings.find(o => o.id === offeringId) || hosp.offerings[0];
    const day = off.days[dayIdx] || off.days[0];
    const proc = getProc(off.procId);
    const st = getStation(hosp.stationId);

    const family = state.user && state.user.family ? state.user.family : [];
    const defaultName = state.user ? state.user.name : '';
    const isWL = day.status === 'WL';
    const times = day.slots && day.slots.length ? day.slots : ['10:00 AM'];
    let selectedTime = times[0];

    document.getElementById('bookModalTitle').textContent = isWL ? 'Join Waitlist Queue' : 'Confirm Hospital Slot';
    document.getElementById('bookModalBody').innerHTML = `
      <div class="profile-section" style="background:var(--brand-soft);border-color:#b6d4e0;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <span class="hosp-code" style="font-size:10px;padding:2px 6px;">${hosp.code}</span>
            <strong style="font-family:var(--font-display);font-size:15px;margin-left:5px;">${esc(hosp.name)}</strong>
            <div style="font-size:12.5px;color:var(--ink-2);margin-top:4px;">
              <strong>${esc(proc ? proc.name : off.procId)}</strong> · ${esc(off.doctor)} (${esc(off.qual)})<br/>
              ${st ? `${esc(st.name)} (${st.id}) · ${hosp.stationDistKm} km` : esc(hosp.locality)} · ${esc(off.room)}
            </div>
          </div>
          <div style="text-align:right;">
            <div class="mono" style="font-size:17px;font-weight:700;">${off.cashless ? '₹0*' : fmtRupee(off.fee)}</div>
            <div style="font-size:11px;color:var(--ink-muted);">${esc(day.full)}</div>
          </div>
        </div>
      </div>

      <form id="bookForm">
        ${family.length > 0 ? `
          <div class="field" style="margin-bottom:10px;">
            <label for="bookFamilyPick">Quick Pick from Family Master List</label>
            <select id="bookFamilyPick" class="select">
              <option value="">— Enter manually or pick member —</option>
              ${family.map((f, i) => `<option value="${i}">${esc(f.name)} (${f.age}/${f.gender} · ${esc(f.relation)})</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div class="form-grid">
          <div class="field form-span-2">
            <label for="bookName">Patient Full Name</label>
            <input id="bookName" class="input" required value="${esc(defaultName)}" placeholder="Enter patient name" />
          </div>
          <div class="field">
            <label for="bookAge">Age</label>
            <input id="bookAge" type="number" min="0" max="120" class="input" required value="31" />
          </div>
          <div class="field">
            <label for="bookGender">Gender</label>
            <select id="bookGender" class="select">
              <option value="F">Female</option>
              <option value="M">Male</option>
              <option value="O">Other</option>
            </select>
          </div>
          <div class="field form-span-2">
            <label for="bookScheme">Payment / Govt Scheme Quota</label>
            <select id="bookScheme" class="select">
              <option value="GENERAL">Standard Fee (${fmtRupee(off.fee)})</option>
              ${hosp.schemes.filter(s => s !== 'ABHA').map(s => `<option value="${s}" ${off.cashless && s === off.quota ? 'selected' : ''}>${s} — Cashless / Subsidized</option>`).join('')}
            </select>
          </div>
        </div>

        <div style="margin-top:12px;">
          <div class="filter-label" style="margin-bottom:4px;">${isWL ? 'Waitlist Entry' : 'Choose Time Slot'}</div>
          <div class="slot-time-grid" id="timeSlotPicker">
            ${times.map((tm, i) => `<button type="button" class="time-pill ${i === 0 ? 'active' : ''}" data-time="${esc(tm)}">${esc(tm)}</button>`).join('')}
          </div>
        </div>

        <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--ink-muted);">Instant Token ID generated (Pay at counter)</span>
          <button type="submit" class="btn btn-primary">${isWL ? 'Confirm Waitlist Token' : 'Confirm & Generate Token'}</button>
        </div>
      </form>
    `;

    const fp = document.getElementById('bookFamilyPick');
    if (fp) {
      fp.addEventListener('change', () => {
        if (fp.value === '') return;
        const m = family[Number(fp.value)];
        document.getElementById('bookName').value = m.name;
        document.getElementById('bookAge').value = m.age;
        document.getElementById('bookGender').value = m.gender;
      });
    }

    document.querySelectorAll('#timeSlotPicker .time-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#timeSlotPicker .time-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTime = btn.dataset.time;
      });
    });

    document.getElementById('bookForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const quota = document.getElementById('bookScheme').value;
      const isCashless = quota !== 'GENERAL' && off.cashless;
      const pnrNum = 10000 + Math.floor(Math.random() * 89999);
      const pnr = `MUM-${hosp.code}-${pnrNum}`;

      if (!isWL) {
        day.count = Math.max(0, day.count - 1);
        day.status = day.count === 0 ? 'FULL' : day.count <= 3 ? 'LOW' : 'AVL';
      } else {
        day.count += 1;
      }

      const token = {
        pnr,
        hospId: hosp.id,
        hospCode: hosp.code,
        hospName: hosp.name,
        stationText: st ? `${st.name} (${st.id}) · ${hosp.stationDistKm} km` : hosp.locality,
        procId: off.procId,
        procName: proc ? proc.name : off.procId,
        doctor: off.doctor,
        room: off.room,
        patientName: document.getElementById('bookName').value.trim(),
        patientAge: Number(document.getElementById('bookAge').value),
        patientGender: document.getElementById('bookGender').value,
        dateKey: day.dateKey,
        dateLabel: day.full,
        timeSlot: selectedTime,
        fee: isCashless ? 0 : off.fee,
        paidLabel: isCashless ? `₹0 (${quota} Cashless)` : `${fmtRupee(off.fee)} (At Counter)`,
        quota,
        status: isWL ? 'WAITLIST' : 'CONFIRMED',
        queuePos: isWL ? day.count : Math.max(1, Math.floor(Math.random() * 9) + 2),
        estWaitMins: off.avgWaitMins,
        createdAt: new Date().toISOString()
      };

      if (state.apiOnline) {
        try {
          const res = await apiFetch('/api/appointments', {
            method: 'POST',
            body: JSON.stringify(token)
          });
          Object.assign(token, res.appointment || {});
        } catch (err) {
          showToast(err.message, 'error');
          return;
        }
      }

      state.tokens.unshift(token);
      saveJSON(STORAGE.tokens, state.tokens);
      updateHeroStats();
      closeModal('bookModal');
      showToast(`Booked! Token ${pnr} created.`);
      switchView('tokens');
      renderTokensView();
      renderSearchView();
    });

    openModal('bookModal');
  }

  /* ============================================================
     Hospital Details Modal
     ============================================================ */
  function openDetailsModal(hospId) {
    const h = state.hospitals.find(x => x.id === hospId);
    if (!h) return;
    const st = getStation(h.stationId);

    document.getElementById('detailsModalTitle').innerHTML = `<span class="hosp-code" style="font-size:11px;margin-right:6px;">${h.code}</span>${esc(h.name)}`;
    document.getElementById('detailsModalBody').innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="type-badge type-${h.type}">${h.type}</span>
        <span class="bed-pill">${esc(h.accreditation)}</span>
        <span class="bed-pill">★ ${h.rating} / 5</span>
        ${h.emergency24x7 ? '<span class="scheme-tag">24×7 Emergency</span>' : ''}
        ${h.bloodBank ? '<span class="bed-pill">Blood Bank</span>' : ''}
        ${h.ambulance ? '<span class="bed-pill">Ambulance</span>' : ''}
        ${h.wheelchair ? '<span class="bed-pill">Wheelchair Access</span>' : ''}
      </div>

      <div class="profile-section" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
        <div><strong>Address</strong><br/><span style="font-size:12.5px;color:var(--ink-2);">${esc(h.address)}</span></div>
        <div><strong>Nearest Rail Station</strong><br/><span style="font-size:12.5px;color:var(--ink-2);">${st ? `<span class="line-badge line-${st.line}">${st.line}</span> ${esc(st.name)} (${st.id}) · ${h.stationDistKm} km / ${h.walkMins}m walk` : esc(h.locality)}</span></div>
        <div><strong>OPD Timings &amp; Phone</strong><br/><span style="font-size:12.5px;color:var(--ink-2);">${esc(h.opdHours)}<br/><strong class="mono">${esc(h.phone)}</strong></span></div>
        <div><strong>Live Bed Availability</strong><br/><span class="mono" style="font-size:12.5px;">General: <strong>${h.beds.general}</strong> · ICU: <strong>${h.beds.icu}</strong> · ER: <strong>${h.beds.er}</strong></span></div>
      </div>

      <div style="margin-bottom:12px;">
        <strong style="font-size:12.5px;display:block;margin-bottom:5px;">Accepted Government Schemes</strong>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${h.schemes.map(s => `<span class="scheme-tag">${esc(s)}</span>`).join('')}
        </div>
      </div>

      <strong style="font-size:12.5px;display:block;margin-bottom:6px;">Available Doctors &amp; Procedure Tariffs</strong>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr><th>Procedure</th><th>Doctor</th><th>Fee</th><th>Today</th><th>Book</th></tr></thead>
          <tbody>
            ${h.offerings.map(o => {
              const p = getProc(o.procId);
              const d = o.days[0];
              const ok = d.status !== 'FULL' && d.status !== 'CLOSED';
              return `
                <tr>
                  <td><strong>${esc(p ? p.name : o.procId)}</strong></td>
                  <td>${esc(o.doctor)}<br/><small style="color:var(--ink-muted);">${esc(o.qual)}</small></td>
                  <td class="mono"><strong>${fmtRupee(o.fee)}</strong>${o.cashless ? ' <span class="scheme-tag">₹0*</span>' : ''}</td>
                  <td class="mono">${d.status} ${d.count || ''}</td>
                  <td>${ok ? `<button type="button" class="btn btn-primary btn-xs" data-dbook="${h.id}|${o.id}">Book</button>` : 'Full'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.querySelectorAll('[data-dbook]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [hid, oid] = btn.dataset.dbook.split('|');
        closeModal('detailsModal');
        openBookModal(hid, oid, 0);
      });
    });
    openModal('detailsModal');
  }

  /* ============================================================
     Emergency 108 Modal
     ============================================================ */
  function openEmergencyModal() {
    const sorted = [...state.hospitals].sort((a, b) => (b.beds.icu + b.beds.er) - (a.beds.icu + a.beds.er));
    document.getElementById('emergencyModalBody').innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px;">
        <a href="tel:108" class="btn btn-emergency" style="flex-direction:column;padding:12px;">
          <span class="mono" style="font-size:20px;">108</span><span style="font-size:11px;font-weight:500;">Ambulance</span>
        </a>
        <a href="tel:104" class="btn btn-primary" style="flex-direction:column;padding:12px;">
          <span class="mono" style="font-size:20px;">104</span><span style="font-size:11px;font-weight:500;">Health Helpline</span>
        </a>
        <a href="tel:1916" class="btn btn-secondary" style="flex-direction:column;padding:12px;">
          <span class="mono" style="font-size:20px;">1916</span><span style="font-size:11px;font-weight:500;">BMC Control</span>
        </a>
        <a href="tel:14555" class="btn btn-secondary" style="flex-direction:column;padding:12px;">
          <span class="mono" style="font-size:20px;">14555</span><span style="font-size:11px;font-weight:500;">AB-PMJAY</span>
        </a>
      </div>
      <strong style="font-size:13px;display:block;margin-bottom:8px;">24×7 Emergency &amp; Live ICU / ER Beds Across Mumbai (Demo Feed)</strong>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr><th>Hospital</th><th>Station</th><th>ICU</th><th>ER Beds</th><th>Blood Bank</th><th>Phone</th></tr></thead>
          <tbody>
            ${sorted.map(h => {
              const st = getStation(h.stationId);
              return `
                <tr>
                  <td><strong>${esc(h.code)}</strong> · ${esc(h.name)}</td>
                  <td>${st ? esc(st.name) : esc(h.locality)}</td>
                  <td class="mono" style="color:var(--avl);font-weight:700;">${h.beds.icu}</td>
                  <td class="mono" style="font-weight:700;">${h.beds.er}</td>
                  <td>${h.bloodBank ? '✓ Yes' : '—'}</td>
                  <td><a class="mono" style="white-space:nowrap;" href="tel:${esc(h.phone)}">${esc(h.phone)}</a></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
    openModal('emergencyModal');
  }

  /* ============================================================
     Authentication & Profile / Family Master List (LocalStorage)
     ============================================================ */
  function renderAuthHeader() {
    const area = document.getElementById('authArea');
    if (!state.user) {
      area.innerHTML = `<button type="button" class="btn btn-secondary btn-sm" id="openAuthBtn">${esc(t('btnLogin'))}</button>`;
      document.getElementById('openAuthBtn').addEventListener('click', () => openAuthModal('login'));
      return;
    }
    const initials = state.user.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    area.innerHTML = `
      <button type="button" class="user-btn" id="openProfileBtn">
        <span class="user-avatar">${esc(initials)}</span>
        <span>${esc(state.user.name.split(' ')[0])}</span>
      </button>
    `;
    document.getElementById('openProfileBtn').addEventListener('click', () => openAuthModal('profile'));
  }

  function openAuthModal(mode = 'login') {
    const body = document.getElementById('authModalBody');
    const title = document.getElementById('authModalTitle');

    if (state.user && mode === 'profile') {
      title.textContent = 'My ArogyaMumbai Account';
      const u = state.user;
      const myTokens = state.tokens;
      const activeCount = myTokens.filter(tk => tk.status !== 'CANCELLED').length;

      body.innerHTML = `
        <div class="profile-section">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:16px;font-family:var(--font-display);">${esc(u.name)}</strong>
              <div style="font-size:12.5px;color:var(--ink-muted);">${esc(u.email)} · ${esc(u.phone || '—')}</div>
            </div>
            <button type="button" class="btn btn-danger btn-xs" id="logoutBtn">Sign Out</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;font-size:12px;">
            <span class="bed-pill">ABHA: <strong class="mono">${esc(u.abhaId || 'Not linked')}</strong></span>
            <span class="bed-pill">Card: <strong>${esc(u.rationCard || 'General')}</strong></span>
          </div>
        </div>

        <div class="profile-section">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:13px;">My Appointments (${activeCount} Active)</strong>
            <button type="button" class="btn btn-secondary btn-xs" id="profileViewTokensBtn">Open Full Tokens Page</button>
          </div>
          <div id="profileAppointmentsList" style="max-height:200px;overflow-y:auto;">
            ${myTokens.length ? myTokens.map(tk => `
              <div class="family-row" style="align-items:flex-start;gap:8px;">
                <div style="min-width:0;flex:1;">
                  <div style="font-size:12.5px;font-weight:700;">
                    <span class="mono">${esc(tk.pnr)}</span> · ${esc(tk.hospCode)}
                    <span style="font-family:var(--font-mono);font-size:10.5px;padding:1px 5px;border-radius:3px;margin-left:4px;background:${tk.status === 'CONFIRMED' ? 'var(--avl-soft)' : tk.status === 'WAITLIST' ? 'var(--wl-soft)' : 'var(--bg-subtle)'};color:${tk.status === 'CONFIRMED' ? 'var(--avl)' : tk.status === 'WAITLIST' ? 'var(--wl)' : 'var(--ink-muted)'};">${esc(tk.status)}</span>
                  </div>
                  <div style="font-size:12px;color:var(--ink-2);">${esc(tk.procName)} · ${esc(tk.doctor)}</div>
                  <div style="font-size:11.5px;color:var(--ink-muted);">${esc(tk.patientName)} · ${esc(tk.dateLabel)} at ${esc(tk.timeSlot)} · ${esc(tk.paidLabel)}</div>
                </div>
                ${tk.status !== 'CANCELLED' ? `<button type="button" class="btn btn-danger btn-xs" data-prof-cancel="${esc(tk.pnr)}">Cancel</button>` : ''}
              </div>
            `).join('') : '<p style="font-size:12.5px;color:var(--ink-muted);margin:4px 0;">No appointments booked yet.</p>'}
          </div>
        </div>

        <div class="profile-section">
          <strong style="font-size:13px;display:block;margin-bottom:6px;">Family Master List</strong>
          <div id="familyList">
            ${(u.family || []).map(f => `
              <div class="family-row">
                <span><strong>${esc(f.name)}</strong> · ${f.age}/${f.gender} (${esc(f.relation)})</span>
                <button type="button" class="btn btn-ghost btn-xs" data-rm-fam="${esc(f.id)}">Remove</button>
              </div>
            `).join('') || '<p style="font-size:12.5px;color:var(--ink-muted);margin:4px 0;">No members added yet.</p>'}
          </div>
          <form id="addFamilyForm" style="display:grid;grid-template-columns:1.4fr 0.6fr 0.6fr 1fr auto;gap:6px;margin-top:10px;">
            <input id="famName" class="input" style="height:34px;font-size:12.5px;" placeholder="Name" required />
            <input id="famAge" type="number" min="0" max="120" class="input" style="height:34px;font-size:12.5px;" placeholder="Age" required />
            <select id="famGen" class="select" style="height:34px;font-size:12.5px;"><option>M</option><option>F</option><option>O</option></select>
            <input id="famRel" class="input" style="height:34px;font-size:12.5px;" placeholder="Relation" required />
            <button type="submit" class="btn btn-primary btn-xs" style="height:34px;">Add</button>
          </form>
        </div>

        <div class="profile-section">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:12.5px;">Browser Storage (<code>localStorage</code>)</strong>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-secondary btn-xs" id="toggleJsonBtn">Inspect Data</button>
              <button type="button" class="btn btn-secondary btn-xs" id="exportDataBtn">Download JSON</button>
            </div>
          </div>
          <p style="font-size:11.5px;color:var(--ink-muted);margin:6px 0 0;">All accounts, family members, saved hospitals, and appointments are stored locally in your browser under keys <code>arogyarail_users_v1</code> &amp; <code>arogyarail_tokens_v1</code> (no external server database).</p>
          <pre id="storageInspector" style="display:none;margin:8px 0 0;padding:8px;background:var(--surface);border:1px solid var(--border);border-radius:4px;font-size:11px;max-height:160px;overflow:auto;white-space:pre-wrap;word-break:break-word;"></pre>
        </div>
      `;

      document.getElementById('profileViewTokensBtn').addEventListener('click', () => {
        closeModal('authModal');
        switchView('tokens');
      });

      body.querySelectorAll('[data-prof-cancel]').forEach(btn => {
        btn.addEventListener('click', () => {
          cancelToken(btn.dataset.profCancel);
          openAuthModal('profile');
        });
      });

      document.getElementById('toggleJsonBtn').addEventListener('click', () => {
        const pre = document.getElementById('storageInspector');
        if (pre.style.display === 'none') {
          pre.textContent = JSON.stringify({
            sessionUser: state.user,
            appointments: state.tokens,
            savedHospitalIds: state.savedIds
          }, null, 2);
          pre.style.display = 'block';
        } else {
          pre.style.display = 'none';
        }
      });

      document.getElementById('exportDataBtn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify({
          user: state.user,
          appointments: state.tokens,
          savedHospitalIds: state.savedIds
        }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'arogyamumbai-my-data.json';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast('Downloaded arogyamumbai-my-data.json');
      });

      document.getElementById('logoutBtn').addEventListener('click', async () => {
        if (state.apiOnline && state.authToken) {
          await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        }
        state.user = null;
        state.authToken = '';
        localStorage.removeItem(STORAGE.session);
        localStorage.removeItem(STORAGE.authToken);
        if (state.apiOnline) {
          state.tokens = [];
          updateHeroStats();
        }
        renderAuthHeader();
        closeModal('authModal');
        showToast('Signed out');
      });

      document.getElementById('addFamilyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const mem = {
          id: 'f_' + Date.now(),
          name: document.getElementById('famName').value.trim(),
          age: Number(document.getElementById('famAge').value),
          gender: document.getElementById('famGen').value,
          relation: document.getElementById('famRel').value.trim()
        };
        if (state.apiOnline && state.authToken) {
          try {
            const res = await apiFetch('/api/family', { method: 'POST', body: JSON.stringify(mem) });
            state.user = res.user;
            saveJSON(STORAGE.session, res.user);
            openAuthModal('profile');
            showToast(`Added ${mem.name} to family list`);
            return;
          } catch (err) {
            showToast(err.message, 'error');
            return;
          }
        }
        u.family = [...(u.family || []), mem];
        persistUserUpdate(u);
        openAuthModal('profile');
        showToast(`Added ${mem.name} to family list`);
      });

      body.querySelectorAll('[data-rm-fam]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const fid = btn.dataset.rmFam;
          if (state.apiOnline && state.authToken) {
            try {
              const res = await apiFetch(`/api/family/${encodeURIComponent(fid)}`, { method: 'DELETE' });
              state.user = res.user;
              saveJSON(STORAGE.session, res.user);
              openAuthModal('profile');
              return;
            } catch (err) {
              showToast(err.message, 'error');
              return;
            }
          }
          u.family = (u.family || []).filter(f => f.id !== fid);
          persistUserUpdate(u);
          openAuthModal('profile');
        });
      });

      openModal('authModal');
      return;
    }

    title.textContent = 'Sign In / Create Account';
    body.innerHTML = `
      <div class="tab-bar">
        <button type="button" class="${mode === 'login' ? 'active' : ''}" id="tabLoginBtn">Sign In</button>
        <button type="button" class="${mode === 'signup' ? 'active' : ''}" id="tabSignupBtn">Create Account</button>
      </div>
      ${mode === 'login' ? `
        <form id="loginForm" style="display:flex;flex-direction:column;gap:11px;">
          <div class="field">
            <label for="loginEmail">Email Address</label>
            <input id="loginEmail" type="email" class="input" required placeholder="ananya.patil@example.com" />
          </div>
          <div class="field">
            <label for="loginPass">Password</label>
            <input id="loginPass" type="password" class="input" required placeholder="Enter password" />
          </div>
          <button type="submit" class="btn btn-primary" style="height:40px;">Sign In</button>
          <button type="button" class="btn btn-secondary btn-sm" id="demoLoginBtn">Use Demo Account (Ananya Patil · 3 Family Members)</button>
          <p style="font-size:11.5px;color:var(--ink-muted);margin:0;">${state.apiOnline ? 'Connected to Express + SQLite backend (<code>arogyamumbai.db</code>).' : 'Local browser demo authentication.'}</p>
        </form>
      ` : `
        <form id="signupForm" class="form-grid">
          <div class="field form-span-2">
            <label for="suName">Full Name</label>
            <input id="suName" class="input" required placeholder="e.g. Rohan Deshmukh" />
          </div>
          <div class="field">
            <label for="suEmail">Email</label>
            <input id="suEmail" type="email" class="input" required placeholder="you@example.com" />
          </div>
          <div class="field">
            <label for="suPhone">Mobile</label>
            <input id="suPhone" class="input" placeholder="98XXXXXXXX" />
          </div>
          <div class="field">
            <label for="suPass">Password</label>
            <input id="suPass" type="password" class="input" required placeholder="Create password" />
          </div>
          <div class="field">
            <label for="suCard">Ration Card / Scheme</label>
            <select id="suCard" class="select">
              <option>General</option>
              <option>Yellow (NFSA / BPL)</option>
              <option>Orange (MH-MJPJAY)</option>
              <option>White (MH Domicile)</option>
              <option>ESIC Insured</option>
              <option>CGHS Card</option>
            </select>
          </div>
          <div class="field form-span-2">
            <label for="suAbha">ABHA Health ID (Optional)</label>
            <input id="suAbha" class="input mono" placeholder="91-XXXX-XXXX-XXXX" />
          </div>
          <div class="form-span-2">
            <button type="submit" class="btn btn-primary" style="width:100%;height:40px;">Create Free Account</button>
          </div>
        </form>
      `}
    `;

    document.getElementById('tabLoginBtn').addEventListener('click', () => openAuthModal('login'));
    document.getElementById('tabSignupBtn').addEventListener('click', () => openAuthModal('signup'));

    async function completeAuthSession(res) {
      state.authToken = res.token;
      state.user = res.user;
      if (res.user.savedIds) {
        state.savedIds = res.user.savedIds;
        saveJSON(STORAGE.saved, state.savedIds);
      }
      localStorage.setItem(STORAGE.authToken, res.token);
      saveJSON(STORAGE.session, res.user);
      const appts = await apiFetch('/api/appointments').catch(() => ({ appointments: [] }));
      state.tokens = appts.appointments || [];
      saveJSON(STORAGE.tokens, state.tokens);
      updateHeroStats();
      renderAuthHeader();
      renderSearchView();
      closeModal('authModal');
      showToast(`Welcome, ${res.user.name}!`);
    }

    if (mode === 'login') {
      document.getElementById('demoLoginBtn').addEventListener('click', async () => {
        if (state.apiOnline) {
          try {
            const res = await apiFetch('/api/auth/demo', { method: 'POST' });
            await completeAuthSession(res);
            return;
          } catch (err) {
            showToast(err.message, 'error');
            return;
          }
        }
        const users = loadJSON(STORAGE.users, []);
        const demo = users.find(u => u.id === 'u_demo') || users[0];
        state.user = demo;
        saveJSON(STORAGE.session, demo);
        renderAuthHeader();
        closeModal('authModal');
        showToast(`Welcome back, ${demo.name}!`);
      });
      document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const pass = document.getElementById('loginPass').value;
        if (state.apiOnline) {
          try {
            const res = await apiFetch('/api/auth/login', {
              method: 'POST',
              body: JSON.stringify({ email, password: pass })
            });
            await completeAuthSession(res);
            return;
          } catch (err) {
            showToast(err.message, 'error');
            return;
          }
        }
        const users = loadJSON(STORAGE.users, []);
        const found = users.find(u => u.email.toLowerCase() === email && u.password === pass);
        if (!found) {
          showToast('Invalid email or password. Try the Demo Account!', 'error');
          return;
        }
        state.user = found;
        saveJSON(STORAGE.session, found);
        renderAuthHeader();
        closeModal('authModal');
        showToast(`Signed in as ${found.name}`);
      });
    } else {
      document.getElementById('signupForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          name: document.getElementById('suName').value.trim(),
          email: document.getElementById('suEmail').value.trim().toLowerCase(),
          phone: document.getElementById('suPhone').value.trim(),
          password: document.getElementById('suPass').value,
          rationCard: document.getElementById('suCard').value,
          abhaId: document.getElementById('suAbha').value.trim()
        };
        if (state.apiOnline) {
          try {
            const res = await apiFetch('/api/auth/signup', {
              method: 'POST',
              body: JSON.stringify(payload)
            });
            await completeAuthSession(res);
            return;
          } catch (err) {
            showToast(err.message, 'error');
            return;
          }
        }
        const users = loadJSON(STORAGE.users, []);
        if (users.some(u => u.email.toLowerCase() === payload.email)) {
          showToast('An account with this email already exists.', 'warn');
          return;
        }
        const newUser = {
          id: 'u_' + Date.now(),
          ...payload,
          abhaId: payload.abhaId || `91-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`,
          family: [{ id: 'f_self', name: payload.name, age: 30, gender: 'O', relation: 'Self' }]
        };
        users.push(newUser);
        saveJSON(STORAGE.users, users);
        state.user = newUser;
        saveJSON(STORAGE.session, newUser);
        renderAuthHeader();
        closeModal('authModal');
        showToast(`Account created for ${newUser.name}!`);
      });
    }

    openModal('authModal');
  }

  function persistUserUpdate(updated) {
    state.user = updated;
    saveJSON(STORAGE.session, updated);
    const users = loadJSON(STORAGE.users, []);
    const idx = users.findIndex(u => u.id === updated.id);
    if (idx >= 0) users[idx] = updated;
    saveJSON(STORAGE.users, users);
  }

  /* ============================================================
     Geolocation ("Find Nearest")
     ============================================================ */
  function locateNearest(onDone) {
    if (!navigator.geolocation) {
      fallbackStationRef();
      return;
    }
    showToast('Checking your location for nearest hospitals...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.refPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Your Location'
        };
        // Check if user is outside Mumbai metro area (> 60 km from Dadar)
        const dFromMumbai = haversineKm(state.refPoint.lat, state.refPoint.lng, 19.0178, 72.8432);
        if (dFromMumbai > 60) {
          state.refPoint = { lat: 19.0178, lng: 72.8432, label: 'Dadar Hub (Default)' };
          showToast('Outside Mumbai GPS — centered on Dadar Jn (DR). Pick any station to re-center!', 'warn');
        } else {
          showToast('Sorted by distance from your location!');
        }
        state.sortBy = 'nearest';
        document.getElementById('sortSelect').value = 'nearest';
        onDone();
      },
      () => {
        fallbackStationRef();
        onDone();
      },
      { timeout: 6000 }
    );
  }

  function fallbackStationRef() {
    const st = getStation(state.stationId || 'DR');
    state.refPoint = { lat: st.lat, lng: st.lng, label: `${st.name} (${st.id})` };
    state.sortBy = 'nearest';
    document.getElementById('sortSelect').value = 'nearest';
    showToast(`Location unavailable — showing nearest to ${st.name} (${st.id}).`, 'warn');
  }

  /* ============================================================
     Navigation, Modals, Language, Reset
     ============================================================ */
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.view === viewName);
    });
    document.querySelectorAll('.view').forEach(v => {
      v.classList.toggle('active', v.id === `view-${viewName}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'prices') renderPriceGuide();
    if (viewName === 'map') renderFullMapView();
    if (viewName === 'schemes') renderSchemesView();
    if (viewName === 'tokens') renderTokensView();
  }

  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function updateSplitMapVisibility() {
    const layout = document.getElementById('searchLayout');
    const panel = document.getElementById('splitMapPanel');
    layout.classList.toggle('with-map', state.showSplitMap);
    panel.style.display = state.showSplitMap ? 'flex' : 'none';
    document.getElementById('toggleSplitMapBtn').classList.toggle('active', state.showSplitMap);
    document.getElementById('toggleListOnlyBtn').classList.toggle('active', !state.showSplitMap);
  }

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      const badge = el.querySelector('.nav-badge');
      el.textContent = t(k);
      if (badge) el.appendChild(document.createTextNode(' ')), el.appendChild(badge);
    });
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === state.lang);
    });
    renderAuthHeader();
    renderSearchView();
  }

  function resetAllFilters() {
    state.query = '';
    state.stationId = '';
    state.locality = '';
    state.line = '';
    state.quota = '';
    state.hospType = '';
    state.maxPrice = 300000;
    state.maxStationDist = 99;
    state.avlToday = false;
    state.cashlessOnly = false;
    state.savedOnly = false;
    state.bloodBankOnly = false;
    state.icuOnly = false;
    state.ambulanceOnly = false;
    state.sortBy = 'best';
    state.refPoint = null;

    document.getElementById('qInput').value = '';
    document.getElementById('stationSelect').value = '';
    document.getElementById('localitySelect').value = '';
    document.getElementById('quotaSelect').value = '';
    document.getElementById('typeSelect').value = '';
    document.getElementById('maxPriceRange').value = 300000;
    document.getElementById('maxPriceLabel').textContent = 'Any';
    document.getElementById('maxStationDist').value = '99';
    document.getElementById('sortSelect').value = 'best';
    ['fltAvlToday', 'fltCashless', 'fltSaved', 'fltBloodBank', 'fltIcu', 'fltAmbulance'].forEach(id => {
      document.getElementById(id).checked = false;
    });
    document.querySelectorAll('[data-line]').forEach(b => b.classList.toggle('active', b.dataset.line === ''));
    document.querySelectorAll('[data-quick-q]').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('[data-max-price]').forEach(b => b.classList.toggle('active', b.dataset.maxPrice === '300000'));
    renderSearchView();
  }

  /* ============================================================
     Event Wiring
     ============================================================ */
  function bindEvents() {
    // Nav
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('search'));

    // Language switcher
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        applyI18n();
      });
    });

    // Emergency modal
    document.getElementById('emergencyBtn').addEventListener('click', openEmergencyModal);

    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach(bg => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) bg.classList.remove('open');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    });

    // Search form
    document.getElementById('mainSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.query = document.getElementById('qInput').value;
      state.stationId = document.getElementById('stationSelect').value;
      state.quota = document.getElementById('quotaSelect').value;
      state.hospType = document.getElementById('typeSelect').value;
      renderSearchView();
    });

    document.getElementById('qInput').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderSearchView();
    });
    document.getElementById('stationSelect').addEventListener('change', (e) => {
      state.stationId = e.target.value;
      state.refPoint = null;
      renderSearchView();
    });
    document.getElementById('quotaSelect').addEventListener('change', (e) => {
      state.quota = e.target.value;
      renderSearchView();
    });
    document.getElementById('typeSelect').addEventListener('change', (e) => {
      state.hospType = e.target.value;
      renderSearchView();
    });

    // Rail Line chips
    document.querySelectorAll('[data-line]').forEach(chip => {
      chip.addEventListener('click', () => {
        state.line = chip.dataset.line;
        document.querySelectorAll('[data-line]').forEach(c => c.classList.toggle('active', c === chip));
        renderSearchView();
      });
    });

    // Popular query chips (click again to clear)
    document.querySelectorAll('[data-quick-q]').forEach(chip => {
      chip.addEventListener('click', () => {
        const nextQ = state.query.trim().toLowerCase() === chip.dataset.quickQ.toLowerCase() ? '' : chip.dataset.quickQ;
        state.query = nextQ;
        document.getElementById('qInput').value = nextQ;
        document.querySelectorAll('[data-quick-q]').forEach(c => c.classList.toggle('active', c === chip && nextQ !== ''));
        renderSearchView();
      });
    });

    // Geolocation buttons
    document.getElementById('useLocationBtn').addEventListener('click', () => locateNearest(renderSearchView));
    document.getElementById('fullMapLocateBtn').addEventListener('click', () => locateNearest(renderFullMapView));

    // Toolbar controls
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderSearchView();
    });
    document.getElementById('toggleSplitMapBtn').addEventListener('click', () => {
      state.showSplitMap = true;
      updateSplitMapVisibility();
    });
    document.getElementById('toggleListOnlyBtn').addEventListener('click', () => {
      state.showSplitMap = false;
      updateSplitMapVisibility();
    });

    // Filter sidebar
    const priceRange = document.getElementById('maxPriceRange');
    const priceLabel = document.getElementById('maxPriceLabel');
    function syncPriceChips(val) {
      document.querySelectorAll('[data-max-price]').forEach(c => {
        c.classList.toggle('active', Number(c.dataset.maxPrice) === val);
      });
    }
    priceRange.addEventListener('input', () => {
      state.maxPrice = Number(priceRange.value);
      priceLabel.textContent = state.maxPrice >= 300000 ? 'Any' : fmtRupee(state.maxPrice);
      syncPriceChips(state.maxPrice);
      renderSearchView();
    });
    document.querySelectorAll('[data-max-price]').forEach(chip => {
      chip.addEventListener('click', () => {
        const val = Number(chip.dataset.maxPrice);
        state.maxPrice = val;
        priceRange.value = val;
        priceLabel.textContent = val >= 300000 ? 'Any' : fmtRupee(val);
        syncPriceChips(val);
        renderSearchView();
      });
    });
    document.getElementById('fltAvlToday').addEventListener('change', (e) => { state.avlToday = e.target.checked; renderSearchView(); });
    document.getElementById('fltCashless').addEventListener('change', (e) => { state.cashlessOnly = e.target.checked; renderSearchView(); });
    document.getElementById('fltSaved').addEventListener('change', (e) => { state.savedOnly = e.target.checked; renderSearchView(); });
    document.getElementById('fltBloodBank').addEventListener('change', (e) => { state.bloodBankOnly = e.target.checked; renderSearchView(); });
    document.getElementById('fltIcu').addEventListener('change', (e) => { state.icuOnly = e.target.checked; renderSearchView(); });
    document.getElementById('fltAmbulance').addEventListener('change', (e) => { state.ambulanceOnly = e.target.checked; renderSearchView(); });
    document.getElementById('maxStationDist').addEventListener('change', (e) => { state.maxStationDist = Number(e.target.value); renderSearchView(); });
    document.getElementById('localitySelect').addEventListener('change', (e) => { state.locality = e.target.value; renderSearchView(); });
    document.getElementById('clearFiltersBtn').addEventListener('click', resetAllFilters);

    // Compare tray
    document.getElementById('openCompareModalBtn').addEventListener('click', openCompareModal);
    document.getElementById('clearCompareBtn').addEventListener('click', () => {
      state.compareIds = [];
      renderCompareTray();
      renderSearchView();
    });

    // Price Guide filters
    document.getElementById('priceSearchInput').addEventListener('input', renderPriceGuide);
    document.getElementById('priceCategoryFilter').addEventListener('change', renderPriceGuide);

    // Full Map controls
    document.querySelectorAll('[data-fullmap-line]').forEach(chip => {
      chip.addEventListener('click', () => {
        const line = chip.dataset.fullmapLine;
        if (state.fullMapLines.has(line)) {
          if (state.fullMapLines.size > 1) state.fullMapLines.delete(line);
        } else {
          state.fullMapLines.add(line);
        }
        chip.classList.toggle('active', state.fullMapLines.has(line));
        renderFullMapView();
      });
    });
    document.getElementById('fullMapFilter').addEventListener('input', renderFullMapView);

    // Schemes filters & eligibility checker
    document.getElementById('schemeSearchInput').addEventListener('input', renderSchemesView);
    document.getElementById('schemeLevelFilter').addEventListener('change', renderSchemesView);
    document.getElementById('checkEligBtn').addEventListener('click', runEligibilityCheck);
    document.getElementById('resetEligibilityBtn').addEventListener('click', () => {
      document.getElementById('eligResult').style.display = 'none';
      document.getElementById('schemeSearchInput').value = '';
      renderSchemesView();
    });

    // PNR lookup
    document.getElementById('fillDemoPnrBtn').addEventListener('click', () => {
      document.getElementById('pnrInput').value = state.tokens[0] ? state.tokens[0].pnr : 'MUM-KEM-48291';
      document.getElementById('pnrLookupForm').dispatchEvent(new Event('submit'));
    });
    document.getElementById('pnrLookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('pnrInput').value.trim().toUpperCase();
      const res = document.getElementById('pnrLookupResult');
      const found = state.tokens.find(tk => tk.pnr.toUpperCase() === q);
      if (!found) {
        res.innerHTML = `<div class="empty-state" style="padding:18px;margin-bottom:14px;">No token found matching <strong class="mono">${esc(q)}</strong>. Check the ID or click "Try Sample Token".</div>`;
        return;
      }
      res.innerHTML = renderTicketCard(found, true);
      res.querySelectorAll('[data-cancel-pnr]').forEach(btn => {
        btn.addEventListener('click', () => cancelToken(btn.dataset.cancelPnr));
      });
    });
  }

  /* ============================================================
     View 6: Backend & Admin Stats Dashboard
     ============================================================ */
  async function renderAdminDashboard() {
    const container = document.getElementById('adminDashboardContent');
    if (!container) return;

    if (!state.apiOnline) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Backend Server Not Running</h3>
          <p>Start the Express + SQLite server with <code class="mono">npm start</code> in the project folder to see live database users, active login sessions, and all appointments.</p>
        </div>
      `;
      return;
    }

    const adminKey = (document.getElementById('adminKeyInput')?.value || 'admin123').trim();
    container.innerHTML = '<div class="empty-state" style="padding:22px;">Loading live SQLite database stats...</div>';

    try {
      const data = await apiFetch(`/api/admin/stats?key=${encodeURIComponent(adminKey)}`, {
        headers: { 'x-admin-key': adminKey }
      });
      const s = data.summary;

      container.innerHTML = `
        <div class="price-stats">
          <div class="stat-card">
            <div class="stat-card__label">Registered Users</div>
            <div class="stat-card__val">${s.totalUsers}</div>
            <div class="stat-card__sub">Stored in SQLite <code>users</code> table</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Currently Logged In</div>
            <div class="stat-card__val" style="color:var(--avl);">${s.currentlyLoggedIn}</div>
            <div class="stat-card__sub">${s.totalSessions} total login sessions</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Total Appointments</div>
            <div class="stat-card__val">${s.totalAppointments}</div>
            <div class="stat-card__sub">${s.confirmedAppointments} confirmed · ${s.cancelledAppointments} cancelled</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label">Backend API</div>
            <div class="stat-card__val" style="font-size:15px;color:var(--brand);">ONLINE · SQLite</div>
            <div class="stat-card__sub"><a href="/api/health" target="_blank">/api/health ↗</a></div>
          </div>
        </div>

        <h2 style="font-family:var(--font-display);font-size:17px;margin:16px 0 8px;">Registered Users &amp; Login Status</h2>
        <div class="data-table-wrap" style="margin-bottom:18px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email &amp; Phone</th>
                <th>ABHA / Card</th>
                <th>Status</th>
                <th>Total Logins</th>
                <th>Last Active</th>
                <th>Bookings</th>
              </tr>
            </thead>
            <tbody>
              ${data.users.map(u => `
                <tr>
                  <td><strong>${esc(u.name)}</strong><br/><small class="mono" style="color:var(--ink-muted);">${esc(u.id)}</small></td>
                  <td>${esc(u.email)}<br/><small class="mono">${esc(u.phone || '—')}</small></td>
                  <td><small class="mono">${esc(u.abha_id || '—')}</small><br/><small>${esc(u.ration_card)}</small></td>
                  <td><span class="scheme-tag" style="${u.active_sessions > 0 ? '' : 'background:var(--bg-subtle);color:var(--ink-muted);border-color:var(--border);'}">${u.active_sessions > 0 ? 'ONLINE' : 'OFFLINE'}</span></td>
                  <td class="mono">${u.total_logins}</td>
                  <td><small>${u.last_seen ? new Date(u.last_seen).toLocaleString() : 'Never'}</small></td>
                  <td class="mono"><strong>${u.appointment_count}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <h2 style="font-family:var(--font-display);font-size:17px;margin:16px 0 8px;">All Appointments Across All Users</h2>
        <div class="data-table-wrap" style="margin-bottom:18px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Token ID</th>
                <th>Account</th>
                <th>Patient</th>
                <th>Hospital &amp; Doctor</th>
                <th>Date &amp; Time</th>
                <th>Fee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${data.appointments.map(a => `
                <tr>
                  <td class="mono"><strong>${esc(a.pnr)}</strong></td>
                  <td>${esc(a.account_name || 'Guest')}<br/><small style="color:var(--ink-muted);">${esc(a.account_email || '—')}</small></td>
                  <td>${esc(a.patient_name)} (${a.patient_age}/${a.patient_gender})</td>
                  <td><strong>${esc(a.hosp_code)}</strong> · ${esc(a.proc_name)}<br/><small>${esc(a.doctor)}</small></td>
                  <td>${esc(a.date_label)}<br/><small class="mono">${esc(a.time_slot)}</small></td>
                  <td class="mono">${esc(a.paid_label)}</td>
                  <td><span class="scheme-tag" style="${a.status === 'CANCELLED' ? 'background:var(--full-soft);color:var(--full);border-color:var(--full-border);' : ''}">${esc(a.status)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="7">No appointments yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><h3>Access Denied</h3><p>${esc(err.message)} (Demo passcode: <code class="mono">admin123</code>)</p></div>`;
    }
  }

  /* ============================================================
     Boot & Backend Sync
     ============================================================ */
  async function initBackend() {
    try {
      const health = await apiFetch('/api/health');
      if (health && health.ok) {
        state.apiOnline = true;
        if (state.authToken) {
          try {
            const me = await apiFetch('/api/auth/me');
            state.user = me.user;
            if (me.user.savedIds) state.savedIds = me.user.savedIds;
            const appts = await apiFetch('/api/appointments');
            state.tokens = appts.appointments || [];
            saveJSON(STORAGE.session, state.user);
            saveJSON(STORAGE.tokens, state.tokens);
          } catch {
            state.authToken = '';
            state.user = null;
            localStorage.removeItem(STORAGE.authToken);
            localStorage.removeItem(STORAGE.session);
          }
        } else {
          state.tokens = [];
        }
        renderAuthHeader();
        updateHeroStats();
        renderSearchView();
      }
    } catch {
      state.apiOnline = false;
    }
  }

  seedDefaults();
  populateStaticControls();
  initMaps();
  renderAuthHeader();
  bindEvents();
  const loadAdminBtn = document.getElementById('loadAdminBtn');
  if (loadAdminBtn) loadAdminBtn.addEventListener('click', renderAdminDashboard);
  renderSearchView();
  initBackend();
})();
