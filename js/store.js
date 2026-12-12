/* ==========================================================================
   OverPlate — Shared State Store (localStorage synced between Buyer & Merchant)
   ========================================================================== */
window.OverPlate = window.OverPlate || {};

(function () {
  const STORAGE_KEY = 'overplate_prototype_state_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      // Fallback to initial data if localStorage is unavailable
    }
    return clone(window.OverPlate.INITIAL_DATA);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors in private mode
    }
  }

  function getState() {
    return state;
  }

  function resetData() {
    state = clone(window.OverPlate.INITIAL_DATA);
    saveState();
    return state;
  }

  function getMerchant(merchantId) {
    return state.merchants.find((m) => m.id === merchantId) || state.merchants[0];
  }

  function getActiveMerchant() {
    return getMerchant(state.activeMerchantId);
  }

  function getListing(listingId) {
    return state.listings.find((l) => l.id === listingId);
  }

  function setSubscription(tier) {
    if (['free', 'basic', 'pro'].includes(tier)) {
      state.merchantSubscription = tier;
      saveState();
    }
  }

  function toggleMerchantOpen() {
    const m = getActiveMerchant();
    m.isOpen = !m.isOpen;
    saveState();
    return m.isOpen;
  }

  function updateMerchantPickupWindow(pickupWindow) {
    const m = getActiveMerchant();
    m.pickupDefault = pickupWindow;
    saveState();
    return m.pickupDefault;
  }

  function createListing(payload) {
    const merchant = getActiveMerchant();
    const newListing = {
      id: 'l-' + Date.now(),
      merchantId: merchant.id,
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim() || 'Makanan surplus segar layak konsumsi.',
      type: payload.type,
      originalPrice: Number(payload.originalPrice) || 0,
      price: payload.type === 'free' ? 0 : (Number(payload.price) || 0),
      stock: Math.max(1, Number(payload.stock) || 1),
      pickupWindow: payload.pickupWindow || merchant.pickupDefault,
      bestBefore: payload.bestBefore || 'Hari ini, 23:00 WIB',
      allergens: payload.allergens.trim() || 'Tidak ada informasi alergi khusus',
      image: payload.image || '',
      active: true,
      featured: false
    };

    state.listings.unshift(newListing);

    // Notify buyer if relevant (favorite merchant, favorite category, or nearby)
    const prefs = state.buyerProfile.notifPrefs;
    const isFavMerchant = state.buyerProfile.favoriteMerchantIds.includes(merchant.id);
    const isFavCat = state.buyerProfile.favoriteCategories.includes(newListing.category);
    if (prefs.newListing || (prefs.favMerchant && isFavMerchant)) {
      const priceText = newListing.type === 'free' ? 'GRATIS' : formatRupiah(newListing.price);
      state.buyerNotifications.unshift({
        id: 'bn-' + Date.now(),
        title: isFavMerchant ? 'Listing Baru dari Toko Favorit!' : (isFavCat ? 'Kategori Favorit Tersedia!' : 'Surplus Baru di Dekatmu!'),
        body: `${merchant.name} baru mengunggah ${newListing.title} (${priceText}, ${newListing.stock} porsi).`,
        time: 'Baru saja',
        read: false
      });
    }

    saveState();
    return newListing;
  }

  function updateListing(id, payload) {
    const idx = state.listings.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const prev = state.listings[idx];
    const updated = Object.assign({}, prev, {
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim(),
      type: payload.type,
      originalPrice: Number(payload.originalPrice) || 0,
      price: payload.type === 'free' ? 0 : (Number(payload.price) || 0),
      stock: Math.max(0, Number(payload.stock) || 0),
      pickupWindow: payload.pickupWindow,
      bestBefore: payload.bestBefore,
      allergens: payload.allergens.trim(),
      image: payload.image !== undefined ? payload.image : prev.image
    });
    state.listings[idx] = updated;
    saveState();
    return updated;
  }

  function deleteListing(id) {
    state.listings = state.listings.filter((l) => l.id !== id);
    saveState();
  }

  function toggleListingActive(id) {
    const item = getListing(id);
    if (!item) return;
    item.active = !item.active;
    saveState();
  }

  function adjustListingStock(id, delta) {
    const item = getListing(id);
    if (!item) return;
    const prevStock = item.stock;
    item.stock = Math.max(0, item.stock + delta);
    if (prevStock === 0 && item.stock > 0 && state.buyerProfile.notifPrefs.stockBack) {
      state.buyerNotifications.unshift({
        id: 'bn-' + Date.now(),
        title: 'Stok Tersedia Kembali!',
        body: `${item.title} kembali tersedia (${item.stock} porsi). Segera pesan sebelum habis.`,
        time: 'Baru saja',
        read: false
      });
    }
    saveState();
  }

  function placeOrder({ listingId, qty, paymentMethod }) {
    const listing = getListing(listingId);
    if (!listing || listing.stock < qty) {
      return { error: 'Stok makanan tidak mencukupi.' };
    }
    const merchant = getMerchant(listing.merchantId);
    listing.stock -= qty;

    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const isFree = listing.type === 'free';
    const totalPrice = isFree ? 0 : listing.price * qty;

    const order = {
      id: 'OP-' + Math.floor(5900 + Math.random() * 900),
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.image,
      merchantId: merchant.id,
      merchantName: merchant.name,
      buyerName: state.buyerProfile.name,
      isCurrentBuyer: true,
      qty: qty,
      unitPrice: listing.price,
      totalPrice: totalPrice,
      isFree: isFree,
      paymentMethod: isFree ? 'Gratis (Tanpa Pembayaran)' : paymentMethod,
      status: 'masuk',
      pickupWindow: listing.pickupWindow,
      pin: pin,
      createdAt: 'Baru saja'
    };

    state.orders.unshift(order);

    // Notify merchant if it's the active merchant
    if (merchant.id === state.activeMerchantId) {
      state.merchantNotifications.unshift({
        id: 'mn-' + Date.now(),
        title: (isFree ? 'Klaim Gratis ' : 'Pesanan Baru ') + '#' + order.id,
        body: `${order.buyerName} memesan ${qty}x ${listing.title} (${isFree ? 'Gratis' : formatRupiah(totalPrice)}).`,
        time: 'Baru saja',
        read: false
      });
    }

    // Notify buyer
    state.buyerNotifications.unshift({
      id: 'bn-' + Date.now(),
      title: 'Pesanan Berhasil Dibuat',
      body: `Pesanan ${qty}x ${listing.title} di ${merchant.name} menunggu konfirmasi merchant. PIN Ambil: ${pin}.`,
      time: 'Baru saja',
      read: false
    });

    saveState();
    return { order };
  }

  function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return null;
    const prevStatus = order.status;
    order.status = newStatus;

    // Restore stock if rejected/cancelled
    if (newStatus === 'dibatalkan' && prevStatus !== 'dibatalkan') {
      const listing = getListing(order.listingId);
      if (listing) listing.stock += order.qty;
    }

    // If completed for active merchant, update analytics & transactions live!
    if (newStatus === 'selesai' && prevStatus !== 'selesai' && order.merchantId === state.activeMerchantId) {
      ['hari', 'minggu', 'bulan'].forEach((p) => {
        const b = state.analyticsBaseline[p];
        b.revenue += order.totalPrice;
        b.transactions += 1;
        if (order.isFree) {
          b.freePortions += order.qty;
        } else {
          b.soldPortions += order.qty;
        }
      });

      const activeMerchant = getActiveMerchant();
      activeMerchant.savedPortions += order.qty;
      activeMerchant.savedKg = Number((activeMerchant.savedKg + order.qty * 0.45).toFixed(1));

      // Update topFoods ranking
      const existingFood = state.analyticsBaseline.topFoods.find(
        (f) => f.name.toLowerCase() === order.listingTitle.toLowerCase()
      );
      if (existingFood) {
        existingFood.sold += order.qty;
      } else {
        const listing = getListing(order.listingId);
        state.analyticsBaseline.topFoods.push({
          name: order.listingTitle,
          sold: order.qty,
          trend: '+100%',
          up: true,
          category: listing ? listing.category : 'Makanan Berat'
        });
      }
      state.analyticsBaseline.topFoods.sort((a, b) => b.sold - a.sold);

      state.analyticsBaseline.recentTransactions.unshift({
        id: order.id,
        buyer: order.buyerName,
        item: `${order.qty}x ${order.listingTitle}`,
        qty: order.qty,
        total: order.totalPrice,
        date: 'Baru saja',
        isFree: order.isFree
      });
    }

    // Notify buyer if this order belongs to current buyer
    if (order.isCurrentBuyer && state.buyerProfile.notifPrefs.orderStatus) {
      const statusMessages = {
        diproses: `Pesanan #${order.id} (${order.listingTitle}) diterima dan sedang disiapkan oleh ${order.merchantName}.`,
        siap_ambil: `Pesanan #${order.id} siap diambil di ${order.merchantName}! Tunjukkan PIN ${order.pin}.`,
        selesai: `Pesanan #${order.id} telah selesai diambil. Terima kasih ikut mengurangi food waste!`,
        dibatalkan: `Maaf, pesanan #${order.id} (${order.listingTitle}) ditolak/dibatalkan oleh ${order.merchantName}.`
      };
      if (statusMessages[newStatus]) {
        state.buyerNotifications.unshift({
          id: 'bn-' + Date.now(),
          title: 'Update Status Pesanan #' + order.id,
          body: statusMessages[newStatus],
          time: 'Baru saja',
          read: false
        });
      }
    }

    saveState();
    return order;
  }

  function toggleFavoriteFood(listingId) {
    const arr = state.buyerProfile.favoriteFoodIds;
    const idx = arr.indexOf(listingId);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(listingId);
    saveState();
    return idx === -1;
  }

  function toggleFavoriteMerchant(merchantId) {
    const arr = state.buyerProfile.favoriteMerchantIds;
    const idx = arr.indexOf(merchantId);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(merchantId);
    saveState();
    return idx === -1;
  }

  function toggleFavoriteCategory(category) {
    const arr = state.buyerProfile.favoriteCategories;
    const idx = arr.indexOf(category);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(category);
    saveState();
  }

  function updateBuyerProfile(updates) {
    Object.assign(state.buyerProfile, updates);
    saveState();
  }

  function markNotificationsRead(role) {
    const list = role === 'merchant' ? state.merchantNotifications : state.buyerNotifications;
    list.forEach((n) => { n.read = true; });
    saveState();
  }

  function formatRupiah(num) {
    if (!num || num === 0) return 'Rp 0';
    return 'Rp ' + Number(num).toLocaleString('id-ID');
  }

  window.OverPlate.Store = {
    getState,
    saveState,
    resetData,
    getMerchant,
    getActiveMerchant,
    getListing,
    setSubscription,
    toggleMerchantOpen,
    updateMerchantPickupWindow,
    createListing,
    updateListing,
    deleteListing,
    toggleListingActive,
    adjustListingStock,
    placeOrder,
    updateOrderStatus,
    toggleFavoriteFood,
    toggleFavoriteMerchant,
    toggleFavoriteCategory,
    updateBuyerProfile,
    markNotificationsRead,
    formatRupiah
  };
})();
