/* ==========================================================================
   OverPlate — App Controller, Onboarding, Navigation, UI Helpers & Reset Data
   ========================================================================== */
window.OverPlate = window.OverPlate || {};

(function () {
  const navState = {
    screen: 'onboarding', // 'onboarding' | 'app'
    onboardingStep: 1,    // 1: Role (Buyer/Merchant), 2: Merchant Tier
    role: 'buyer',        // 'buyer' | 'merchant'
    tab: 'beranda'
  };

  /* ---------- SHARED UI HELPERS ---------- */
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function icon(name, size) {
    const s = size || 20;
    const paths = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      orders: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
      heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      heartFill: '<path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>',
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
      pin: '<path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
      listing: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h7M7 17h4"/>',
      chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
      lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
      sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
      phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
      desktop: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
      store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v11H3z"/><path d="M9 20v-6h6v6"/>',
      bag: '<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
      food: '<path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M12 7v3"/><path d="M9 20h6"/>'
    };
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`;
  }

  function foodFallbackHtml() {
    return `
      <div class="food-img-fallback">
        ${icon('food', 26)}
        <span>Foto tidak tersedia</span>
      </div>
    `;
  }

  function foodImage(url, alt) {
    if (!url) return foodFallbackHtml();
    return `<img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" onerror="this.parentElement.innerHTML=OverPlate.App.UI.foodFallbackHtml()" />`;
  }

  /* ---------- ONBOARDING FLOW ---------- */
  function renderOnboarding() {
    const root = document.getElementById('onboarding-root');
    const step = navState.onboardingStep;

    let bodyHtml = '';

    if (step === 1) {
      bodyHtml = `
        <h1 class="onboarding-title">Masuk Sebagai Siapa?</h1>
        <p class="onboarding-subtitle">
          Pilih peran untuk mencoba alur prototype. Data Buyer & Merchant saling terhubung secara langsung.
        </p>
        <div class="choice-grid">
          <button class="choice-card" onclick="OverPlate.App.pickRole('buyer')">
            <div class="choice-card-icon">${icon('bag', 22)}</div>
            <h3>Buyer (Pembeli)</h3>
            <p>Cari makanan surplus terdekat, filter harga/gratis, pesan & dapatkan PIN ambil.</p>
          </button>
          <button class="choice-card" onclick="OverPlate.App.pickRole('merchant')">
            <div class="choice-card-icon">${icon('store', 22)}</div>
            <h3>Merchant (Mitra)</h3>
            <p>Kelola listing surplus Dapur Lestari, proses pesanan, serta lihat laporan & analitik.</p>
          </button>
        </div>
      `;
    } else if (step === 2) {
      const plans = Object.values(OverPlate.SUBSCRIPTION_PLANS);
      bodyHtml = `
        <h1 class="onboarding-title">Pilih Paket Subscription Merchant</h1>
        <p class="onboarding-subtitle">
          Pilih tingkat langganan untuk melihat perbedaan akses fitur di tab <strong>Laporan</strong>. Anda juga bisa berpindah paket kapan saja di dalam app.
        </p>
        <div class="choice-grid cols-3">
          ${plans.map((p) => `
            <button class="choice-card tier-choice-card" onclick="OverPlate.App.pickTier('${p.id}')">
              <div class="tier-choice-left">
                <div class="tier-choice-header">
                  <h3>${p.name}</h3>
                  <span class="tier-choice-price">${p.priceLabel}</span>
                </div>
                <p>${p.tagline}</p>
                <ul class="tier-feature-list">
                  ${p.features.map((f) => `<li>${f}</li>`).join('')}
                </ul>
              </div>
              <span class="badge ${p.id === 'pro' ? 'badge-discount' : 'badge-warm'}">Pilih &rarr;</span>
            </button>
          `).join('')}
        </div>
        <div class="onboarding-footer">
          <button class="btn btn-outline btn-sm" onclick="OverPlate.App.setOnboardingStep(1)">&larr; Kembali Pilih Peran</button>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="onboarding-card">
        <div class="onboarding-logo">
          <div class="onboarding-logo-icon">${icon('food', 22)}</div>
          <div>
            <div class="row" style="gap:7px">
              <span class="onboarding-logo-text">OverPlate</span>
              <span class="onboarding-logo-badge">Front-End Prototype</span>
            </div>
            <div class="text-xs text-muted">Surplus Food Marketplace • Tembalang, Semarang</div>
          </div>
        </div>

        <div class="onboarding-steps-indicator">
          <span class="step-dot ${step === 1 ? 'active' : 'done'}"></span>
          <span class="step-dot ${step === 2 ? 'active' : ''}"></span>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  /* ---------- NAVIGATION CONFIG ---------- */
  function getNavItems() {
    const state = OverPlate.Store.getState();
    if (navState.role === 'buyer') {
      const activeOrders = state.orders.filter((o) => o.isCurrentBuyer && ['masuk', 'diproses', 'siap_ambil'].includes(o.status)).length;
      return [
        { id: 'beranda', label: 'Beranda', icon: 'home' },
        { id: 'eksplorasi', label: 'Eksplorasi', icon: 'search' },
        { id: 'pesanan', label: 'Pesanan', icon: 'orders', badge: activeOrders },
        { id: 'favorit', label: 'Favorit', icon: 'heart' },
        { id: 'akun', label: 'Akun', icon: 'user' }
      ];
    }

    const incomingOrders = state.orders.filter((o) => o.merchantId === state.activeMerchantId && o.status === 'masuk').length;
    return [
      { id: 'beranda', label: 'Beranda', icon: 'home' },
      { id: 'pesanan', label: 'Pesanan', icon: 'orders', badge: incomingOrders },
      { id: 'listing', label: 'Listing', icon: 'listing' },
      { id: 'analitik', label: 'Laporan', icon: 'chart' },
      { id: 'akun', label: 'Akun', icon: 'user' }
    ];
  }

  /* ---------- RENDER MAIN APP ---------- */
  function renderApp() {
    const protoBar = document.getElementById('proto-bar');
    const onboardingRoot = document.getElementById('onboarding-root');
    const appShell = document.getElementById('app-shell');

    if (navState.screen === 'onboarding') {
      protoBar.classList.add('hidden');
      appShell.classList.add('hidden');
      onboardingRoot.classList.remove('hidden');
      renderOnboarding();
      return;
    }

    protoBar.classList.remove('hidden');
    onboardingRoot.classList.add('hidden');
    appShell.classList.remove('hidden');

    syncProtoBar();
    renderNavigation();

    const content = document.getElementById('app-content');
    if (navState.role === 'buyer') {
      content.innerHTML = OverPlate.Buyer.render(navState.tab);
    } else {
      content.innerHTML = OverPlate.Merchant.render(navState.tab);
    }
  }

  function syncProtoBar() {
    const state = OverPlate.Store.getState();
    document.querySelectorAll('.proto-pill[data-role]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === navState.role);
    });

    const tierGroup = document.getElementById('proto-tier-group');
    if (navState.role === 'merchant') {
      tierGroup.classList.remove('hidden');
      document.querySelectorAll('.proto-pill[data-tier]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tier === state.merchantSubscription);
      });
    } else {
      tierGroup.classList.add('hidden');
    }
  }

  function renderNavigation() {
    const items = getNavItems();

    // Mobile Bottom Nav
    const bottomNav = document.getElementById('bottom-nav');
    bottomNav.innerHTML = items.map((item) => `
      <button class="nav-item ${navState.tab === item.id ? 'active' : ''}" onclick="OverPlate.App.setTab('${item.id}')">
        ${icon(item.icon, 20)}
        <span>${item.label}</span>
        ${item.badge > 0 ? `<span class="nav-badge">${item.badge}</span>` : ''}
      </button>
    `).join('');
  }

  /* ---------- TRANSITIONS & CONTROLS ---------- */
  function setOnboardingStep(step) {
    navState.onboardingStep = step;
    renderApp();
  }

  function pickRole(role) {
    navState.role = role;
    navState.tab = 'beranda';
    OverPlate.Buyer.clearSubpage();
    OverPlate.Merchant.clearSubpage();
    if (role === 'merchant') {
      navState.onboardingStep = 2;
    } else {
      navState.screen = 'app';
    }
    renderApp();
  }

  function pickTier(tier) {
    OverPlate.Store.setSubscription(tier);
    navState.screen = 'app';
    navState.tab = 'beranda';
    renderApp();
    toast(`Masuk sebagai Merchant (Paket ${tier.toUpperCase()})`, 'success');
  }

  function goOnboarding() {
    navState.screen = 'onboarding';
    navState.onboardingStep = 1;
    OverPlate.Buyer.clearSubpage();
    OverPlate.Merchant.clearSubpage();
    renderApp();
  }

  function switchRole(role) {
    navState.role = role;
    navState.tab = 'beranda';
    navState.screen = 'app';
    OverPlate.Buyer.clearSubpage();
    OverPlate.Merchant.clearSubpage();
    renderApp();
    toast(role === 'buyer' ? 'Beralih ke tampilan Buyer' : 'Beralih ke tampilan Merchant (Dapur Lestari)');
  }

  function switchTier(tier) {
    OverPlate.Store.setSubscription(tier);
    renderApp();
    toast(`Paket Merchant diubah ke ${tier.toUpperCase()}`, 'success');
  }

  function setTab(tab) {
    navState.tab = tab;
    OverPlate.Buyer.clearSubpage();
    OverPlate.Merchant.clearSubpage();
    renderApp();
    const content = document.getElementById('app-content');
    if (content) content.scrollTop = 0;
  }

  /* ---------- MODAL & TOAST ---------- */
  function openModal(html) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-sheet">${html}</div>`;
    root.classList.remove('hidden');
    root.onclick = (e) => {
      if (e.target === root) closeModal();
    };
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  function toast(message, type) {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function confirmResetData() {
    openModal(`
      <div class="modal-header">
        <span class="modal-title">Reset Data Prototype?</span>
        <button class="icon-btn" onclick="OverPlate.App.closeModal()">&times;</button>
      </div>
      <p class="text-sm text-muted mb-12" style="line-height:1.55">
        Tindakan ini akan <strong>mengembalikan seluruh data ke kondisi awal mockup</strong> (bukan menghapus semua data menjadi kosong). Listing baru, perubahan stok, pesanan, dan favorit yang baru Anda coba akan kembali ke state semula.
      </p>
      <div class="row">
        <button class="btn btn-outline btn-block" onclick="OverPlate.App.closeModal()">Batal</button>
        <button class="btn btn-accent btn-block" onclick="OverPlate.App.executeResetData()">Ya, Reset ke Awal</button>
      </div>
    `);
  }

  function executeResetData() {
    OverPlate.Store.resetData();
    closeModal();
    renderApp();
    toast('Data prototype berhasil dikembalikan ke kondisi awal!', 'success');
  }

  /* ---------- INIT ---------- */
  window.OverPlate.App = {
    UI: { esc, icon, foodImage, foodFallbackHtml },
    renderApp,
    setOnboardingStep,
    pickRole,
    pickTier,
    goOnboarding,
    switchRole,
    switchTier,
    setTab,
    openModal,
    closeModal,
    toast,
    confirmResetData,
    executeResetData
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderApp();
  });
})();
