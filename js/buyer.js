/* ==========================================================================
   OverPlate — Buyer Views & Interactions
   ========================================================================== */
window.OverPlate = window.OverPlate || {};

(function () {
  const uiState = {
    searchQuery: '',
    filterArea: 'Semua Lokasi',
    filterMaxDistance: 5,
    filterMinPrice: '',
    filterMaxPrice: '',
    filterType: 'all', // all | free | paid
    filterCategory: 'Semua',
    showFilters: true,
    orderTab: 'aktif', // aktif | riwayat
    favTab: 'makanan', // makanan | toko
    accountSubpage: null // null | 'settings' | 'notifications'
  };

  function render(tab) {
    if (uiState.accountSubpage === 'notifications') {
      return renderNotifications();
    }
    if (uiState.accountSubpage === 'settings') {
      return renderLocationNotifSettings();
    }

    switch (tab) {
      case 'beranda': return renderHome();
      case 'eksplorasi': return renderExplore();
      case 'pesanan': return renderOrders();
      case 'favorit': return renderFavorites();
      case 'akun': return renderAccount();
      default: return renderHome();
    }
  }

  function clearSubpage() {
    uiState.accountSubpage = null;
  }

  function openNotifications() {
    uiState.accountSubpage = 'notifications';
    OverPlate.App.renderApp();
  }

  function openSettings() {
    uiState.accountSubpage = 'settings';
    OverPlate.App.renderApp();
  }

  function closeSubpage() {
    uiState.accountSubpage = null;
    OverPlate.App.renderApp();
  }

  function getAvailableListings() {
    const state = OverPlate.Store.getState();
    return state.listings.filter((l) => {
      const m = OverPlate.Store.getMerchant(l.merchantId);
      return l.active && l.stock > 0 && m && m.isOpen;
    });
  }

  function formatDistance(km) {
    if (km < 1) return Math.round(km * 1000) + 'm';
    return km.toFixed(1) + ' km';
  }

  function discountPercent(l) {
    if (l.type === 'free') return 100;
    if (!l.originalPrice || l.originalPrice <= l.price) return 0;
    return Math.round(((l.originalPrice - l.price) / l.originalPrice) * 100);
  }

  /* ---------- BERANDA ---------- */
  function renderHome() {
    const state = OverPlate.Store.getState();
    const profile = state.buyerProfile;
    const listings = getAvailableListings();
    const unreadCount = state.buyerNotifications.filter((n) => !n.read).length;

    const featured = listings.find((l) => l.featured) || listings[0];
    const nearby = [...listings].sort((a, b) => {
      const ma = OverPlate.Store.getMerchant(a.merchantId);
      const mb = OverPlate.Store.getMerchant(b.merchantId);
      return ma.distanceKm - mb.distanceKm;
    });

    const UI = OverPlate.App.UI;

    return `
      <div class="top-header">
        <div onclick="OverPlate.Buyer.openSettings()" style="cursor:pointer">
          <div class="text-xs text-muted fw-700">${profile.liveLocationEnabled ? 'LOKASI LIVE AKTIF' : 'LOKASI DEFAULT'}</div>
          <div class="row" style="gap:5px">
            <span style="color:var(--accent)">${UI.icon('pin', 16)}</span>
            <span class="fw-700" style="font-size:14.5px">${UI.esc(profile.locationLabel)} • ${UI.esc(profile.area)}</span>
          </div>
        </div>
        <div class="row">
          <button class="icon-btn" onclick="OverPlate.App.setTab('eksplorasi')" title="Cari makanan">
            ${UI.icon('search', 18)}
          </button>
          <button class="icon-btn" onclick="OverPlate.Buyer.openNotifications()" title="Notifikasi">
            ${UI.icon('bell', 18)}
            ${unreadCount > 0 ? '<span class="dot-badge"></span>' : ''}
          </button>
        </div>
      </div>

      <div class="mb-12">
        <h1 class="header-title" style="font-size:22px; line-height:1.25; margin-bottom:10px">
          Makan enak, kurangi makanan terbuang.
        </h1>
        <div class="search-box" onclick="OverPlate.App.setTab('eksplorasi')" style="cursor:pointer">
          <span class="text-muted">${UI.icon('search', 17)}</span>
          <span class="text-muted text-sm">Cari makanan surplus di sekitar ${UI.esc(profile.area)}...</span>
        </div>
      </div>

      ${featured ? renderFeaturedCard(featured) : ''}

      <div class="section-header">
        <h2 class="section-title">Dekat Lokasimu</h2>
        <button class="section-link" onclick="OverPlate.App.setTab('eksplorasi')">Lihat Semua</button>
      </div>

      ${nearby.length === 0 ? `
        <div class="card empty-state">
          Belum ada makanan surplus aktif saat ini. Coba cek lagi nanti atau klik <strong>Reset Data</strong>.
        </div>
      ` : `
        <div class="grid-responsive cols-2">
          ${nearby.slice(0, 3).map((l) => renderFoodRowCard(l)).join('')}
        </div>
      `}
    `;
  }

  function renderFeaturedCard(l) {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const m = OverPlate.Store.getMerchant(l.merchantId);
    const isFav = state.buyerProfile.favoriteFoodIds.includes(l.id);
    const disc = discountPercent(l);

    return `
      <div class="section-header" style="margin-top:12px">
        <h2 class="section-title">Pilihan Untukmu</h2>
        <span class="badge badge-warm">Surplus Populer</span>
      </div>
      <div class="featured-card">
        <div class="featured-card-media">
          ${UI.foodImage(l.image, l.title)}
          <div style="position:absolute; top:10px; left:10px; display:flex; gap:6px">
            ${l.type === 'free'
              ? '<span class="badge badge-free">GRATIS</span>'
              : (disc > 0 ? `<span class="badge badge-discount">Hemat ${disc}%</span>` : '')}
            <span class="badge badge-dark">${l.stock} porsi</span>
          </div>
          <button class="fav-float-btn ${isFav ? 'active' : ''}" onclick="OverPlate.Buyer.toggleFavFood('${l.id}')" title="Simpan Favorit">
            ${UI.icon(isFav ? 'heartFill' : 'heart', 17)}
          </button>
        </div>
        <div class="featured-card-body">
          <div class="row-between mb-8">
            <div>
              <div class="food-title" style="font-size:16px">${UI.esc(l.title)}</div>
              <div class="food-meta">${UI.esc(m.name)} • ${formatDistance(m.distanceKm)} • Ambil ${UI.esc(l.pickupWindow)}</div>
            </div>
          </div>
          <div class="row-between">
            <div class="price-row">
              <span class="price-now ${l.type === 'free' ? 'free' : ''}" style="font-size:17px">
                ${l.type === 'free' ? 'GRATIS' : OverPlate.Store.formatRupiah(l.price)}
              </span>
              ${l.originalPrice > l.price ? `<span class="price-strike">${OverPlate.Store.formatRupiah(l.originalPrice)}</span>` : ''}
            </div>
            <button class="btn btn-primary btn-sm" onclick="OverPlate.Buyer.openFoodDetail('${l.id}')">
              Pesan Sekarang
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderFoodRowCard(l) {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const m = OverPlate.Store.getMerchant(l.merchantId);
    const isFav = state.buyerProfile.favoriteFoodIds.includes(l.id);
    const disc = discountPercent(l);

    return `
      <div class="food-row-card">
        <div class="food-row-thumb food-img-wrap" onclick="OverPlate.Buyer.openFoodDetail('${l.id}')" style="cursor:pointer">
          ${UI.foodImage(l.image, l.title)}
        </div>
        <div class="food-row-info">
          <div class="row-between" style="align-items:flex-start">
            <div class="food-title" onclick="OverPlate.Buyer.openFoodDetail('${l.id}')" style="cursor:pointer">${UI.esc(l.title)}</div>
            <button onclick="OverPlate.Buyer.toggleFavFood('${l.id}')" style="color:${isFav ? 'var(--red)' : 'var(--text-light)'}; padding:2px" title="Favorit">
              ${UI.icon(isFav ? 'heartFill' : 'heart', 16)}
            </button>
          </div>
          <div class="food-meta">${UI.esc(m.name)} • ${formatDistance(m.distanceKm)} • ${l.stock} tersisa</div>
          <div class="row-between mt-8">
            <div class="price-row">
              <span class="price-now ${l.type === 'free' ? 'free' : ''}">
                ${l.type === 'free' ? 'GRATIS' : OverPlate.Store.formatRupiah(l.price)}
              </span>
              ${l.originalPrice > l.price && l.type !== 'free'
                ? `<span class="price-strike">${OverPlate.Store.formatRupiah(l.originalPrice)}</span>`
                : (disc === 100 ? '<span class="badge badge-free" style="font-size:10px">Rp 0</span>' : '')}
            </div>
            <button class="btn btn-primary btn-sm" onclick="OverPlate.Buyer.openFoodDetail('${l.id}')">Pesan</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- EKSPLORASI (SEARCH & FILTER POPUP) ---------- */
  function isDistanceFilterMode(areaVal) {
    return areaVal === 'Terdekat dari Lokasi Default' || areaVal === 'Terdekat dari Lokasi Live Saat Ini';
  }

  function countActiveFilters() {
    let count = 0;
    if (uiState.filterArea !== 'Semua Lokasi') count++;
    if (isDistanceFilterMode(uiState.filterArea) && uiState.filterMaxDistance !== 5) count++;
    if (uiState.filterMinPrice !== '') count++;
    if (uiState.filterMaxPrice !== '') count++;
    if (uiState.filterType !== 'all') count++;
    if (uiState.filterCategory !== 'Semua') count++;
    return count;
  }

  function renderExplore() {
    const UI = OverPlate.App.UI;
    const listings = getAvailableListings();

    const filtered = listings.filter((l) => {
      const m = OverPlate.Store.getMerchant(l.merchantId);
      const q = uiState.searchQuery.trim().toLowerCase();
      if (q && !(l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q) || m.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q))) {
        return false;
      }
      if (isDistanceFilterMode(uiState.filterArea)) {
        if (m.distanceKm > uiState.filterMaxDistance) return false;
      } else if (uiState.filterArea !== 'Semua Lokasi') {
        if (m.area !== uiState.filterArea) return false;
      }
      if (uiState.filterType === 'free' && l.type !== 'free') return false;
      if (uiState.filterType === 'paid' && l.type !== 'paid') return false;
      if (uiState.filterCategory !== 'Semua' && l.category !== uiState.filterCategory) return false;
      if (uiState.filterMinPrice !== '' && l.price < Number(uiState.filterMinPrice)) return false;
      if (uiState.filterMaxPrice !== '' && l.price > Number(uiState.filterMaxPrice)) return false;
      return true;
    });

    if (isDistanceFilterMode(uiState.filterArea)) {
      filtered.sort((a, b) => {
        const ma = OverPlate.Store.getMerchant(a.merchantId);
        const mb = OverPlate.Store.getMerchant(b.merchantId);
        return ma.distanceKm - mb.distanceKm;
      });
    }

    const activeCount = countActiveFilters();

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Eksplorasi</h1>
          <div class="header-subtitle">Temukan makanan surplus terbaik di sekitarmu</div>
        </div>
      </div>

      <div class="search-box mb-8">
        <span class="text-muted">${UI.icon('search', 17)}</span>
        <input
          type="text"
          id="buyer-search-input"
          placeholder="Cari klepon, ayam geprek, roti, toko..."
          value="${UI.esc(uiState.searchQuery)}"
          oninput="OverPlate.Buyer.setSearch(this.value)"
        />
        ${uiState.searchQuery ? `<button class="text-muted" onclick="OverPlate.Buyer.setSearch('')">&times;</button>` : ''}
      </div>

      <button class="btn btn-outline btn-block mb-12" onclick="OverPlate.Buyer.openFilterPopup()">
        <span>Tampilkan Filter</span>
        ${activeCount > 0 ? `<span class="badge badge-discount">${activeCount} aktif</span>` : ''}
      </button>

      <div class="section-header" style="margin-top:4px">
        <h2 class="section-title">${filtered.length} surplus ditemukan</h2>
        ${activeCount > 0 ? `<button class="section-link" onclick="OverPlate.Buyer.resetFilters()">Reset Filter</button>` : ''}
      </div>

      ${filtered.length === 0 ? `
        <div class="card empty-state">
          Tidak ada makanan yang cocok dengan filter saat ini.<br />
          <button class="btn btn-secondary btn-sm mt-12" onclick="OverPlate.Buyer.resetFilters()">Hapus Semua Filter</button>
        </div>
      ` : `
        <div class="grid-responsive cols-2">
          ${filtered.map((l) => renderFoodRowCard(l)).join('')}
        </div>
      `}
    `;
  }

  function openFilterPopup(initialDraft) {
    const cats = ['Semua', ...OverPlate.CATEGORIES];
    const areaOptions = [
      'Semua Lokasi',
      'Terdekat dari Lokasi Default',
      'Terdekat dari Lokasi Live Saat Ini',
      'Tembalang',
      'Banyumanik',
      'Pedalangan'
    ];
    const draft = initialDraft || {
      filterArea: uiState.filterArea,
      filterMaxDistance: uiState.filterMaxDistance,
      filterMinPrice: uiState.filterMinPrice,
      filterMaxPrice: uiState.filterMaxPrice,
      filterType: uiState.filterType,
      filterCategory: uiState.filterCategory
    };

    function drawFilterModal() {
      const showDist = isDistanceFilterMode(draft.filterArea);
      OverPlate.App.openModal(`
        <div class="modal-header">
          <span class="modal-title">Filter Pencarian</span>
          <button class="btn btn-outline btn-sm" onclick="OverPlate.App.closeModal()">Tutup Filter</button>
        </div>

        <div class="form-group">
          <label class="form-label">Lokasi Area</label>
          <select class="select" id="flt-area">
            ${areaOptions.map((a) => `<option value="${a}" ${draft.filterArea === a ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
        </div>

        ${showDist ? `
          <div class="form-group">
            <label class="form-label">Jarak Maksimal</label>
            <div class="chip-row">
              ${[1, 3, 5].map((km) => `
                <button type="button" class="chip ${draft.filterMaxDistance === km ? 'active' : ''}" data-dist="${km}">${km} km</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="grid-responsive cols-2" style="gap:10px">
          <div class="form-group">
            <label class="form-label">Harga Minimal (Rp)</label>
            <input type="number" class="input" id="flt-min" placeholder="0" value="${draft.filterMinPrice}" />
          </div>
          <div class="form-group">
            <label class="form-label">Harga Maksimal (Rp)</label>
            <input type="number" class="input" id="flt-max" placeholder="50000" value="${draft.filterMaxPrice}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Jenis Listing</label>
          <div class="chip-row">
            <button type="button" class="chip ${draft.filterType === 'all' ? 'active' : ''}" data-type="all">Semua</button>
            <button type="button" class="chip ${draft.filterType === 'free' ? 'active' : ''}" data-type="free">Gratis (Rp 0)</button>
            <button type="button" class="chip ${draft.filterType === 'paid' ? 'active' : ''}" data-type="paid">Berbayar</button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Kategori Makanan</label>
          <div class="chip-row">
            ${cats.map((c) => `
              <button type="button" class="chip ${draft.filterCategory === c ? 'active' : ''}" data-cat="${c}">${c}</button>
            `).join('')}
          </div>
        </div>

        <div class="row mt-16">
          <button type="button" class="btn btn-outline" style="flex:1" id="flt-reset-btn">Reset Filter</button>
          <button type="button" class="btn btn-primary" style="flex:1.4" id="flt-apply-btn">Terapkan Filter</button>
        </div>
      `);

      document.getElementById('flt-area').onchange = (e) => {
        const val = e.target.value;
        const prevArea = draft.filterArea;
        const p = OverPlate.Store.getState().buyerProfile;
        if (val === 'Terdekat dari Lokasi Live Saat Ini' && !p.liveLocationEnabled) {
          openLiveLocationModal(
            () => {
              draft.filterArea = val;
              openFilterPopup(draft);
            },
            () => {
              draft.filterArea = prevArea;
              openFilterPopup(draft);
            }
          );
          return;
        }
        draft.filterArea = val;
        drawFilterModal();
      };
      document.getElementById('flt-min').oninput = (e) => { draft.filterMinPrice = e.target.value; };
      document.getElementById('flt-max').oninput = (e) => { draft.filterMaxPrice = e.target.value; };

      document.querySelectorAll('#modal-root [data-dist]').forEach((btn) => {
        btn.onclick = () => { draft.filterMaxDistance = Number(btn.dataset.dist); drawFilterModal(); };
      });
      document.querySelectorAll('#modal-root [data-type]').forEach((btn) => {
        btn.onclick = () => { draft.filterType = btn.dataset.type; drawFilterModal(); };
      });
      document.querySelectorAll('#modal-root [data-cat]').forEach((btn) => {
        btn.onclick = () => { draft.filterCategory = btn.dataset.cat; drawFilterModal(); };
      });

      document.getElementById('flt-reset-btn').onclick = () => {
        draft.filterArea = 'Semua Lokasi';
        draft.filterMaxDistance = 5;
        draft.filterMinPrice = '';
        draft.filterMaxPrice = '';
        draft.filterType = 'all';
        draft.filterCategory = 'Semua';
        drawFilterModal();
      };

      document.getElementById('flt-apply-btn').onclick = () => {
        Object.assign(uiState, draft);
        OverPlate.App.closeModal();
        OverPlate.App.renderApp();
      };
    }

    drawFilterModal();
  }

  /* ---------- DETAIL MAKANAN & BUAT PESANAN (MODAL) ---------- */
  function openFoodDetail(listingId) {
    const l = OverPlate.Store.getListing(listingId);
    if (!l) return;
    const m = OverPlate.Store.getMerchant(l.merchantId);
    const state = OverPlate.Store.getState();
    const isFavMerchant = state.buyerProfile.favoriteMerchantIds.includes(m.id);
    const UI = OverPlate.App.UI;

    let qty = 1;
    let paymentMethod = 'QRIS';

    function drawModal() {
      const total = l.type === 'free' ? 0 : l.price * qty;
      OverPlate.App.openModal(`
        <div class="modal-header">
          <span class="modal-title">${l.type === 'free' ? 'Klaim Makanan Gratis' : 'Buat Pesanan'}</span>
          <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
        </div>

        <div class="food-img-wrap mb-12" style="height:175px; border-radius:14px">
          ${UI.foodImage(l.image, l.title)}
        </div>

        <div class="row-between mb-8">
          <span class="badge ${l.type === 'free' ? 'badge-free' : 'badge-warm'}">${l.type === 'free' ? 'GRATIS (Rp 0)' : l.category}</span>
          <span class="text-xs fw-700 text-muted">Stok tersedia: ${l.stock} porsi</span>
        </div>

        <h3 style="font-size:18px; font-weight:800; margin-bottom:4px">${UI.esc(l.title)}</h3>
        <p class="text-sm text-muted mb-12" style="line-height:1.5">${UI.esc(l.description)}</p>

        <div class="card mb-12" style="padding:12px">
          <div class="row-between">
            <div>
              <div class="text-xs text-muted">Harga per porsi</div>
              <div class="price-row">
                <span class="price-now ${l.type === 'free' ? 'free' : ''}" style="font-size:16px">
                  ${l.type === 'free' ? 'GRATIS (Rp 0)' : OverPlate.Store.formatRupiah(l.price)}
                </span>
                ${l.originalPrice > l.price ? `<span class="price-strike">${OverPlate.Store.formatRupiah(l.originalPrice)}</span>` : ''}
              </div>
            </div>
            <div class="stepper">
              <button type="button" id="qty-minus">&minus;</button>
              <span id="qty-val">${qty}</span>
              <button type="button" id="qty-plus">+</button>
            </div>
          </div>
        </div>

        <div class="card mb-12" style="padding:12px">
          <div class="row-between mb-8">
            <div>
              <div class="fw-700 text-sm">${UI.esc(m.name)}</div>
              <div class="text-xs text-muted">${UI.esc(m.address)} (${formatDistance(m.distanceKm)})</div>
            </div>
            <button class="btn btn-outline btn-sm" id="modal-fav-merchant">
              ${isFavMerchant ? 'Toko Favorit ★' : '+ Favorit'}
            </button>
          </div>
          <div class="mini-map mb-8">
            <span class="mini-map-pin">${UI.icon('pin', 13)} Ambil Mandiri • ${UI.esc(m.area)}</span>
          </div>
          <div class="text-xs text-muted"><strong>Waktu Pengambilan:</strong> ${UI.esc(l.pickupWindow)}</div>
        </div>

        <div class="card-warm mb-12" style="font-size:12.5px; line-height:1.5">
          <div><strong>Batas Konsumsi:</strong> ${UI.esc(l.bestBefore)}</div>
          <div><strong>Info Alergi:</strong> ${UI.esc(l.allergens)}</div>
        </div>

        ${l.type === 'free' ? `
          <div class="card-green mb-12" style="font-size:12.5px; line-height:1.5">
            <strong>Tanpa Pembayaran</strong><br />
            Makanan ini dibagikan gratis oleh merchant untuk mengurangi food waste. Tunjukkan PIN Ambil saat mengambil di lokasi.
          </div>
        ` : `
          <div class="form-group">
            <label class="form-label">Metode Pembayaran</label>
            <div class="stack-sm">
              ${['QRIS', 'Dompet Digital (GoPay / OVO / DANA)', 'Transfer Bank'].map((pm) => `
                <label class="card row-between" style="padding:10px 12px; cursor:pointer; border-color:${paymentMethod === pm ? 'var(--accent)' : 'var(--border)'}">
                  <span class="text-sm fw-700">${pm}</span>
                  <input type="radio" name="pay-method" value="${pm}" ${paymentMethod === pm ? 'checked' : ''} />
                </label>
              `).join('')}
            </div>
          </div>
        `}

        <div class="row-between mb-12" style="padding:8px 2px">
          <span class="text-sm text-muted">Total Pembayaran (${qty} porsi)</span>
          <span style="font-size:18px; font-weight:800; color:${l.type === 'free' ? 'var(--green)' : 'var(--espresso)'}">
            ${OverPlate.Store.formatRupiah(total)}
          </span>
        </div>

        <button class="btn btn-primary btn-block" id="btn-submit-order" ${l.stock === 0 ? 'disabled' : ''}>
          ${l.type === 'free' ? 'Buat Pesanan Gratis' : 'Bayar ' + OverPlate.Store.formatRupiah(total)}
        </button>
      `);

      document.getElementById('qty-minus').onclick = () => {
        if (qty > 1) { qty--; drawModal(); }
      };
      document.getElementById('qty-plus').onclick = () => {
        if (qty < l.stock) { qty++; drawModal(); }
      };
      document.querySelectorAll('input[name="pay-method"]').forEach((el) => {
        el.onchange = (e) => { paymentMethod = e.target.value; drawModal(); };
      });
      document.getElementById('modal-fav-merchant').onclick = () => {
        const added = OverPlate.Store.toggleFavoriteMerchant(m.id);
        OverPlate.App.toast(added ? `${m.name} ditambahkan ke Toko Favorit` : `${m.name} dihapus dari Toko Favorit`);
        openFoodDetail(listingId);
      };
      document.getElementById('btn-submit-order').onclick = () => {
        const res = OverPlate.Store.placeOrder({ listingId: l.id, qty, paymentMethod });
        if (res.error) {
          OverPlate.App.toast(res.error, 'warn');
          return;
        }
        OverPlate.App.closeModal();
        OverPlate.App.toast(`Pesanan #${res.order.id} berhasil dibuat! PIN Ambil: ${res.order.pin}`, 'success');
        OverPlate.App.setTab('pesanan');
      };
    }

    drawModal();
  }

  /* ---------- PESANAN BUYER ---------- */
  function renderOrders() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const myOrders = state.orders.filter((o) => o.isCurrentBuyer);
    const activeOrders = myOrders.filter((o) => ['masuk', 'diproses', 'siap_ambil'].includes(o.status));
    const historyOrders = myOrders.filter((o) => ['selesai', 'dibatalkan'].includes(o.status));

    const list = uiState.orderTab === 'aktif' ? activeOrders : historyOrders;

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Pesananmu</h1>
          <div class="header-subtitle">Pantau status dan kode PIN pengambilan</div>
        </div>
        <button class="icon-btn" onclick="OverPlate.Buyer.openNotifications()" title="Notifikasi">
          ${UI.icon('bell', 18)}
        </button>
      </div>

      <div class="seg-tabs">
        <button class="seg-tab ${uiState.orderTab === 'aktif' ? 'active' : ''}" onclick="OverPlate.Buyer.setOrderTab('aktif')">
          Pesanan Aktif (${activeOrders.length})
        </button>
        <button class="seg-tab ${uiState.orderTab === 'riwayat' ? 'active' : ''}" onclick="OverPlate.Buyer.setOrderTab('riwayat')">
          Riwayat (${historyOrders.length})
        </button>
      </div>

      ${list.length === 0 ? `
        <div class="card empty-state">
          Belum ada pesanan di tab ini.<br />
          <button class="btn btn-primary btn-sm mt-12" onclick="OverPlate.App.setTab('beranda')">Cari Makanan Surplus</button>
        </div>
      ` : `
        <div class="grid-responsive cols-2">
          ${list.map((o) => renderBuyerOrderCard(o)).join('')}
        </div>
      `}
    `;
  }

  function statusBadge(status) {
    const map = {
      masuk: ['Menunggu Konfirmasi', 'badge-warm'],
      diproses: ['Sedang Disiapkan', 'badge-dark'],
      siap_ambil: ['Siap Diambil', 'badge-free'],
      selesai: ['Selesai', 'badge-free'],
      dibatalkan: ['Dibatalkan', 'badge-danger']
    };
    const [label, cls] = map[status] || [status, 'badge-muted'];
    return `<span class="badge ${cls}">${label}</span>`;
  }

  function renderBuyerOrderCard(o) {
    const UI = OverPlate.App.UI;
    const isActive = ['masuk', 'diproses', 'siap_ambil'].includes(o.status);

    return `
      <div class="card">
        <div class="row-between mb-8">
          <span class="text-xs fw-700 text-muted">#${o.id} • ${UI.esc(o.createdAt)}</span>
          ${statusBadge(o.status)}
        </div>
        <div class="row" style="gap:11px; align-items:flex-start">
          <div class="food-img-wrap" style="width:62px; height:62px; border-radius:10px; flex-shrink:0">
            ${UI.foodImage(o.listingImage, o.listingTitle)}
          </div>
          <div style="flex:1; min-width:0">
            <div class="food-title">${o.qty}x ${UI.esc(o.listingTitle)}</div>
            <div class="food-meta">${UI.esc(o.merchantName)} • ${UI.esc(o.pickupWindow)}</div>
            <div class="row-between mt-8">
              <span class="text-xs text-muted">${UI.esc(o.paymentMethod)}</span>
              <span class="fw-700 text-sm" style="color:${o.isFree ? 'var(--green)' : 'var(--espresso)'}">
                ${o.isFree ? 'GRATIS (Rp 0)' : OverPlate.Store.formatRupiah(o.totalPrice)}
              </span>
            </div>
          </div>
        </div>

        ${isActive ? `
          <div class="pin-box">
            <div class="pin-label">Kode PIN Pengambilan</div>
            <div class="pin-code">${o.pin}</div>
            <div class="text-xs text-muted mt-8">Tunjukkan PIN ini ke kasir ${UI.esc(o.merchantName)} saat mengambil pesanan.</div>
          </div>
        ` : `
          <div class="row mt-12">
            <button class="btn btn-outline btn-sm btn-block" onclick="OverPlate.Buyer.openFoodDetail('${o.listingId}')">
              Pesan Lagi
            </button>
          </div>
        `}
      </div>
    `;
  }

  /* ---------- FAVORIT ---------- */
  function renderFavorites() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const profile = state.buyerProfile;

    const favFoods = state.listings.filter((l) => profile.favoriteFoodIds.includes(l.id));
    const favMerchants = state.merchants.filter((m) => profile.favoriteMerchantIds.includes(m.id));

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Favoritmu</h1>
          <div class="header-subtitle">Yang enak, disimpan. Dapatkan notif saat stok tersedia.</div>
        </div>
      </div>

      <div class="seg-tabs">
        <button class="seg-tab ${uiState.favTab === 'makanan' ? 'active' : ''}" onclick="OverPlate.Buyer.setFavTab('makanan')">
          Makanan (${favFoods.length})
        </button>
        <button class="seg-tab ${uiState.favTab === 'toko' ? 'active' : ''}" onclick="OverPlate.Buyer.setFavTab('toko')">
          Toko (${favMerchants.length})
        </button>
      </div>

      ${uiState.favTab === 'makanan' ? (
        favFoods.length === 0
          ? `<div class="card empty-state">Belum ada makanan favorit. Ketuk ikon hati pada makanan untuk menyimpan.</div>`
          : `<div class="grid-responsive cols-2">${favFoods.map((l) => renderFoodRowCard(l)).join('')}</div>`
      ) : (
        favMerchants.length === 0
          ? `<div class="card empty-state">Belum ada toko favorit.</div>`
          : `<div class="grid-responsive cols-2">
              ${favMerchants.map((m) => `
                <div class="card row-between">
                  <div>
                    <div class="fw-700">${UI.esc(m.name)}</div>
                    <div class="text-xs text-muted">${UI.esc(m.address)} • ${formatDistance(m.distanceKm)}</div>
                    <div class="text-xs mt-8"><span class="badge badge-free">Ambil ${UI.esc(m.pickupDefault)}</span></div>
                  </div>
                  <button class="icon-btn" style="color:var(--red)" onclick="OverPlate.Buyer.toggleFavMerchant('${m.id}')" title="Hapus dari Favorit">
                    ${UI.icon('heartFill', 17)}
                  </button>
                </div>
              `).join('')}
            </div>`
      )}

      <div class="card mt-16">
        <div class="row-between mb-8">
          <span class="fw-700 text-sm">Kategori Favorit (untuk Notifikasi)</span>
        </div>
        <div class="chip-row">
          ${OverPlate.CATEGORIES.map((cat) => {
            const active = profile.favoriteCategories.includes(cat);
            return `<button class="chip ${active ? 'active' : ''}" onclick="OverPlate.Buyer.toggleFavCategory('${cat}')">${active ? '✓ ' : ''}${cat}</button>`;
          }).join('')}
        </div>
        <button class="btn btn-primary btn-block mt-12" onclick="OverPlate.Buyer.openSettings()">
          Atur Lokasi & Notifikasi Favorit
        </button>
      </div>
    `;
  }

  /* ---------- NOTIFIKASI ---------- */
  function renderNotifications() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const notifs = state.buyerNotifications;
    const unread = notifs.filter((n) => !n.read);
    const read = notifs.filter((n) => n.read);

    return `
      <div class="top-header">
        <div class="row">
          <button class="icon-btn" onclick="OverPlate.Buyer.closeSubpage()">&larr;</button>
          <div>
            <h1 class="header-title">Notifikasi Terbaru</h1>
            <div class="header-subtitle">${unread.length} belum dibaca</div>
          </div>
        </div>
        ${unread.length > 0 ? `<button class="section-link" onclick="OverPlate.Buyer.markRead()">Tandai Dibaca</button>` : ''}
      </div>

      <div class="card-warm mb-12 row-between">
        <div class="text-xs">Notifikasi aktif untuk area <strong>${UI.esc(state.buyerProfile.area)}</strong> (radius ${state.buyerProfile.radiusKm} km)</div>
        <button class="btn btn-primary btn-sm" onclick="OverPlate.Buyer.openSettings()">Atur</button>
      </div>

      ${notifs.length === 0 ? `<div class="card empty-state">Belum ada notifikasi.</div>` : `
        ${unread.length > 0 ? `
          <div class="section-header" style="margin-top:8px"><h2 class="section-title">Belum Dibaca</h2></div>
          <div class="stack-sm mb-12">
            ${unread.map((n) => `
              <div class="card" style="border-left:4px solid var(--accent)">
                <div class="row-between mb-8">
                  <span class="fw-700 text-sm">${UI.esc(n.title)}</span>
                  <span class="text-xs text-muted">${UI.esc(n.time)}</span>
                </div>
                <p class="text-xs text-muted" style="line-height:1.5">${UI.esc(n.body)}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${read.length > 0 ? `
          <div class="section-header"><h2 class="section-title">Sudah Dibaca</h2></div>
          <div class="stack-sm">
            ${read.map((n) => `
              <div class="card" style="opacity:0.8">
                <div class="row-between mb-8">
                  <span class="fw-700 text-sm">${UI.esc(n.title)}</span>
                  <span class="text-xs text-muted">${UI.esc(n.time)}</span>
                </div>
                <p class="text-xs text-muted" style="line-height:1.5">${UI.esc(n.body)}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `}
    `;
  }

  /* ---------- AKUN & PENGATURAN LOKASI/NOTIFIKASI ---------- */
  function renderAccount() {
    const UI = OverPlate.App.UI;
    const p = OverPlate.Store.getState().buyerProfile;

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Akun Buyer</h1>
          <div class="header-subtitle">Kelola profil, lokasi default, dan notifikasi</div>
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Kelola Profil</div>
        <div class="form-group">
          <label class="form-label">Nama Lengkap</label>
          <input class="input" id="buyer-name" value="${UI.esc(p.name)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="input" id="buyer-email" value="${UI.esc(p.email)}" />
        </div>
        <button class="btn btn-primary btn-sm" onclick="OverPlate.Buyer.saveProfile()">Simpan Profil</button>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Lokasi Default & Notifikasi</div>
        <div class="text-sm text-muted mb-12">
          Saat ini: <strong>${UI.esc(p.locationLabel)} • ${UI.esc(p.area)}</strong> (${UI.esc(p.address)}, radius ${p.radiusKm} km).
        </div>
        <button class="btn btn-primary btn-block" onclick="OverPlate.Buyer.openSettings()">
          Atur Default Lokasi & Notifikasi
        </button>
      </div>

      <div class="card">
        <div class="text-sm fw-700 mb-8">Navigasi Prototype</div>
        <div class="stack-sm">
          <button class="btn btn-outline btn-block" onclick="OverPlate.App.switchRole('merchant')">
            Beralih ke Mode Merchant (Dapur Lestari)
          </button>
          <button class="btn btn-danger-soft btn-block" onclick="OverPlate.App.goOnboarding()">
            Keluar ke Layar Pilih Peran
          </button>
        </div>
      </div>
    `;
  }

  function renderLocationNotifSettings() {
    const UI = OverPlate.App.UI;
    const p = OverPlate.Store.getState().buyerProfile;

    return `
      <div class="top-header">
        <div class="row">
          <button class="icon-btn" onclick="OverPlate.Buyer.closeSubpage()">&larr;</button>
          <div>
            <h1 class="header-title">Lokasi & Notifikasi</h1>
            <div class="header-subtitle">Atur deteksi surplus terdekat & preferensi kabar</div>
          </div>
        </div>
      </div>

      <div class="card mb-12">
        <div class="row-between mb-8">
          <span class="fw-700" style="font-size:15.5px">Atur Lokasi</span>
          <span class="badge ${p.liveLocationEnabled ? 'badge-free' : 'badge-warm'}">
            ${p.liveLocationEnabled ? 'Live Aktif' : 'Default: ' + UI.esc(p.locationLabel)}
          </span>
        </div>

        <div class="text-xs text-muted mb-12" style="line-height:1.55">
          Lokasi digunakan untuk mendeteksi toko/surplus terdekat sehingga:
          <ul style="padding-left:16px; margin-top:4px">
            <li>Jika toko tersebut mengunggah surplus baru, kamu dapat notifikasi dan bisa klaim cepat.</li>
            <li>Menampilkan rekomendasi surplus terdekat di Beranda.</li>
          </ul>
        </div>

        <div class="stack-sm">
          <button class="btn btn-primary btn-block" onclick="OverPlate.Buyer.openDefaultLocationModal()">
            Atur Lokasi Default
          </button>
          <button class="btn ${p.liveLocationEnabled ? 'btn-green' : 'btn-outline'} btn-block" onclick="OverPlate.Buyer.openLiveLocationModal()">
            ${p.liveLocationEnabled ? 'Pantau Lokasi Secara Live (Aktif)' : 'Pantau Lokasi Secara Live'}
          </button>
        </div>

        <div class="text-xs text-muted mt-12">
          Lokasi default tersimpan: <strong>${UI.esc(p.locationLabel)} • ${UI.esc(p.area)}</strong> (${UI.esc(p.address)}, radius ${p.radiusKm} km).
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Kabar Untukmu (Preferensi Notifikasi)</div>
        <div class="stack-md">
          ${[
            ['newListing', 'Listing Surplus Baru (Terdekat)', 'Dapatkan notif saat ada makanan surplus baru diunggah (dari toko terdekat)'],
            ['favMerchant', 'Toko Favorit', 'Notif khusus ketika toko favoritmu buka stok'],
            ['stockBack', 'Stok Tersedia Kembali', 'Pemberitahuan saat makanan favorit restock'],
            ['orderStatus', 'Perubahan Status Pesanan', 'Update saat pesanan diterima atau siap diambil']
          ].map(([key, title, desc]) => `
            <div class="row-between">
              <div>
                <div class="text-sm fw-700">${title}</div>
                <div class="text-xs text-muted">${desc}</div>
              </div>
              <label class="switch">
                <input type="checkbox" ${p.notifPrefs[key] ? 'checked' : ''} onchange="OverPlate.Buyer.toggleNotifPref('${key}', this.checked)" />
                <span class="slider"></span>
              </label>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function openDefaultLocationModal(draftOverride) {
    const UI = OverPlate.App.UI;
    const p = OverPlate.Store.getState().buyerProfile;
    const draft = draftOverride || {
      locationLabel: p.locationLabel,
      area: p.area,
      address: p.address,
      radiusKm: p.radiusKm
    };

    function drawModal() {
      OverPlate.App.openModal(`
        <div class="modal-header">
          <span class="modal-title">Atur Lokasi Default</span>
          <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
        </div>

        <div class="form-group">
          <label class="form-label">Nama Lokasi</label>
          <input class="input" id="set-loc-label" value="${UI.esc(draft.locationLabel)}" placeholder="Contoh: Kos, Rumah, Kampus" />
        </div>
        <div class="form-group">
          <label class="form-label">Area / Kecamatan</label>
          <select class="select" id="set-loc-area">
            ${['Tembalang', 'Pedalangan', 'Banyumanik'].map((a) => `<option value="${a}" ${draft.area === a ? 'selected' : ''}>${a}, Semarang</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Alamat Ringkas</label>
          <input class="input" id="set-loc-address" value="${UI.esc(draft.address)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Radius Notifikasi Surplus Terdekat</label>
          <div class="chip-row">
            ${[1, 3, 5].map((r) => `
              <button type="button" class="chip ${draft.radiusKm === r ? 'active' : ''}" data-rad="${r}">${r} km</button>
            `).join('')}
          </div>
        </div>

        <button type="button" class="btn btn-secondary btn-block btn-sm mb-12" id="btn-grab-device-loc">
          Ambil Lokasi Perangkat Saat Ini
        </button>

        <button type="button" class="btn btn-primary btn-block" id="btn-save-default-loc">
          Simpan Lokasi Default
        </button>
      `);

      document.getElementById('set-loc-label').oninput = (e) => { draft.locationLabel = e.target.value; };
      document.getElementById('set-loc-area').onchange = (e) => { draft.area = e.target.value; };
      document.getElementById('set-loc-address').oninput = (e) => { draft.address = e.target.value; };
      document.querySelectorAll('#modal-root [data-rad]').forEach((btn) => {
        btn.onclick = () => { draft.radiusKm = Number(btn.dataset.rad); drawModal(); };
      });

      document.getElementById('btn-grab-device-loc').onclick = () => {
        OverPlate.App.openModal(`
          <div class="modal-header">
            <span class="modal-title">Ambil Lokasi Saat Ini</span>
            <button class="icon-btn" id="grab-close-btn">&times;</button>
          </div>
          <p class="text-sm text-muted mb-12" style="line-height:1.55">
            Mengambil lokasi saat ini. Mohon aktifkan/izinkan akses lokasi perangkat Anda. <strong>Akses lokasi dapat dimatikan kembali setelah lokasi didapatkan.</strong>
          </p>
          <div class="row">
            <button type="button" class="btn btn-outline" style="flex:1" id="grab-cancel-btn">Batal</button>
            <button type="button" class="btn btn-primary" style="flex:1.4" id="grab-confirm-btn">Ambil Lokasi</button>
          </div>
        `);

        document.getElementById('grab-close-btn').onclick = () => openDefaultLocationModal(draft);
        document.getElementById('grab-cancel-btn').onclick = () => openDefaultLocationModal(draft);
        document.getElementById('grab-confirm-btn').onclick = () => {
          draft.locationLabel = 'Lokasi Saat Ini';
          draft.area = 'Tembalang';
          draft.address = 'Jl. Prof. Soedarto No. 12, Tembalang';
          OverPlate.App.toast('Lokasi perangkat berhasil diambil dan diisi otomatis', 'success');
          openDefaultLocationModal(draft);
        };
      };

      document.getElementById('btn-save-default-loc').onclick = () => {
        OverPlate.Store.updateBuyerProfile({
          locationLabel: draft.locationLabel.trim() || 'Kos',
          area: draft.area,
          address: draft.address.trim(),
          radiusKm: draft.radiusKm
        });
        OverPlate.App.closeModal();
        OverPlate.App.renderApp();
        OverPlate.App.toast('Lokasi default berhasil disimpan', 'success');
      };
    }

    drawModal();
  }

  function openLiveLocationModal(onAllow, onCancel) {
    const p = OverPlate.Store.getState().buyerProfile;

    if (p.liveLocationEnabled && !onAllow) {
      OverPlate.App.openModal(`
        <div class="modal-header">
          <span class="modal-title">Pantau Lokasi Secara Live</span>
          <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
        </div>
        <div class="card-green mb-12 text-xs" style="line-height:1.55">
          <strong>Status: Aktif</strong><br />
          OverPlate sedang memantau lokasimu secara live untuk mendeteksi makanan surplus terdekat. Kamu dapat menonaktifkannya kapan saja.
        </div>
        <div class="row">
          <button type="button" class="btn btn-outline" style="flex:1" onclick="OverPlate.App.closeModal()">Tutup</button>
          <button type="button" class="btn btn-danger-soft" style="flex:1.3" id="live-disable-btn">Nonaktifkan</button>
        </div>
      `);
      document.getElementById('live-disable-btn').onclick = () => {
        OverPlate.Store.updateBuyerProfile({ liveLocationEnabled: false });
        if (uiState.filterArea === 'Terdekat dari Lokasi Live Saat Ini') {
          uiState.filterArea = 'Semua Lokasi';
        }
        OverPlate.App.closeModal();
        OverPlate.App.renderApp();
        OverPlate.App.toast('Pemantauan lokasi live dinonaktifkan');
      };
      return;
    }

    OverPlate.App.openModal(`
      <div class="modal-header">
        <span class="modal-title">Izinkan Pantau Lokasi Live?</span>
        <button class="icon-btn" id="live-close-btn">&times;</button>
      </div>
      <p class="text-sm text-muted mb-12" style="line-height:1.55">
        Dengan mengizinkan fitur ini, OverPlate dapat mendeteksi toko dan makanan surplus terdekat mengikuti lokasimu saat ini secara otomatis.
      </p>
      <div class="card-warm mb-12 text-xs" style="line-height:1.55">
        • Izin ini <strong>dapat dinonaktifkan kapan saja</strong>.<br />
        • Lokasi live hanya dapat diambil apabila fitur <strong>Lokasi (GPS)</strong> di perangkat HP kamu sedang dalam keadaan aktif.
      </div>
      <div class="row">
        <button type="button" class="btn btn-outline" style="flex:1" id="live-cancel-btn">Batal</button>
        <button type="button" class="btn btn-primary" style="flex:1.4" id="live-allow-btn">Izinkan Lokasi Live</button>
      </div>
    `);

    const handleCancel = () => {
      if (typeof onCancel === 'function') {
        onCancel();
      } else {
        OverPlate.App.closeModal();
      }
    };

    document.getElementById('live-close-btn').onclick = handleCancel;
    document.getElementById('live-cancel-btn').onclick = handleCancel;
    document.getElementById('live-allow-btn').onclick = () => {
      OverPlate.Store.updateBuyerProfile({ liveLocationEnabled: true });
      OverPlate.App.toast('Pantau Lokasi Secara Live diaktifkan!', 'success');
      if (typeof onAllow === 'function') {
        onAllow();
      } else {
        OverPlate.App.closeModal();
        OverPlate.App.renderApp();
      }
    };
  }

  /* ---------- ACTIONS ---------- */
  function setSearch(val) {
    uiState.searchQuery = val;
    OverPlate.App.renderApp();
    const input = document.getElementById('buyer-search-input');
    if (input) {
      input.focus();
      input.setSelectionRange(val.length, val.length);
    }
  }

  function setFilter(key, val) {
    uiState[key] = val;
    OverPlate.App.renderApp();
  }

  function toggleFilterPanel() {
    uiState.showFilters = !uiState.showFilters;
    OverPlate.App.renderApp();
  }

  function resetFilters() {
    uiState.searchQuery = '';
    uiState.filterArea = 'Semua Lokasi';
    uiState.filterMaxDistance = 5;
    uiState.filterMinPrice = '';
    uiState.filterMaxPrice = '';
    uiState.filterType = 'all';
    uiState.filterCategory = 'Semua';
    OverPlate.App.renderApp();
  }

  function setOrderTab(t) { uiState.orderTab = t; OverPlate.App.renderApp(); }
  function setFavTab(t) { uiState.favTab = t; OverPlate.App.renderApp(); }

  function toggleFavFood(id) {
    const added = OverPlate.Store.toggleFavoriteFood(id);
    OverPlate.App.toast(added ? 'Disimpan ke Makanan Favorit' : 'Dihapus dari Makanan Favorit');
    OverPlate.App.renderApp();
  }

  function toggleFavMerchant(id) {
    const added = OverPlate.Store.toggleFavoriteMerchant(id);
    OverPlate.App.toast(added ? 'Disimpan ke Toko Favorit' : 'Dihapus dari Toko Favorit');
    OverPlate.App.renderApp();
  }

  function toggleFavCategory(cat) {
    OverPlate.Store.toggleFavoriteCategory(cat);
    OverPlate.App.renderApp();
  }

  function markRead() {
    OverPlate.Store.markNotificationsRead('buyer');
    OverPlate.App.renderApp();
  }

  function saveProfile() {
    const name = document.getElementById('buyer-name').value.trim();
    const email = document.getElementById('buyer-email').value.trim();
    if (!name) return OverPlate.App.toast('Nama tidak boleh kosong', 'warn');
    OverPlate.Store.updateBuyerProfile({ name, email });
    OverPlate.App.toast('Profil Buyer berhasil disimpan', 'success');
  }

  function setRadius(r) {
    OverPlate.Store.updateBuyerProfile({ radiusKm: r });
    OverPlate.App.renderApp();
  }

  function toggleNotifPref(key, checked) {
    const p = OverPlate.Store.getState().buyerProfile;
    p.notifPrefs[key] = checked;
    OverPlate.Store.saveState();
  }

  function saveLocationSettings() {
    const locationLabel = document.getElementById('set-loc-label').value.trim() || 'Kos';
    const area = document.getElementById('set-loc-area').value;
    const address = document.getElementById('set-loc-address').value.trim();
    OverPlate.Store.updateBuyerProfile({ locationLabel, area, address });
    OverPlate.App.toast('Lokasi default & preferensi notifikasi disimpan', 'success');
    closeSubpage();
  }

  window.OverPlate.Buyer = {
    render,
    clearSubpage,
    openNotifications,
    openSettings,
    closeSubpage,
    openFoodDetail,
    openFilterPopup,
    openDefaultLocationModal,
    openLiveLocationModal,
    setSearch,
    setFilter,
    toggleFilterPanel,
    resetFilters,
    setOrderTab,
    setFavTab,
    toggleFavFood,
    toggleFavMerchant,
    toggleFavCategory,
    markRead,
    saveProfile,
    setRadius,
    toggleNotifPref,
    saveLocationSettings
  };
})();
