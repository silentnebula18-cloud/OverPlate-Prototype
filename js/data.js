/* ==========================================================================
   OverPlate — Initial Mockup Data (Source of Truth for Reset Data)
   ========================================================================== */
window.OverPlate = window.OverPlate || {};

window.OverPlate.SAMPLE_PHOTOS = [
  {
    label: 'Kue Tradisional / Klepon',
    url: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Ayam Geprek / Nasi',
    url: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Roti & Croissant',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Mie & Pasta',
    url: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Salad & Snack Sehat',
    url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Tanpa Foto (Placeholder)',
    url: ''
  }
];

window.OverPlate.CATEGORIES = [
  'Makanan Berat',
  'Roti & Pastry',
  'Mie & Pasta',
  'Snack'
];

window.OverPlate.AREAS = [
  'Semua Lokasi',
  'Tembalang',
  'Banyumanik',
  'Pedalangan'
];

window.OverPlate.SUBSCRIPTION_PLANS = {
  free: {
    id: 'free',
    name: 'Free Merchant',
    shortName: 'Free',
    price: 0,
    priceLabel: 'Rp 0 / bulan',
    tagline: 'Cocok untuk mulai jualan makanan surplus harian (komisi 5% transaksi berbayar, 0% gratis).',
    features: [
      'Kelola Listing Surplus (Dijual & Gratis)',
      'Kelola Pesanan & Verifikasi PIN Ambil',
      'Notifikasi Pesanan Masuk'
    ]
  },
  basic: {
    id: 'basic',
    name: 'Basic Merchant',
    shortName: 'Basic',
    price: 50000,
    priceLabel: 'Rp 50.000 / bulan',
    tagline: 'Pantau omzet dan rekap transaksi toko secara otomatis (komisi 5% transaksi berbayar).',
    features: [
      'Semua fitur paket Free',
      'Laporan Penjualan Otomatis (Hari/Minggu/Bulan)',
      'Daftar Transaksi Lengkap & Unduh Laporan'
    ]
  },
  pro: {
    id: 'pro',
    name: 'Pro Merchant',
    shortName: 'Pro',
    price: 100000,
    priceLabel: 'Rp 100.000 / bulan',
    tagline: 'Maksimalkan penjualan dengan analisis makanan & tren konsumen (komisi 5% transaksi berbayar).',
    features: [
      'Semua fitur paket Basic',
      'Analisis Makanan Paling Diminati',
      'Perbandingan Terjual & Tren Periode'
    ]
  }
};

