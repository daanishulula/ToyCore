/**
 * TOYCORE - SCRIPT INTERAKTIF
 * Menangani:
 * 1. Dropdown Kategori (Buka/Tutup & Pilihan Kategori)
 * 2. Pencarian Produk Real-time & Tombol Cari
 * 3. Filter Otomatis dari URL Parameter (Misal: ?cat=lego dari halaman Beranda)
 * 4. Navigasi Tombol Panah Biru (Menampilkan Mainan Tambahan / Halaman 2)
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. DATA SEMUA PRODUK (PRODUK FIGMA + PRODUK TAMBAHAN)
     ========================================================================== */
  const daftarProdukContoh = [
    // --- HALAMAN 1 (PRODUK ASLI FIGMA) ---
    {
      id: 1,
      page: 1,
      title: 'Action Figure Spider-Man',
      category: 'action-figure',
      categoryName: 'Action Figure',
      price: 'Rp 500.000',
      image: 'assets/products/action-spiderman.webp',
      badge: ''
    },
    {
      id: 2,
      page: 1,
      title: 'Action Figure Iron Man',
      category: 'action-figure',
      categoryName: 'Action Figure',
      price: 'Rp 4.000.000',
      image: 'assets/products/action-ironman.jpg',
      badge: ''
    },
    {
      id: 3,
      page: 1,
      title: 'Lego Edisi Piala Dunia',
      category: 'lego',
      categoryName: 'Lego',
      price: 'Rp 6.300.000',
      image: 'assets/products/lego-worldcup.webp',
      badge: ''
    },
    {
      id: 4,
      page: 1,
      title: 'Lego Harry Potter',
      category: 'lego',
      categoryName: 'Lego',
      price: 'Rp 3.500.000',
      image: 'assets/products/lego-hogwarts.jpg',
      badge: ''
    },
    {
      id: 5,
      page: 1,
      title: 'Lego Mario Super Bros',
      category: 'lego',
      categoryName: 'Lego',
      price: 'Rp 1.500.000',
      image: 'assets/products/lego-mario.jpg',
      badge: ''
    },
    {
      id: 6,
      page: 1,
      title: 'Boneka Stitch',
      category: 'boneka',
      categoryName: 'Boneka',
      price: 'Rp 1.500.000',
      image: 'assets/products/boneka-stitch.jpg',
      badge: ''
    },
    {
      id: 7,
      page: 1,
      title: 'Boneka Madong',
      category: 'boneka',
      categoryName: 'Boneka',
      price: 'Rp 85.000',
      image: 'assets/products/foto-belum-tersedia.svg',
      badge: ''
    },

    // --- HALAMAN 2 (MAINAN BARU YANG DITAMBAHKAN) ---
    {
      id: 8,
      page: 2,
      title: 'Hot Wheels Monster Truck',
      category: 'diecast',
      categoryName: 'Diecast Mobil',
      price: 'Rp 95.000',
      image: 'assets/products/hotwheels-monster-truck.png',
      badge: 'Baru'
    },
    {
      id: 9,
      page: 2,
      title: "Rubik's Cube 3x3 Speedcube",
      category: 'puzzle',
      categoryName: 'Edukasi & Puzzle',
      price: 'Rp 45.000',
      image: 'assets/products/rubik-speedcube.webp',
      badge: 'Populer'
    },
    {
      id: 10,
      page: 2,
      title: 'Lego Star Wars Millennium Falcon',
      category: 'lego',
      categoryName: 'Lego',
      price: 'Rp 2.800.000',
      image: 'assets/products/lego-starwars-millennium-falcon.webp',
      badge: 'Eksklusif'
    },
    {
      id: 11,
      page: 2,
      title: 'Boneka Panda Raksasa',
      category: 'boneka',
      categoryName: 'Boneka',
      price: 'Rp 180.000',
      image: 'assets/products/boneka-panda.webp',
      badge: 'Lucu'
    },
    {
      id: 12,
      page: 2,
      title: 'Action Figure Batman Dark Knight',
      category: 'action-figure',
      categoryName: 'Action Figure',
      price: 'Rp 650.000',
      image: 'assets/products/action-batman.webp',
      badge: 'Baru'
    },
    {
      id: 13,
      page: 2,
      title: 'Diecast Lamborghini Huracan',
      category: 'diecast',
      categoryName: 'Diecast Mobil',
      price: 'Rp 150.000',
      image: 'assets/products/diecast-huracan.webp',
      badge: 'Hot'
    },
    {
      id: 14,
      page: 2,
      title: 'Lego Mecha Robot',
      category: 'lego',
      categoryName: 'Lego',
      price: 'Rp 300.000',
      image: 'assets/products/lego-mecha-robot.webp',
      badge: 'Unggulan'
    },
    {
      id: 15,
      page: 2,
      title: 'Wooden Shape Puzzle',
      category: 'puzzle',
      categoryName: 'Edukasi & Puzzle',
      price: 'Rp 25.000',
      image: 'assets/products/wooden-shape-puzzle.webp',
      badge: ''
    }
  ];

  // Katalog membaca data yang sama dengan halaman Produk dan Kasir.
  // Jadi produk baru atau perubahan harga langsung ikut terlihat di katalog.
  const daftarProdukPos = typeof ambilDaftarProduk === 'function' ? ambilDaftarProduk() : [];
  const namaKategoriKatalog = {
    'Lego': { kode: 'lego', nama: 'Lego' },
    'Diecast': { kode: 'diecast', nama: 'Diecast Mobil' },
    'Puzzle': { kode: 'puzzle', nama: 'Edukasi & Puzzle' },
    'Boneka': { kode: 'boneka', nama: 'Boneka' },
    'Action Figure': { kode: 'action-figure', nama: 'Action Figure' },
    'Action & Figure': { kode: 'action-figure', nama: 'Action Figure' }
  };
  const allProducts = daftarProdukPos.length
    ? daftarProdukPos.map(produk => {
      const kategori = namaKategoriKatalog[produk.kategori] || {
        kode: 'lainnya', nama: produk.kategori || 'Mainan'
      };
      return {
        id: produk.id,
        title: String(produk.nama || 'Produk tanpa nama'),
        category: kategori.kode,
        categoryName: kategori.nama,
        price: 'Rp ' + Number(produk.harga || 0).toLocaleString('id-ID'),
        image: produk.gambar || 'assets/products/foto-belum-tersedia.svg',
        badge: ''
      };
    })
    : daftarProdukContoh;

  /* ==========================================================================
     2. LOGIKA UNTUK HALAMAN KATALOG (katalog.html)
     ========================================================================== */
  const catalogContainer = document.getElementById('catalog-products-container');

  if (catalogContainer) {
    // Variabel status
    let currentCategory = 'all'; // 'all', 'lego', 'diecast', 'puzzle', 'boneka', 'action-figure'
    let searchQuery = '';
    let currentPage = 1;
    const productsPerPage = 12;

    // Elemen DOM
    const searchInput = document.getElementById('search-product-input');
    const searchBtn = document.getElementById('search-product-btn');
    const dropdownTrigger = document.getElementById('category-dropdown-trigger');
    const dropdownMenu = document.getElementById('category-dropdown-menu');
    const dropdownLabel = document.getElementById('category-dropdown-label');
    const pageIndicator = document.getElementById('catalog-page-indicator');
    const arrowPreviousBtn = document.getElementById('btn-catalog-previous');
    const arrowNextBtn = document.getElementById('btn-catalog-next');

    // 1. Fungsi Render Kartu Produk
    function renderProducts() {
      // Filter berdasarkan Kategori & Search
      const filtered = allProducts.filter(item => {
        const matchCategory = (currentCategory === 'all') || (item.category === currentCategory);
        const matchSearch = searchQuery === '' || 
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
      });

      const totalHalaman = Math.max(1, Math.ceil(filtered.length / productsPerPage));
      currentPage = Math.min(Math.max(currentPage, 1), totalHalaman);
      const awalProduk = (currentPage - 1) * productsPerPage;
      const produkHalamanIni = filtered.slice(awalProduk, awalProduk + productsPerPage);

      // Jika produk kosong
      if (filtered.length === 0) {
        catalogContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-state__icon">🔍</div>
            <h3 class="empty-state__title">Mainan Tidak Ditemukan</h3>
            <p class="empty-state__text">Tidak ada mainan dengan kata kunci "<strong>${escapeHtml(searchQuery)}</strong>" di kategori ini.</p>
            <button type="button" class="empty-state__btn" id="btn-reset-filter">Tampilkan Semua Mainan</button>
          </div>
        `;
        const resetBtn = document.getElementById('btn-reset-filter');
        if (resetBtn) {
          resetBtn.addEventListener('click', resetAllFilters);
        }
        if (pageIndicator) pageIndicator.style.display = 'none';
        if (arrowPreviousBtn) arrowPreviousBtn.style.display = 'none';
        if (arrowNextBtn) arrowNextBtn.style.display = 'none';
        return;
      }

      // Render Produk ke Grid
      let html = '<div class="catalog-grid">';
      produkHalamanIni.forEach(item => {
        const namaAman = escapeHtml(item.title);
        const kategoriAman = escapeHtml(item.categoryName);
        const gambarAman = escapeHtml(item.image);
        html += `
          <article class="product-card" data-category="${escapeHtml(item.category)}">
            ${item.badge ? `<span class="product-card__badge">${escapeHtml(item.badge)}</span>` : ''}
            <div class="product-card__image-container">
              <img src="${gambarAman}" alt="${namaAman}" class="product-card__image" onerror="this.onerror=null;this.src='assets/products/foto-belum-tersedia.svg';">
            </div>
            <div class="product-card__info">
              <h3 class="product-card__title" title="${namaAman}">${namaAman}</h3>
              <span class="product-card__category">${kategoriAman}</span>
              <span class="product-card__price">${escapeHtml(item.price)}</span>
            </div>
          </article>
        `;
      });
      html += '</div>';

      catalogContainer.innerHTML = html;

      // Tampilkan jumlah hasil serta posisi halaman.
      if (pageIndicator) {
        const akhirProduk = Math.min(awalProduk + productsPerPage, filtered.length);
        pageIndicator.innerHTML = `Menampilkan <strong>${awalProduk + 1}–${akhirProduk}</strong> dari <strong>${filtered.length}</strong> produk · Halaman <strong>${currentPage}</strong> dari <strong>${totalHalaman}</strong>`;
        pageIndicator.style.display = 'block';
      }
      if (arrowPreviousBtn) {
        arrowPreviousBtn.style.display = totalHalaman > 1 ? 'flex' : 'none';
        arrowPreviousBtn.disabled = currentPage <= 1;
      }
      if (arrowNextBtn) {
        arrowNextBtn.style.display = totalHalaman > 1 ? 'flex' : 'none';
        arrowNextBtn.disabled = currentPage >= totalHalaman;
      }
    }

    // 2. Fungsi Reset Filter
    function resetAllFilters() {
      currentCategory = 'all';
      searchQuery = '';
      currentPage = 1;
      if (searchInput) searchInput.value = '';
      if (dropdownLabel) dropdownLabel.textContent = 'Kategori';
      document.querySelectorAll('.category-dropdown-item').forEach(item => {
        item.classList.toggle('active', item.dataset.category === 'all');
      });
      renderProducts();
    }

    // 3. Dropdown Kategori Toggle
    if (dropdownTrigger && dropdownMenu) {
      dropdownTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dropdownMenu.classList.toggle('show');
        dropdownTrigger.setAttribute('aria-expanded', isOpen);
      });

      // Pilihan Item di Dropdown
      document.querySelectorAll('.category-dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          const selectedCat = item.dataset.category;
          const selectedName = item.dataset.label || item.textContent.trim();

          currentCategory = selectedCat;
          currentPage = 1;
          dropdownLabel.textContent = selectedCat === 'all' ? 'Kategori' : selectedName;

          document.querySelectorAll('.category-dropdown-item').forEach(el => el.classList.remove('active'));
          item.classList.add('active');

          dropdownMenu.classList.remove('show');
          dropdownTrigger.setAttribute('aria-expanded', 'false');

          renderProducts();
        });
      });

      // Tutup dropdown jika klik di luar
      document.addEventListener('click', () => {
        dropdownMenu.classList.remove('show');
        dropdownTrigger.setAttribute('aria-expanded', 'false');
      });
    }

    // 4. Pencarian Produk
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        currentPage = 1;
        renderProducts();
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          searchQuery = searchInput.value.trim();
          currentPage = 1;
          renderProducts();
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (searchInput) searchQuery = searchInput.value.trim();
        currentPage = 1;
        renderProducts();
      });
    }

    // 5. Tombol halaman sebelumnya dan berikutnya.
    if (arrowPreviousBtn) {
      arrowPreviousBtn.addEventListener('click', () => {
        if (currentPage <= 1) return;
        currentPage -= 1;
        renderProducts();
        catalogContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    if (arrowNextBtn) {
      arrowNextBtn.addEventListener('click', () => {
        if (currentPage >= Math.ceil(allProducts.filter(item => {
          const cocokKategori = currentCategory === 'all' || item.category === currentCategory;
          const teksCari = (item.title + ' ' + item.categoryName).toLowerCase();
          return cocokKategori && (!searchQuery || teksCari.includes(searchQuery.toLowerCase()));
        }).length / productsPerPage)) return;
        currentPage += 1;
        arrowNextBtn.classList.add('btn-arrow-next--clicked');
        setTimeout(() => arrowNextBtn.classList.remove('btn-arrow-next--clicked'), 300);
        renderProducts();
        catalogContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    // 6. Cek URL Parameter (Misal dibuka dari link Kategori Beranda: ?cat=lego)
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get('cat');
    const kataPencarianURL = urlParams.get('q');
    const halamanURL = Number(urlParams.get('page'));
    if (Number.isInteger(halamanURL) && halamanURL > 0) currentPage = halamanURL;

    // Jika halaman dibuka dari kolom pencarian beranda, tampilkan kata yang dicari.
    if (kataPencarianURL && searchInput) {
      searchQuery = kataPencarianURL.trim();
      searchInput.value = searchQuery;
    }

    const kategoriTersedia = ['all', 'lego', 'diecast', 'puzzle', 'boneka', 'action-figure'];
    if (catParam && kategoriTersedia.includes(catParam)) {
      currentCategory = catParam;
      const targetItem = document.querySelector(`.category-dropdown-item[data-category="${catParam}"]`);
      if (targetItem) {
        dropdownLabel.textContent = targetItem.dataset.label || targetItem.textContent.trim();
        document.querySelectorAll('.category-dropdown-item').forEach(el => el.classList.remove('active'));
        targetItem.classList.add('active');
      }
    }

    // Render Awal
    renderProducts();
  }

  /* ==========================================================================
     3. LOGIKA UNTUK SLIDER PRODUK UNGGULAN DI BERANDA (index.html)
     ========================================================================== */
  const homeSlider = document.querySelector('.product-slider-list');
  const homeSliderNextBtn = document.querySelector('.product-slider-row .btn-arrow-next');

  if (homeSlider && homeSliderNextBtn) {
    homeSliderNextBtn.addEventListener('click', () => {
      // Scroll horizontal 240px ke kanan, atau balik ke awal jika sudah di ujung
      const maxScroll = homeSlider.scrollWidth - homeSlider.clientWidth;
      if (homeSlider.scrollLeft >= maxScroll - 10) {
        homeSlider.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        homeSlider.scrollBy({ left: 240, behavior: 'smooth' });
      }
    });
  }

});

// Helper Escape HTML sederhana
function escapeHtml(string) {
  const entityMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return String(string).replace(/[&<>"']/g, s => entityMap[s]);
}
