/* ==========================================================================
   OverPlate — Merchant Views & Interactions (Dapur Lestari)
   ========================================================================== */
window.OverPlate = window.OverPlate || {};

(function () {
  const uiState = {
    orderTab: 'masuk', // masuk | diproses | siap_ambil | riwayat
    listingFilter: 'all', // all | active | free
    analyticsPeriod: 'bulan', // hari | minggu | bulan
    analyticsView: null, // null | 'laporan' | 'analitik'
    subpage: null // null | 'notifications'
  };

  function render(tab) {
    if (uiState.subpage === 'notifications') {
      return renderNotifications();
    }

    switch (tab) {
      case 'beranda': return renderHome();
      case 'pesanan': return renderOrders();
      case 'listing': return renderListings();
      case 'analitik': return renderAnalytics();
      case 'akun': return renderAccount();
      default: return renderHome();
    }
  }

  function clearSubpage() {
    uiState.subpage = null;
    uiState.analyticsView = null;
  }

  function openNotifications() {
    uiState.subpage = 'notifications';
    OverPlate.App.renderApp();
  }

  function closeSubpage() {
    uiState.subpage = null;
    OverPlate.App.renderApp();
  }

  function getMyListings() {
    const state = OverPlate.Store.getState();
    return state.listings.filter((l) => l.merchantId === state.activeMerchantId);
  }

  function getMyOrders() {
    const state = OverPlate.Store.getState();
    return state.orders.filter((o) => o.merchantId === state.activeMerchantId);
  }

  /* ---------- BERANDA MERCHANT ---------- */
  function renderHome() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const merchant = OverPlate.Store.getActiveMerchant();
    const plan = OverPlate.SUBSCRIPTION_PLANS[state.merchantSubscription];
    const listings = getMyListings();
    const orders = getMyOrders();
    const unreadCount = state.merchantNotifications.filter((n) => !n.read).length;

    const incoming = orders.filter((o) => o.status === 'masuk');
    const ready = orders.filter((o) => o.status === 'siap_ambil');
    const activeListings = listings.filter((l) => l.active && l.stock > 0);
    const totalStock = activeListings.reduce((acc, l) => acc + l.stock, 0);

    return `
      <div class="top-header">
        <div>
          <div class="text-xs fw-700" style="color:var(--accent-dark)">TOKO AKTIF • ${UI.esc(merchant.area.toUpperCase())}</div>
          <h1 class="header-title">Halo, ${UI.esc(merchant.name)}</h1>
        </div>
        <button class="icon-btn" onclick="OverPlate.Merchant.openNotifications()" title="Notifikasi Pesanan">
          ${UI.icon('bell', 18)}
          ${unreadCount > 0 ? '<span class="dot-badge"></span>' : ''}
        </button>
      </div>

      <div class="card mb-12">
        <div class="row-between">
          <div>
            <div class="row" style="gap:6px">
              <span class="fw-700 text-sm">Menerima Pesanan</span>
              <span class="badge ${merchant.isOpen ? 'badge-free' : 'badge-danger'}">${merchant.isOpen ? 'Buka' : 'Tutup'}</span>
            </div>
            <div class="text-xs text-muted mt-8">Jadwal Pickup: <strong>${UI.esc(merchant.pickupDefault)}</strong></div>
          </div>
          <label class="switch">
            <input type="checkbox" ${merchant.isOpen ? 'checked' : ''} onchange="OverPlate.Merchant.toggleOpen()" />
            <span class="slider"></span>
          </label>
        </div>
        <div class="divider"></div>
        <button class="btn btn-outline btn-sm btn-block" onclick="OverPlate.Merchant.openPickupModal()">
          Atur Jam Pickup
        </button>
      </div>

      <button class="btn btn-primary btn-block mb-12" style="padding:14px" onclick="OverPlate.Merchant.openListingModal()">
        + Tambah Listing Surplus
      </button>

      <div class="stats-grid mb-12">
        <div class="stat-card" onclick="OverPlate.Merchant.goOrdersTab('masuk')" style="cursor:pointer">
          <div class="stat-label">Pesanan Masuk</div>
          <div class="stat-value" style="color:${incoming.length > 0 ? 'var(--accent)' : 'var(--espresso)'}">${incoming.length} Pesanan</div>
          <div class="stat-sub" style="color:var(--text-muted)">Menunggu konfirmasi</div>
        </div>
        <div class="stat-card" onclick="OverPlate.Merchant.goOrdersTab('siap_ambil')" style="cursor:pointer">
          <div class="stat-label">Verifikasi Ambil</div>
          <div class="stat-value">${ready.length} Siap</div>
          <div class="stat-sub">Cocokkan PIN pembeli</div>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Operasional Hari Ini</h2>
      </div>
      <div class="stats-grid cols-4 mb-12">
        <div class="stat-card">
          <div class="stat-label">Listing Aktif</div>
          <div class="stat-value">${activeListings.length} Menu</div>
          <div class="stat-sub">${totalStock} porsi tersedia</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Perlu Diproses</div>
          <div class="stat-value">${incoming.length}</div>
          <div class="stat-sub" style="color:var(--accent-dark)">Segera respon</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Porsi Diselamatkan</div>
          <div class="stat-value">${merchant.savedPortions}</div>
          <div class="stat-sub">Total bulan ini</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pangan Terselamatkan</div>
          <div class="stat-value">${merchant.savedKg} kg</div>
          <div class="stat-sub">Reduksi food waste</div>
        </div>
      </div>

      <div class="card-dark mb-12">
        <div class="row-between">
          <div>
            <span class="badge badge-discount" style="margin-bottom:6px">PAKET ${plan.shortName.toUpperCase()}</span>
            <div class="fw-700" style="font-size:15px">${plan.name}</div>
            <div class="text-xs" style="color:rgba(250,247,242,0.75); margin-top:3px">${plan.tagline}</div>
          </div>
          <button class="btn btn-accent btn-sm" onclick="OverPlate.App.setTab('analitik')">
            Buka Laporan
          </button>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Stok Surplus Aktif</h2>
        <button class="section-link" onclick="OverPlate.App.setTab('listing')">Kelola Semua</button>
      </div>
      <div class="grid-responsive cols-2 mb-12">
        ${activeListings.slice(0, 4).map((l) => `
          <div class="food-row-card">
            <div class="food-row-thumb food-img-wrap" style="width:62px; height:62px">
              ${UI.foodImage(l.image, l.title)}
            </div>
            <div class="food-row-info">
              <div class="food-title">${UI.esc(l.title)}</div>
              <div class="food-meta">Stok: <strong>${l.stock} porsi</strong></div>
              <div class="price-now ${l.type === 'free' ? 'free' : ''}" style="font-size:13px">
                ${l.type === 'free' ? 'GRATIS' : OverPlate.Store.formatRupiah(l.price)}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ---------- KELOLA PESANAN ---------- */
  function renderOrders() {
    const UI = OverPlate.App.UI;
    const orders = getMyOrders();
    const counts = {
      masuk: orders.filter((o) => o.status === 'masuk').length,
      diproses: orders.filter((o) => o.status === 'diproses').length,
      siap_ambil: orders.filter((o) => o.status === 'siap_ambil').length,
      riwayat: orders.filter((o) => ['selesai', 'dibatalkan'].includes(o.status)).length
    };

    const list = uiState.orderTab === 'riwayat'
      ? orders.filter((o) => ['selesai', 'dibatalkan'].includes(o.status))
      : orders.filter((o) => o.status === uiState.orderTab);

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Kelola Pesanan</h1>
          <div class="header-subtitle">Konfirmasi dan serahkan pesanan surplus</div>
        </div>
      </div>

      <div class="seg-tabs">
        <button class="seg-tab ${uiState.orderTab === 'masuk' ? 'active' : ''}" onclick="OverPlate.Merchant.setOrderTab('masuk')">Masuk (${counts.masuk})</button>
        <button class="seg-tab ${uiState.orderTab === 'diproses' ? 'active' : ''}" onclick="OverPlate.Merchant.setOrderTab('diproses')">Diproses (${counts.diproses})</button>
        <button class="seg-tab ${uiState.orderTab === 'siap_ambil' ? 'active' : ''}" onclick="OverPlate.Merchant.setOrderTab('siap_ambil')">Siap (${counts.siap_ambil})</button>
        <button class="seg-tab ${uiState.orderTab === 'riwayat' ? 'active' : ''}" onclick="OverPlate.Merchant.setOrderTab('riwayat')">Riwayat (${counts.riwayat})</button>
      </div>

      ${list.length === 0 ? `
        <div class="card empty-state">Tidak ada pesanan pada status ini.</div>
      ` : `
        <div class="grid-responsive cols-2">
          ${list.map((o) => renderMerchantOrderCard(o)).join('')}
        </div>
      `}
    `;
  }

  function renderMerchantOrderCard(o) {
    const UI = OverPlate.App.UI;
    return `
      <div class="card">
        <div class="row-between mb-8">
          <span class="text-xs fw-700 text-muted">#${o.id} • ${UI.esc(o.createdAt)}</span>
          <span class="badge ${o.isFree ? 'badge-free' : 'badge-warm'}">
            ${o.isFree ? 'Klaim Gratis' : 'Lunas • ' + UI.esc(o.paymentMethod)}
          </span>
        </div>

        <div class="fw-700 text-sm mb-8">${UI.esc(o.buyerName)} ${o.isCurrentBuyer ? '<span class="badge badge-dark" style="font-size:10px">Akun Buyer Demo</span>' : ''}</div>

        <div class="row mb-12" style="gap:10px">
          <div class="food-img-wrap" style="width:58px; height:58px; border-radius:10px; flex-shrink:0">
            ${UI.foodImage(o.listingImage, o.listingTitle)}
          </div>
          <div style="flex:1">
            <div class="food-title">${o.qty}x ${UI.esc(o.listingTitle)}</div>
            <div class="food-meta">Ambil: ${UI.esc(o.pickupWindow)}</div>
            <div class="fw-700 text-sm" style="color:${o.isFree ? 'var(--green)' : 'var(--espresso)'}">
              ${o.isFree ? 'GRATIS (Rp 0)' : OverPlate.Store.formatRupiah(o.totalPrice)}
            </div>
          </div>
        </div>

        ${o.status === 'masuk' ? `
          <div class="row">
            <button class="btn btn-danger-soft btn-sm" style="flex:1" onclick="OverPlate.Merchant.updateOrder('${o.id}', 'dibatalkan')">Tolak</button>
            <button class="btn btn-primary btn-sm" style="flex:2" onclick="OverPlate.Merchant.updateOrder('${o.id}', 'diproses')">Terima & Siapkan</button>
          </div>
        ` : ''}

        ${o.status === 'diproses' ? `
          <button class="btn btn-accent btn-block btn-sm" onclick="OverPlate.Merchant.updateOrder('${o.id}', 'siap_ambil')">
            Tandai Siap Diambil (Kirim PIN ke Buyer)
          </button>
        ` : ''}

        ${o.status === 'siap_ambil' ? `
          <div class="pin-box" style="padding:9px; margin-bottom:10px">
            <div class="pin-label">Cocokkan PIN Pembeli</div>
            <div class="pin-code" style="font-size:21px">${o.pin}</div>
          </div>
          <button class="btn btn-green btn-block btn-sm" onclick="OverPlate.Merchant.updateOrder('${o.id}', 'selesai')">
            Konfirmasi Serahkan Makanan
          </button>
        ` : ''}

        ${['selesai', 'dibatalkan'].includes(o.status) ? `
          <div class="row-between">
            <span class="text-xs text-muted">Status akhir</span>
            <span class="badge ${o.status === 'selesai' ? 'badge-free' : 'badge-danger'}">
              ${o.status === 'selesai' ? 'Selesai Diserahkan' : 'Ditolak / Dibatalkan'}
            </span>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* ---------- KELOLA LISTING ---------- */
  function renderListings() {
    const UI = OverPlate.App.UI;
    const listings = getMyListings();
    const filtered = listings.filter((l) => {
      if (uiState.listingFilter === 'active') return l.active && l.stock > 0;
      if (uiState.listingFilter === 'free') return l.type === 'free';
      return true;
    });

    const totalPortions = listings.reduce((s, l) => s + l.stock, 0);
    const activeCount = listings.filter((l) => l.active).length;

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Kelola Listing</h1>
          <div class="header-subtitle">${activeCount} listing aktif • ${totalPortions} total porsi tersedia</div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="OverPlate.Merchant.openListingModal()">+ Tambah</button>
      </div>

      <div class="seg-tabs">
        <button class="seg-tab ${uiState.listingFilter === 'all' ? 'active' : ''}" onclick="OverPlate.Merchant.setListingFilter('all')">Semua (${listings.length})</button>
        <button class="seg-tab ${uiState.listingFilter === 'active' ? 'active' : ''}" onclick="OverPlate.Merchant.setListingFilter('active')">Aktif</button>
        <button class="seg-tab ${uiState.listingFilter === 'free' ? 'active' : ''}" onclick="OverPlate.Merchant.setListingFilter('free')">Gratis</button>
      </div>

      ${filtered.length === 0 ? `
        <div class="card empty-state">Belum ada listing pada kategori ini.</div>
      ` : `
        <div class="grid-responsive cols-2">
          ${filtered.map((l) => `
            <div class="card" style="opacity:${l.active ? '1' : '0.68'}">
              <div class="food-img-wrap mb-12" style="height:135px; border-radius:12px">
                ${UI.foodImage(l.image, l.title)}
                <div style="position:absolute; top:8px; left:8px; display:flex; gap:5px">
                  <span class="badge ${l.type === 'free' ? 'badge-free' : 'badge-discount'}">
                    ${l.type === 'free' ? 'GRATIS' : l.category}
                  </span>
                </div>
                <span class="badge badge-dark" style="position:absolute; top:8px; right:8px">${UI.esc(l.pickupWindow)}</span>
              </div>

              <div class="food-title" style="font-size:15px">${UI.esc(l.title)}</div>
              <div class="text-xs text-muted mb-8" style="line-height:1.45">${UI.esc(l.description)}</div>

              <div class="row-between mb-12">
                <div class="price-row">
                  <span class="price-now ${l.type === 'free' ? 'free' : ''}" style="font-size:15.5px">
                    ${l.type === 'free' ? 'GRATIS (Rp 0)' : OverPlate.Store.formatRupiah(l.price)}
                  </span>
                  ${l.originalPrice > l.price ? `<span class="price-strike">${OverPlate.Store.formatRupiah(l.originalPrice)}</span>` : ''}
                </div>
                <div class="row" style="gap:6px">
                  <span class="text-xs fw-700 text-muted">${l.active ? 'Aktif' : 'Nonaktif'}</span>
                  <label class="switch">
                    <input type="checkbox" ${l.active ? 'checked' : ''} onchange="OverPlate.Merchant.toggleListing('${l.id}')" />
                    <span class="slider"></span>
                  </label>
                </div>
              </div>

              <div class="row-between">
                <div class="row">
                  <span class="text-xs fw-700 text-muted">Stok:</span>
                  <div class="stepper">
                    <button onclick="OverPlate.Merchant.adjustStock('${l.id}', -1)">&minus;</button>
                    <span>${l.stock}</span>
                    <button onclick="OverPlate.Merchant.adjustStock('${l.id}', 1)">+</button>
                  </div>
                </div>
                <div class="row" style="gap:6px">
                  <button class="btn btn-outline btn-sm" onclick="OverPlate.Merchant.openListingModal('${l.id}')">Edit</button>
                  <button class="btn btn-danger-soft btn-sm" onclick="OverPlate.Merchant.deleteListing('${l.id}')">Hapus</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  /* ---------- MODAL TAMBAH / EDIT LISTING ---------- */
  function openListingModal(editId) {
    const existing = editId ? OverPlate.Store.getListing(editId) : null;
    const merchant = OverPlate.Store.getActiveMerchant();
    const UI = OverPlate.App.UI;

    let formType = existing ? existing.type : 'paid';
    let selectedPhoto = existing ? existing.image : OverPlate.SAMPLE_PHOTOS[0].url;

    function drawModal() {
      OverPlate.App.openModal(`
        <div class="modal-header">
          <span class="modal-title">${existing ? 'Edit Listing Surplus' : 'Tambah Makanan Surplus'}</span>
          <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
        </div>

        <form id="listing-form">
          <div class="form-group">
            <label class="form-label">Foto Makanan Surplus</label>
            <div class="food-img-wrap mb-8" style="height:130px; border-radius:12px" id="form-img-preview">
              ${UI.foodImage(selectedPhoto, 'Preview Makanan')}
            </div>
            <div class="row" style="gap:8px; flex-wrap:wrap">
              <select class="select" id="sample-photo-select" style="flex:1; min-width:160px">
                <option value="__custom__">-- Pilih Foto Contoh Gratis --</option>
                ${OverPlate.SAMPLE_PHOTOS.map((p) => `<option value="${p.url}" ${selectedPhoto === p.url ? 'selected' : ''}>${p.label}</option>`).join('')}
              </select>
              <label class="btn btn-outline btn-sm" style="cursor:pointer">
                Upload Foto
                <input type="file" accept="image/*" id="upload-photo-input" style="display:none" />
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Nama Makanan / Paket Surplus *</label>
            <input class="input" id="f-title" required placeholder="Contoh: Paket Nasi Ayam Teriyaki" value="${existing ? UI.esc(existing.title) : ''}" />
          </div>

          <div class="form-group">
            <label class="form-label">Kategori Makanan</label>
            <select class="select" id="f-category">
              ${OverPlate.CATEGORIES.map((c) => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Deskripsi Singkat</label>
            <textarea class="textarea" id="f-desc" placeholder="Jelaskan isi porsi, kondisi higienis, dan catatan surplus...">${existing ? UI.esc(existing.description) : ''}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Jenis Listing</label>
            <div class="seg-tabs" style="margin-bottom:8px">
              <button type="button" class="seg-tab ${formType === 'paid' ? 'active' : ''}" id="type-paid-btn">Dijual (Berbayar)</button>
              <button type="button" class="seg-tab ${formType === 'free' ? 'active' : ''}" id="type-free-btn">Gratis (Rp 0)</button>
            </div>
          </div>

          <div class="grid-responsive cols-2" style="gap:10px">
            <div class="form-group">
              <label class="form-label">Harga Normal (Rp)</label>
              <input type="number" class="input" id="f-orig-price" min="0" value="${existing ? existing.originalPrice : 20000}" />
            </div>
            <div class="form-group">
              <label class="form-label">Harga Surplus (Rp)</label>
              <input type="number" class="input" id="f-price" min="0" ${formType === 'free' ? 'disabled value="0"' : `value="${existing ? existing.price : 10000}"`} />
            </div>
          </div>

          <div class="grid-responsive cols-2" style="gap:10px">
            <div class="form-group">
              <label class="form-label">Jumlah Stok (Porsi)</label>
              <input type="number" class="input" id="f-stock" min="1" required value="${existing ? existing.stock : 5}" />
            </div>
            <div class="form-group">
              <label class="form-label">Jadwal Pengambilan</label>
              <input class="input" id="f-pickup" value="${existing ? UI.esc(existing.pickupWindow) : UI.esc(merchant.pickupDefault)}" />
            </div>
          </div>

          <div class="grid-responsive cols-2" style="gap:10px">
            <div class="form-group">
              <label class="form-label">Batas Konsumsi</label>
              <input class="input" id="f-bestbefore" value="${existing ? UI.esc(existing.bestBefore) : 'Hari ini, 23:00 WIB'}" />
            </div>
            <div class="form-group">
              <label class="form-label">Info Alergi</label>
              <input class="input" id="f-allergens" placeholder="Contoh: Kacang, susu, telur" value="${existing ? UI.esc(existing.allergens) : ''}" />
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block mt-8">
            ${existing ? 'Simpan Perubahan Listing' : 'Publikasikan Listing Surplus'}
          </button>
        </form>
      `);

      function updatePreview() {
        document.getElementById('form-img-preview').innerHTML = UI.foodImage(selectedPhoto, 'Preview Makanan');
      }

      document.getElementById('sample-photo-select').onchange = (e) => {
        if (e.target.value !== '__custom__') {
          selectedPhoto = e.target.value;
          updatePreview();
        }
      };

      document.getElementById('upload-photo-input').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          selectedPhoto = reader.result;
          updatePreview();
        };
        reader.readAsDataURL(file);
      };

      document.getElementById('type-paid-btn').onclick = () => {
        formType = 'paid';
        const priceEl = document.getElementById('f-price');
        priceEl.disabled = false;
        if (Number(priceEl.value) === 0) priceEl.value = 10000;
        document.getElementById('type-paid-btn').classList.add('active');
        document.getElementById('type-free-btn').classList.remove('active');
      };

      document.getElementById('type-free-btn').onclick = () => {
        formType = 'free';
        const priceEl = document.getElementById('f-price');
        priceEl.disabled = true;
        priceEl.value = 0;
        document.getElementById('type-free-btn').classList.add('active');
        document.getElementById('type-paid-btn').classList.remove('active');
      };

      document.getElementById('listing-form').onsubmit = (e) => {
        e.preventDefault();
        const payload = {
          title: document.getElementById('f-title').value,
          category: document.getElementById('f-category').value,
          description: document.getElementById('f-desc').value,
          type: formType,
          originalPrice: document.getElementById('f-orig-price').value,
          price: formType === 'free' ? 0 : document.getElementById('f-price').value,
          stock: document.getElementById('f-stock').value,
          pickupWindow: document.getElementById('f-pickup').value,
          bestBefore: document.getElementById('f-bestbefore').value,
          allergens: document.getElementById('f-allergens').value,
          image: selectedPhoto
        };
        if (!payload.title.trim()) return;

        if (existing) {
          OverPlate.Store.updateListing(existing.id, payload);
          OverPlate.App.toast('Listing berhasil diperbarui', 'success');
        } else {
          OverPlate.Store.createListing(payload);
          OverPlate.App.toast('Listing baru dipublikasikan & tampil di sisi Buyer!', 'success');
        }
        OverPlate.App.closeModal();
        OverPlate.App.renderApp();
      };
    }

    drawModal();
  }

  /* ---------- LAPORAN & ANALITIK (FREE / BASIC / PRO) ---------- */
  function renderAnalytics() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const tier = state.merchantSubscription;
    const plan = OverPlate.SUBSCRIPTION_PLANS[tier];
    const baseline = state.analyticsBaseline;
    const periodData = baseline[uiState.analyticsPeriod];
    const maxSeries = Math.max(...periodData.series.map((s) => s.value), 1);

    const quickTierSwitcher = `
      <div class="card-warm mb-12">
        <div class="row-between" style="flex-wrap:wrap; gap:8px">
          <div>
            <div class="text-xs fw-700" style="color:var(--accent-dark)">SIMULASI TIPE SUBSCRIPTION</div>
            <div class="text-xs text-muted">Coba ganti paket untuk melihat perbedaan fitur Laporan & Analitik:</div>
          </div>
          <div class="chip-row">
            ${['free', 'basic', 'pro'].map((t) => `
              <button class="chip ${tier === t ? 'active' : ''}" onclick="OverPlate.App.switchTier('${t}')">
                ${t.toUpperCase()}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // FREE TIER — Locked
    if (tier === 'free') {
      return `
        <div class="top-header">
          <div>
            <h1 class="header-title">Laporan</h1>
            <div class="header-subtitle">Paket saat ini: <strong>Free Merchant</strong></div>
          </div>
        </div>

        ${quickTierSwitcher}

        <div class="lock-card">
          <div class="lock-icon">${UI.icon('lock', 24)}</div>
          <h2 style="font-size:18px; font-weight:800; margin-bottom:6px">Fitur Laporan & Analitik Terkunci</h2>
          <p class="text-sm text-muted mb-12" style="max-width:360px; margin:0 auto 16px; line-height:1.5">
            Pada paket <strong>Free</strong>, Anda dapat mengelola listing dan pesanan. Upgrade ke <strong>Basic</strong> untuk Laporan Penjualan Otomatis, atau <strong>Pro</strong> untuk Analisis Makanan & Tren Konsumen.
          </p>
          <div class="row" style="justify-content:center; flex-wrap:wrap">
            <button class="btn btn-outline btn-sm" onclick="OverPlate.App.switchTier('basic')">Coba Paket Basic</button>
            <button class="btn btn-accent btn-sm" onclick="OverPlate.App.switchTier('pro')">Coba Paket Pro</button>
          </div>
        </div>
      `;
    }

    // BASIC & PRO — Default menu with 2 full-width buttons
    if (!uiState.analyticsView) {
      return `
        <div class="top-header">
          <div>
            <h1 class="header-title">Laporan</h1>
            <div class="header-subtitle">Paket aktif: <strong>${plan.name}</strong></div>
          </div>
          <span class="badge ${tier === 'pro' ? 'badge-discount' : 'badge-dark'}">${tier.toUpperCase()}</span>
        </div>

        ${quickTierSwitcher}

        <div class="stack-md">
          <div class="card">
            <div class="row-between mb-8">
              <div>
                <div class="fw-700" style="font-size:15.5px">Laporan Penjualan</div>
                <div class="text-xs text-muted mt-8">Total omzet, jumlah transaksi, porsi terjual, grafik periode, daftar transaksi, & unduh laporan.</div>
              </div>
              <span class="badge badge-free">Tersedia</span>
            </div>
            <button class="btn btn-primary btn-block mt-12" onclick="OverPlate.Merchant.setAnalyticsView('laporan')">
              Buka Laporan
            </button>
          </div>

          <div class="card">
            <div class="row-between mb-8">
              <div>
                <div class="fw-700" style="font-size:15.5px">Analitik Makanan & Tren</div>
                <div class="text-xs text-muted mt-8">Makanan paling diminati, perbandingan jumlah terjual, dan tren konsumen per periode.</div>
              </div>
              <span class="badge ${tier === 'pro' ? 'badge-discount' : 'badge-muted'}">${tier === 'pro' ? 'Pro Aktif' : 'Khusus Pro'}</span>
            </div>
            <button class="btn ${tier === 'pro' ? 'btn-accent' : 'btn-outline'} btn-block mt-12" onclick="OverPlate.Merchant.setAnalyticsView('analitik')">
              Buka Analitik
            </button>
          </div>
        </div>
      `;
    }

    // VIEW: BUKA LAPORAN (Basic & Pro)
    if (uiState.analyticsView === 'laporan') {
      return `
        <button class="btn btn-outline btn-block mb-12" onclick="OverPlate.Merchant.setAnalyticsView(null)">
          &larr; Tutup Laporan
        </button>

        <div class="top-header">
          <div>
            <h1 class="header-title">Laporan Penjualan</h1>
            <div class="header-subtitle">Paket aktif: <strong>${plan.name}</strong></div>
          </div>
          <span class="badge ${tier === 'pro' ? 'badge-discount' : 'badge-dark'}">${tier.toUpperCase()}</span>
        </div>

        <div class="seg-tabs">
          <button class="seg-tab ${uiState.analyticsPeriod === 'hari' ? 'active' : ''}" onclick="OverPlate.Merchant.setAnalyticsPeriod('hari')">Hari Ini</button>
          <button class="seg-tab ${uiState.analyticsPeriod === 'minggu' ? 'active' : ''}" onclick="OverPlate.Merchant.setAnalyticsPeriod('minggu')">Minggu Ini</button>
          <button class="seg-tab ${uiState.analyticsPeriod === 'bulan' ? 'active' : ''}" onclick="OverPlate.Merchant.setAnalyticsPeriod('bulan')">Bulan Ini</button>
        </div>

        <div class="card mb-12 row-between" style="flex-wrap:wrap; gap:10px">
          <div>
            <div class="fw-700 text-sm">Laporan Penjualan Otomatis</div>
            <div class="text-xs text-muted">Rekap transaksi periode ${uiState.analyticsPeriod === 'hari' ? 'Hari Ini' : uiState.analyticsPeriod === 'minggu' ? 'Minggu Ini' : 'Bulan Ini'}</div>
          </div>
          <div class="row">
            <button class="btn btn-outline btn-sm" onclick="OverPlate.Merchant.simulateDownload('CSV')">Unduh CSV</button>
            <button class="btn btn-primary btn-sm" onclick="OverPlate.Merchant.simulateDownload('PDF')">Unduh PDF</button>
          </div>
        </div>

        <div class="stats-grid cols-4 mb-12">
          <div class="stat-card">
            <div class="stat-label">Total Penjualan</div>
            <div class="stat-value" style="font-size:17px">${OverPlate.Store.formatRupiah(periodData.revenue)}</div>
            <div class="stat-sub">Otomatis dari transaksi</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Jumlah Transaksi</div>
            <div class="stat-value">${periodData.transactions}</div>
            <div class="stat-sub">Pesanan selesai</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Makanan Terjual</div>
            <div class="stat-value">${periodData.soldPortions} Porsi</div>
            <div class="stat-sub">Listing berbayar</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Donasi / Gratis</div>
            <div class="stat-value">${periodData.freePortions} Porsi</div>
            <div class="stat-sub" style="color:var(--accent-dark)">Rp 0 tersalurkan</div>
          </div>
        </div>

        <div class="card mb-12">
          <div class="row-between mb-8">
            <span class="fw-700 text-sm">Grafik Penjualan (dalam Rp ribu)</span>
            <span class="badge badge-warm">${uiState.analyticsPeriod === 'hari' ? 'Per Jam' : uiState.analyticsPeriod === 'minggu' ? 'Per Hari' : 'Per Minggu'}</span>
          </div>
          <div class="bar-chart">
            ${periodData.series.map((s) => {
              const pct = Math.max(14, Math.round((s.value / maxSeries) * 100));
              return `
                <div class="bar-col">
                  <span class="bar-val">${s.value}k</span>
                  <div class="bar-fill" style="height:${pct}%"></div>
                  <span class="bar-label">${s.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="row-between mb-12">
            <span class="fw-700 text-sm">Daftar Transaksi Terakhir</span>
            <span class="text-xs text-muted">${baseline.recentTransactions.length} terbaru</span>
          </div>
          <div class="stack-sm">
            ${baseline.recentTransactions.slice(0, 8).map((tx) => `
              <div class="row-between" style="padding:8px 0; border-bottom:1px solid var(--border)">
                <div>
                  <div class="text-sm fw-700">${UI.esc(tx.item)}</div>
                  <div class="text-xs text-muted">${UI.esc(tx.buyer)} • #${tx.id} • ${UI.esc(tx.date)}</div>
                </div>
                <span class="fw-700 text-sm" style="color:${tx.isFree ? 'var(--green)' : 'var(--espresso)'}">
                  ${tx.isFree ? 'Gratis (Rp 0)' : OverPlate.Store.formatRupiah(tx.total)}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // VIEW: BUKA ANALITIK (Pro unlocked, Basic shows Pro-only prompt)
    const maxFoodSold = Math.max(...baseline.topFoods.map((f) => f.sold), 1);

    if (tier !== 'pro') {
      return `
        <button class="btn btn-outline btn-block mb-12" onclick="OverPlate.Merchant.setAnalyticsView(null)">
          &larr; Tutup Analitik
        </button>

        <div class="lock-card">
          <div class="lock-icon">${UI.icon('sparkle', 24)}</div>
          <h2 style="font-size:18px; font-weight:800; margin-bottom:6px">Fitur Analitik Khusus Paket Pro</h2>
          <p class="text-sm text-muted mb-12" style="max-width:350px; margin:0 auto 16px; line-height:1.5">
            Saat ini Anda menggunakan paket <strong>Basic</strong>. Upgrade ke <strong>Pro Merchant</strong> untuk membuka analisis makanan paling diminati, perbandingan porsi terjual, dan tren konsumen.
          </p>
          <button class="btn btn-accent btn-sm" onclick="OverPlate.App.switchTier('pro')">Upgrade ke Pro Merchant</button>
        </div>
      `;
    }

    return `
      <button class="btn btn-outline btn-block mb-12" onclick="OverPlate.Merchant.setAnalyticsView(null)">
        &larr; Tutup Analitik
      </button>

      <div class="top-header">
        <div>
          <h1 class="header-title">Analitik Makanan</h1>
          <div class="header-subtitle">Insight tren & makanan paling diminati</div>
        </div>
        <span class="badge badge-discount">PRO</span>
      </div>

      <div class="card mb-12" style="border-color:#F0C5A2">
        <div class="text-xs fw-700 text-muted mb-8">MAKANAN PALING DIMINATI & PERBANDINGAN TERJUAL</div>
        ${baseline.topFoods.map((f, idx) => {
          const pct = Math.round((f.sold / maxFoodSold) * 100);
          return `
            <div class="rank-item">
              <div class="rank-head">
                <span>${idx + 1}. ${UI.esc(f.name)}</span>
                <span style="color:${f.up ? 'var(--green)' : 'var(--red)'}">${f.sold} terjual (${f.trend})</span>
              </div>
              <div class="rank-track">
                <div class="rank-bar" style="width:${pct}%; background:${f.up ? 'var(--accent)' : '#C88D6D'}"></div>
              </div>
            </div>
          `;
        }).join('')}

        <div class="grid-responsive cols-2 mt-12" style="gap:10px">
          <div class="card-warm" style="padding:11px">
            <div class="text-xs fw-700" style="color:var(--accent-dark)">Tren Meningkat</div>
            <div class="text-xs text-muted mt-8"><strong>Paket Ayam Geprek</strong> dan <strong>Klepon 4 Rasa</strong> naik paling tinggi pada jam 19:00–20:00 WIB.</div>
          </div>
          <div class="card-warm" style="padding:11px">
            <div class="text-xs fw-700" style="color:var(--espresso)">Perlu Perhatian</div>
            <div class="text-xs text-muted mt-8"><strong>Ketoprak Spesial</strong> turun -4% minggu ini. Pertimbangkan bundling atau diskon lebih awal.</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- AKUN MERCHANT & LANGGANAN ---------- */
  function renderAccount() {
    const UI = OverPlate.App.UI;
    const state = OverPlate.Store.getState();
    const merchant = OverPlate.Store.getActiveMerchant();
    const tier = state.merchantSubscription;
    const plan = OverPlate.SUBSCRIPTION_PLANS[tier];

    return `
      <div class="top-header">
        <div>
          <h1 class="header-title">Akun Toko</h1>
          <div class="header-subtitle">${UI.esc(merchant.name)} • ${UI.esc(merchant.area)}</div>
        </div>
      </div>

      <div class="card mb-12">
        <div class="row-between mb-8">
          <div>
            <div style="font-size:17px; font-weight:800">${UI.esc(merchant.name)}</div>
            <div class="text-xs text-muted">${UI.esc(merchant.address)}</div>
          </div>
          <span class="badge badge-discount">${plan.shortName.toUpperCase()}</span>
        </div>
        <div class="stats-grid mt-12">
          <div class="card-green" style="padding:10px">
            <div class="text-xs text-muted">Pangan Diselamatkan</div>
            <div class="fw-700" style="font-size:16px; color:var(--green-dark)">${merchant.savedKg} kg</div>
          </div>
          <div class="card-warm" style="padding:10px">
            <div class="text-xs text-muted">Total Porsi</div>
            <div class="fw-700" style="font-size:16px; color:var(--accent-dark)">${merchant.savedPortions} Porsi</div>
          </div>
        </div>
      </div>

      <div class="card-dark mb-12">
        <div class="row-between mb-8">
          <span class="badge badge-discount">PAKET LANGGANAN AKTIF</span>
          <span class="text-xs" style="color:rgba(250,247,242,0.75)">${plan.priceLabel}</span>
        </div>
        <div style="font-size:18px; font-weight:800; margin-bottom:6px">${plan.name}</div>
        <ul style="padding-left:18px; font-size:12.5px; color:rgba(250,247,242,0.85); line-height:1.65; margin-bottom:14px">
          ${plan.features.map((f) => `<li>${f}</li>`).join('')}
        </ul>
        <div class="row" style="flex-wrap:wrap">
          ${['free', 'basic', 'pro'].map((t) => `
            <button class="btn btn-sm ${tier === t ? 'btn-accent' : 'btn-secondary'}" onclick="OverPlate.App.switchTier('${t}')">
              ${tier === t ? '✓ ' : 'Pilih '}${t.toUpperCase()}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="text-sm fw-700 mb-8">Navigasi Prototype</div>
        <div class="stack-sm">
          <button class="btn btn-outline btn-block" onclick="OverPlate.App.switchRole('buyer')">
            Beralih ke Mode Buyer (Dimas Pramudya)
          </button>
          <button class="btn btn-danger-soft btn-block" onclick="OverPlate.App.goOnboarding()">
            Keluar ke Layar Pilih Peran
          </button>
        </div>
      </div>
    `;
  }

  /* ---------- NOTIFIKASI MERCHANT ---------- */
  function renderNotifications() {
    const UI = OverPlate.App.UI;
    const notifs = OverPlate.Store.getState().merchantNotifications;
    const unread = notifs.filter((n) => !n.read);

    return `
      <div class="top-header">
        <div class="row">
          <button class="icon-btn" onclick="OverPlate.Merchant.closeSubpage()">&larr;</button>
          <div>
            <h1 class="header-title">Notifikasi Toko</h1>
            <div class="header-subtitle">${unread.length} pesanan/aktivitas belum dibaca</div>
          </div>
        </div>
        ${unread.length > 0 ? `<button class="section-link" onclick="OverPlate.Merchant.markRead()">Tandai Dibaca</button>` : ''}
      </div>

      ${notifs.length === 0 ? `<div class="card empty-state">Belum ada notifikasi.</div>` : `
        <div class="stack-sm">
          ${notifs.map((n) => `
            <div class="card" style="${!n.read ? 'border-left:4px solid var(--accent)' : 'opacity:0.8'}">
              <div class="row-between mb-8">
                <span class="fw-700 text-sm">${UI.esc(n.title)}</span>
                <span class="text-xs text-muted">${UI.esc(n.time)}</span>
              </div>
              <p class="text-xs text-muted" style="line-height:1.5">${UI.esc(n.body)}</p>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  /* ---------- ACTIONS ---------- */
  function toggleOpen() {
    const isOpen = OverPlate.Store.toggleMerchantOpen();
    OverPlate.App.toast(isOpen ? 'Toko dibuka dan menerima pesanan' : 'Toko ditutup sementara', isOpen ? 'success' : 'warn');
    OverPlate.App.renderApp();
  }

  function openPickupModal() {
    const merchant = OverPlate.Store.getActiveMerchant();
    const match = merchant.pickupDefault.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
    const startVal = match ? match[1] : '19:00';
    const endVal = match ? match[2] : '21:00';

    OverPlate.App.openModal(`
      <div class="modal-header">
        <span class="modal-title">Atur Jam Pickup Toko</span>
        <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
      </div>
      <p class="text-xs text-muted mb-12" style="line-height:1.5">
        Tentukan jendela waktu pengambilan makanan surplus oleh pembeli. Jadwal ini juga otomatis menjadi default saat menambah listing baru.
      </p>
      <form id="pickup-form">
        <div class="grid-responsive cols-2" style="gap:10px">
          <div class="form-group">
            <label class="form-label">Jam Mulai</label>
            <input type="time" class="input" id="pickup-start" value="${startVal}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Jam Selesai</label>
            <input type="time" class="input" id="pickup-end" value="${endVal}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Pilihan Cepat</label>
          <div class="chip-row">
            <button type="button" class="chip" onclick="document.getElementById('pickup-start').value='17:00';document.getElementById('pickup-end').value='19:30'">17:00 - 19:30</button>
            <button type="button" class="chip" onclick="document.getElementById('pickup-start').value='19:00';document.getElementById('pickup-end').value='21:00'">19:00 - 21:00</button>
            <button type="button" class="chip" onclick="document.getElementById('pickup-start').value='20:00';document.getElementById('pickup-end').value='22:00'">20:00 - 22:00</button>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block mt-8">Simpan Jam Pickup</button>
      </form>
    `);

    document.getElementById('pickup-form').onsubmit = (e) => {
      e.preventDefault();
      const s = document.getElementById('pickup-start').value;
      const en = document.getElementById('pickup-end').value;
      if (!s || !en) return;
      const formatted = `${s} - ${en} WIB`;
      OverPlate.Store.updateMerchantPickupWindow(formatted);
      OverPlate.App.closeModal();
      OverPlate.App.renderApp();
      OverPlate.App.toast(`Jam pickup diubah menjadi ${formatted}`, 'success');
    };
  }

  function setAnalyticsView(v) {
    uiState.analyticsView = v;
    OverPlate.App.renderApp();
    const content = document.getElementById('app-content');
    if (content) content.scrollTop = 0;
  }

  function setOrderTab(t) { uiState.orderTab = t; OverPlate.App.renderApp(); }
  function goOrdersTab(t) { uiState.orderTab = t; OverPlate.App.setTab('pesanan'); }
  function setListingFilter(f) { uiState.listingFilter = f; OverPlate.App.renderApp(); }
  function setAnalyticsPeriod(p) { uiState.analyticsPeriod = p; OverPlate.App.renderApp(); }

  function updateOrder(id, newStatus) {
    OverPlate.Store.updateOrderStatus(id, newStatus);
    const msgMap = {
      diproses: `Pesanan #${id} diterima & sedang disiapkan`,
      siap_ambil: `Pesanan #${id} ditandai Siap Diambil`,
      selesai: `Pesanan #${id} selesai! Data laporan & analitik otomatis diperbarui.`,
      dibatalkan: `Pesanan #${id} ditolak & stok dikembalikan`
    };
    OverPlate.App.toast(msgMap[newStatus] || 'Status pesanan diperbarui', newStatus === 'dibatalkan' ? 'warn' : 'success');
    OverPlate.App.renderApp();
  }

  function toggleListing(id) {
    OverPlate.Store.toggleListingActive(id);
    OverPlate.App.renderApp();
  }

  function adjustStock(id, delta) {
    OverPlate.Store.adjustListingStock(id, delta);
    OverPlate.App.renderApp();
  }

  function deleteListing(id) {
    OverPlate.Store.deleteListing(id);
    OverPlate.App.toast('Listing berhasil dihapus', 'warn');
    OverPlate.App.renderApp();
  }

  function simulateDownload(format) {
    OverPlate.App.toast(`Laporan penjualan (${format}) berhasil diunduh!`, 'success');
  }

  function markRead() {
    OverPlate.Store.markNotificationsRead('merchant');
    OverPlate.App.renderApp();
  }

  window.OverPlate.Merchant = {
    render,
    clearSubpage,
    openNotifications,
    closeSubpage,
    openListingModal,
    openPickupModal,
    toggleOpen,
    setOrderTab,
    goOrdersTab,
    setListingFilter,
    setAnalyticsPeriod,
    setAnalyticsView,
    updateOrder,
    toggleListing,
    adjustStock,
    deleteListing,
    simulateDownload,
    markRead
  };
})();