window.OverPlate.INITIAL_DATA = {
  activeMerchantId: 'm-dapur-lestari',
  merchantSubscription: 'pro', // 'free' | 'basic' | 'pro'

  merchants: [
    {
      id: 'm-dapur-lestari',
      name: 'Dapur Lestari',
      area: 'Tembalang',
      address: 'Jl. Banjarsari No. 14, Tembalang, Semarang',
      distanceKm: 0.15,
      rating: 4.9,
      isOpen: true,
      pickupDefault: '19:00 - 21:00 WIB',
      phone: '0812-3456-7890',
      savedKg: 18,
      savedPortions: 31
    },
    {
      id: 'm-roti-hangat',
      name: 'Roti Hangat Tembalang',
      area: 'Tembalang',
      address: 'Jl. Tirto Agung, Tembalang, Semarang',
      distanceKm: 0.35,
      rating: 4.8,
      isOpen: true,
      pickupDefault: '19:30 - 21:30 WIB'
    },
    {
      id: 'm-warung-bu-rini',
      name: 'Warung Bu Rini',
      area: 'Pedalangan',
      address: 'Jl. Prof. Soedarto, Pedalangan, Semarang',
      distanceKm: 0.55,
      rating: 4.7,
      isOpen: true,
      pickupDefault: '18:30 - 20:30 WIB'
    },
    {
      id: 'm-kedai-senja',
      name: 'Kedai Pasta Senja',
      area: 'Banyumanik',
      address: 'Jl. Ngesrep Timur, Banyumanik, Semarang',
      distanceKm: 1.4,
      rating: 4.8,
      isOpen: true,
      pickupDefault: '20:00 - 22:00 WIB'
    }
  ],

  listings: [
    {
      id: 'l-1',
      merchantId: 'm-dapur-lestari',
      title: 'Klepon Varian 4 Rasa',
      category: 'Roti & Pastry',
      description: 'Klepon hangat isi gula aren, cokelat, keju, dan pandan. Baru dibuat sore ini, masih sangat lembut dan layak konsumsi.',
      type: 'paid',
      originalPrice: 20000,
      price: 10000,
      stock: 5,
      pickupWindow: '19:00 - 21:00 WIB',
      bestBefore: 'Hari ini, 23:00 WIB',
      allergens: 'Kelapa, tepung ketan, susu (varian keju)',
      image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: true
    },
    {
      id: 'l-2',
      merchantId: 'm-dapur-lestari',
      title: 'Paket Ayam Geprek Sambal Bawang',
      category: 'Makanan Berat',
      description: 'Nasi putih hangat + ayam geprek crispy + lalapan. Surplus katering siang, dibagikan gratis agar tidak terbuang.',
      type: 'free',
      originalPrice: 18000,
      price: 0,
      stock: 4,
      pickupWindow: '19:00 - 21:00 WIB',
      bestBefore: 'Hari ini, 22:30 WIB',
      allergens: 'Cabai, bawang putih, tepung terigu',
      image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-3',
      merchantId: 'm-dapur-lestari',
      title: 'Ketoprak Spesial Tahu Telur',
      category: 'Makanan Berat',
      description: 'Lontong, tahu goreng, bihun, tauge segar, dan bumbu kacang gurih lengkap dengan kerupuk.',
      type: 'paid',
      originalPrice: 18000,
      price: 10000,
      stock: 4,
      pickupWindow: '19:00 - 21:00 WIB',
      bestBefore: 'Hari ini, 22:00 WIB',
      allergens: 'Kacang tanah, kedelai, telur',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-4',
      merchantId: 'm-dapur-lestari',
      title: 'Salad Buah Segar Cup 350ml',
      category: 'Snack',
      description: 'Potongan apel, melon, anggur, dan jelly dengan saus yogurt madu serta parutan keju cheddar.',
      type: 'paid',
      originalPrice: 22000,
      price: 12000,
      stock: 3,
      pickupWindow: '18:30 - 21:00 WIB',
      bestBefore: 'Besok, 09:00 WIB (simpan kulkas)',
      allergens: 'Susu, yogurt, keju',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-5',
      merchantId: 'm-roti-hangat',
      title: 'Mystery Box Croissant & Roti Sobek',
      category: 'Roti & Pastry',
      description: 'Berisi 3 pcs aneka croissant & roti sobek panggang hari ini dari etalase sore Roti Hangat.',
      type: 'paid',
      originalPrice: 35000,
      price: 15000,
      stock: 6,
      pickupWindow: '19:30 - 21:30 WIB',
      bestBefore: 'Besok, 18:00 WIB',
      allergens: 'Gluten, mentega, telur',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-6',
      merchantId: 'm-roti-hangat',
      title: 'Donat Kentang Gula Halus (Isi 3)',
      category: 'Roti & Pastry',
      description: 'Donat kentang empuk surplus produksi siang. Gratis untuk diambil mandiri di kasir.',
      type: 'free',
      originalPrice: 15000,
      price: 0,
      stock: 3,
      pickupWindow: '19:30 - 21:00 WIB',
      bestBefore: 'Besok, 10:00 WIB',
      allergens: 'Gluten, telur, susu',
      image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-7',
      merchantId: 'm-warung-bu-rini',
      title: 'Mie Goreng Jawa Spesial',
      category: 'Mie & Pasta',
      description: 'Mie goreng bumbu kemiri dengan suwiran ayam, kol, dan acar segar.',
      type: 'paid',
      originalPrice: 17000,
      price: 9000,
      stock: 5,
      pickupWindow: '18:30 - 20:30 WIB',
      bestBefore: 'Hari ini, 22:30 WIB',
      allergens: 'Gluten, telur, kecap kedelai',
      image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    },
    {
      id: 'l-8',
      merchantId: 'm-kedai-senja',
      title: 'Spaghetti Aglio Olio Smoked Beef',
      category: 'Mie & Pasta',
      description: 'Pasta al dente tumis bawang putih, olive oil, smoked beef, dan parsley.',
      type: 'paid',
      originalPrice: 32000,
      price: 16000,
      stock: 3,
      pickupWindow: '20:00 - 22:00 WIB',
      bestBefore: 'Hari ini, 23:30 WIB',
      allergens: 'Gluten, bawang putih',
      image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=600&q=80',
      active: true,
      featured: false
    }
  ],

  buyerProfile: {
    name: 'Dimas Pramudya',
    email: 'dimas.pramudya@students.undip.ac.id',
    locationLabel: 'Kos',
    area: 'Tembalang',
    address: 'Jl. Banjarsari Selatan, Tembalang',
    radiusKm: 3,
    liveLocationEnabled: false,
    favoriteFoodIds: ['l-1', 'l-5'],
    favoriteMerchantIds: ['m-dapur-lestari', 'm-warung-bu-rini'],
    favoriteCategories: ['Makanan Berat', 'Roti & Pastry'],
    notifPrefs: {
      newListing: true,
      favMerchant: true,
      stockBack: true,
      orderStatus: true
    }
  },

  orders: [
    {
      id: 'OP-5841',
      listingId: 'l-1',
      listingTitle: 'Klepon Varian 4 Rasa',
      listingImage: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80',
      merchantId: 'm-dapur-lestari',
      merchantName: 'Dapur Lestari',
      buyerName: 'Siti Nurhaliza',
      isCurrentBuyer: false,
      qty: 1,
      unitPrice: 10000,
      totalPrice: 10000,
      isFree: false,
      paymentMethod: 'QRIS',
      status: 'masuk', // masuk | diproses | siap_ambil | selesai | dibatalkan
      pickupWindow: '19:00 - 21:00 WIB',
      pin: '4821',
      createdAt: 'Baru saja'
    },
    {
      id: 'OP-5842',
      listingId: 'l-2',
      listingTitle: 'Paket Ayam Geprek Sambal Bawang',
      listingImage: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
      merchantId: 'm-dapur-lestari',
      merchantName: 'Dapur Lestari',
      buyerName: 'Bima Arya',
      isCurrentBuyer: false,
      qty: 1,
      unitPrice: 0,
      totalPrice: 0,
      isFree: true,
      paymentMethod: 'Gratis (Tanpa Pembayaran)',
      status: 'masuk',
      pickupWindow: '19:00 - 21:00 WIB',
      pin: '3194',
      createdAt: '5 menit lalu'
    },
    {
      id: 'OP-5839',
      listingId: 'l-1',
      listingTitle: 'Klepon Varian 4 Rasa',
      listingImage: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80',
      merchantId: 'm-dapur-lestari',
      merchantName: 'Dapur Lestari',
      buyerName: 'Dimas Pramudya',
      isCurrentBuyer: true,
      qty: 2,
      unitPrice: 10000,
      totalPrice: 20000,
      isFree: false,
      paymentMethod: 'QRIS',
      status: 'siap_ambil',
      pickupWindow: '19:00 - 21:00 WIB',
      pin: '7729',
      createdAt: '18 menit lalu'
    },
    {
      id: 'OP-5810',
      listingId: 'l-2',
      listingTitle: 'Paket Ayam Geprek Sambal Bawang',
      listingImage: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
      merchantId: 'm-dapur-lestari',
      merchantName: 'Dapur Lestari',
      buyerName: 'Dimas Pramudya',
      isCurrentBuyer: true,
      qty: 1,
      unitPrice: 0,
      totalPrice: 0,
      isFree: true,
      paymentMethod: 'Gratis (Tanpa Pembayaran)',
      status: 'selesai',
      pickupWindow: 'Kemarin, 19:30 WIB',
      pin: '6102',
      createdAt: 'Kemarin'
    },
    {
      id: 'OP-5798',
      listingId: 'l-7',
      listingTitle: 'Mie Goreng Jawa Spesial',
      listingImage: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80',
      merchantId: 'm-warung-bu-rini',
      merchantName: 'Warung Bu Rini',
      buyerName: 'Dimas Pramudya',
      isCurrentBuyer: true,
      qty: 2,
      unitPrice: 9000,
      totalPrice: 18000,
      isFree: false,
      paymentMethod: 'Dompet Digital',
      status: 'dibatalkan',
      pickupWindow: '2 hari lalu',
      pin: '9041',
      createdAt: '2 hari lalu'
    }
  ],

  buyerNotifications: [
    {
      id: 'bn-1',
      title: 'Pesanan Siap Diambil!',
      body: '2x Klepon Varian 4 Rasa di Dapur Lestari sudah siap. Tunjukkan PIN 7729 saat mengambil.',
      time: '12 menit lalu',
      read: false
    },
    {
      id: 'bn-2',
      title: 'Surplus Gratis di Dekat Kosmu',
      body: 'Dapur Lestari (150m) baru saja menambahkan Paket Ayam Geprek GRATIS (4 porsi).',
      time: '35 menit lalu',
      read: false
    },
    {
      id: 'bn-3',
      title: 'Kategori Favorit Tersedia',
      body: 'Roti Hangat Tembalang mengunggah Mystery Box Croissant diskon 57%.',
      time: '1 jam lalu',
      read: true
    }
  ],

  merchantNotifications: [
    {
      id: 'mn-1',
      title: 'Pesanan Baru #OP-5841',
      body: 'Siti Nurhaliza memesan 1x Klepon Varian 4 Rasa (Lunas QRIS Rp 10.000).',
      time: 'Baru saja',
      read: false
    },
    {
      id: 'mn-2',
      title: 'Klaim Gratis #OP-5842',
      body: 'Bima Arya mengklaim 1x Paket Ayam Geprek Sambal Bawang (Gratis).',
      time: '5 menit lalu',
      read: false
    }
  ],

  // Baseline analytics for Dapur Lestari (live completed orders add on top of this)
  analyticsBaseline: {
    hari: {
      revenue: 320000,
      transactions: 14,
      soldPortions: 18,
      freePortions: 4,
      series: [
        { label: '16:00', value: 40 },
        { label: '17:00', value: 65 },
        { label: '18:00', value: 90 },
        { label: '19:00', value: 125 }
      ]
    },
    minggu: {
      revenue: 1180000,
      transactions: 36,
      soldPortions: 48,
      freePortions: 8,
      series: [
        { label: 'Sen', value: 140 },
        { label: 'Sel', value: 165 },
        { label: 'Rab', value: 130 },
        { label: 'Kam', value: 195 },
        { label: 'Jum', value: 240 },
        { label: 'Sab', value: 310 }
      ]
    },
    bulan: {
      revenue: 2500000,
      transactions: 85,
      soldPortions: 110,
      freePortions: 10,
      series: [
        { label: 'Mgg 1', value: 520 },
        { label: 'Mgg 2', value: 610 },
        { label: 'Mgg 3', value: 780 },
        { label: 'Mgg 4', value: 590 }
      ]
    },
    topFoods: [
      { name: 'Paket Ayam Geprek', sold: 45, trend: '+18%', up: true, category: 'Makanan Berat' },
      { name: 'Klepon Varian 4 Rasa', sold: 32, trend: '+12%', up: true, category: 'Roti & Pastry' },
      { name: 'Salad Buah Segar Cup', sold: 18, trend: '+6%', up: true, category: 'Snack' },
      { name: 'Ketoprak Spesial', sold: 15, trend: '-4%', up: false, category: 'Makanan Berat' }
    ],
    recentTransactions: [
      { id: 'OP-5835', buyer: 'Rani Kusuma', item: '2x Klepon Varian 4 Rasa', qty: 2, total: 20000, date: 'Hari ini, 18:45', isFree: false },
      { id: 'OP-5831', buyer: 'Fajar Nugroho', item: '3x Ketoprak Spesial', qty: 3, total: 30000, date: 'Hari ini, 18:10', isFree: false },
      { id: 'OP-5828', buyer: 'Yayasan Berbagi', item: '4x Paket Ayam Geprek', qty: 4, total: 0, date: 'Kemarin, 20:15', isFree: true },
      { id: 'OP-5820', buyer: 'Nadia Putri', item: '2x Salad Buah Segar Cup', qty: 2, total: 24000, date: 'Kemarin, 19:40', isFree: false }
    ]
  }
};
