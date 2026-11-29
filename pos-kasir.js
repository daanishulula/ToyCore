/**
 * TOYCORE POS - SISTEM INTERAKTIF KASIR & SCAN BARCODE
 * Mengatur:
 * 1. Tambah/Kurang/Hapus Produk di Keranjang Belanja
 * 2. Hitung Otomatis Total Item, Subtotal, Diskon 10%, dan Total Akhir
 * 3. Filter Kategori Produk & Pencarian Real-Time
 * 4. Pop-up Modal Scan Barcode dengan Peringatan Alat Scanner Fisik
 */

// Ambil data produk yang sama dengan halaman Manajemen Produk.
let masterProdukKasir = ambilDaftarProduk();

// Data Keranjang Belanja Awal (Sesuai Desain Figma: Piala Dunia, Diecast, Iron Man)
let keranjangBelanja = [
  { id: 2, jumlah: 1 },
  { id: 4, jumlah: 1 },
  { id: 6, jumlah: 1 }
];

// Pulihkan keranjang terakhir agar perubahan produk tetap tersambung.
try {
  // Hilangkan barang yang sudah dihapus atau stoknya habis dari contoh awal.
  keranjangBelanja = keranjangBelanja.filter(item => {
    const produk = masterProdukKasir.find(data => Number(data.id) === Number(item.id));
    return produk && Number(produk.stok) > 0;
  });

  const keranjangTersimpan = localStorage.getItem('toycore_keranjang');
  if (keranjangTersimpan !== null) {
    const daftarTersimpan = JSON.parse(keranjangTersimpan);
    if (Array.isArray(daftarTersimpan)) {
      keranjangBelanja = [];
      for (let indeks = 0; indeks < daftarTersimpan.length; indeks += 1) {
        const item = daftarTersimpan[indeks];
        const produk = masterProdukKasir.find(data => Number(data.id) === Number(item.id));
        if (!produk || Number(item.jumlah) <= 0 || Number(produk.stok) <= 0) continue;

        const jumlahAman = Math.min(Number(item.jumlah), Number(produk.stok));
        keranjangBelanja.push({ id: Number(produk.id), jumlah: jumlahAman });
      }
    }
  }
} catch (error) {
  console.warn('Keranjang tersimpan tidak dapat dibaca. Memakai contoh awal.', error);
}

// Format Angka Rupiah
function formatRupiah(angka) {
  return angka.toLocaleString('id-ID');
}

// Membuat kartu produk dari daftar yang diatur pada halaman Produk.
function renderDaftarProdukKasir() {
  const kisiProduk = document.getElementById('kisi-produk-kasir');
  if (!kisiProduk) return;

  let daftarKartu = '';
  for (let indeks = 0; indeks < masterProdukKasir.length; indeks += 1) {
    const produk = masterProdukKasir[indeks];
    const namaAman = amankanTeksProduk(produk.nama);
    const kategoriAman = amankanTeksProduk(produk.kategori);
    const gambarAman = amankanTeksProduk(produk.gambar || 'assets/products/foto-belum-tersedia.svg');
    const idProduk = Number(produk.id);

    daftarKartu += `
      <button type="button" class="kartu-produk-kasir" data-id="${idProduk}" data-nama="${namaAman}" data-kategori="${kategoriAman}" onclick="tambahProdukKeKeranjang(${idProduk})" title="Klik untuk menambahkan ke keranjang">
        <span class="kotak-foto-produk"><img src="${gambarAman}" alt="${namaAman}" onerror="this.onerror=null;this.src='assets/products/foto-belum-tersedia.svg';"></span>
        <span class="judul-produk-kasir">${namaAman}</span>
        <span class="kategori-produk-kasir">${kategoriAman}</span>
        <span class="harga-produk-kasir">Rp ${formatRupiah(Number(produk.harga) || 0)}</span>
        <span class="stok-produk-kasir">Stok: ${Number(produk.stok) || 0}</span>
      </button>
    `;
  }

  if (!daftarKartu) {
    daftarKartu = '<p class="produk-kasir-kosong">Belum ada produk. Tambahkan produk dari menu Produk.</p>';
  }
  kisiProduk.innerHTML = daftarKartu;
}

// Isi tombol simulasi barcode dengan produk yang memang tersedia.
function renderPilihanBarcode() {
  const pilihanBarcode = document.getElementById('pilihan-simulasi-barcode');
  if (!pilihanBarcode) return;

  let daftarTombol = '';
  const jumlahContoh = Math.min(3, masterProdukKasir.length);
  for (let indeks = 0; indeks < jumlahContoh; indeks += 1) {
    const produk = masterProdukKasir[indeks];
    daftarTombol += `
      <button type="button" class="tombol-simulasi-item" onclick="prosesScanBarcodeSimulasi(${Number(produk.id)})">
        <span>${amankanTeksProduk(produk.nama)} (${amankanTeksProduk(produk.barcode || produk.kode)})</span>
        <span>+ Scan</span>
      </button>
    `;
  }
  pilihanBarcode.innerHTML = daftarTombol;
}

// 1. FUNGSI RENDER KERANJANG BELANJA & PERHITUNGAN OTOMATIS
function perbaruiTampilanKeranjang() {
  const wadahDaftar = document.getElementById('wadah-daftar-keranjang');
  const teksTotalItem = document.getElementById('teks-total-item');
  const teksSubtotal = document.getElementById('teks-subtotal');
  const teksDiskon = document.getElementById('teks-diskon');
  const teksTotalAkhir = document.getElementById('teks-total-akhir');
  const tombolBayar = document.getElementById('tombol-ke-pembayaran');

  if (!wadahDaftar) return;

  if (keranjangBelanja.length === 0) {
    wadahDaftar.innerHTML = `
      <div style="text-align: center; padding: 30px 10px; color: #94a3b8;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin: 0 auto 8px auto;">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p style="font-size: 13px; font-weight: 600;">Keranjang Masih Kosong</p>
        <p style="font-size: 11px;">Klik produk di kiri atau scan barcode untuk menambahkan</p>
      </div>
    `;
    if (teksTotalItem) teksTotalItem.textContent = '0';
    if (teksSubtotal) teksSubtotal.textContent = '0';
    if (teksDiskon) teksDiskon.textContent = '0%';
    if (teksTotalAkhir) teksTotalAkhir.textContent = '0';
    localStorage.setItem('toycore_keranjang', '[]');
    localStorage.setItem('toycore_total_bayar', '0');
    localStorage.setItem('toycore_subtotal', '0');
    localStorage.setItem('toycore_ringkasan_items', '[]');
    if (tombolBayar) {
      tombolBayar.style.pointerEvents = 'none';
      tombolBayar.style.opacity = '0.5';
    }
    return;
  }

  if (tombolBayar) {
    tombolBayar.style.pointerEvents = 'auto';
    tombolBayar.style.opacity = '1';
  }

  let totalKuantitas = 0;
  let subtotal = 0;
  let htmlItem = '';

  keranjangBelanja.forEach(itemKeranjang => {
    const dataProduk = masterProdukKasir.find(p => Number(p.id) === Number(itemKeranjang.id));
    if (!dataProduk) return;

    const namaAman = amankanTeksProduk(dataProduk.nama);
    const kategoriAman = amankanTeksProduk(dataProduk.kategori);
    const gambarAman = amankanTeksProduk(dataProduk.gambar || 'assets/products/foto-belum-tersedia.svg');

    totalKuantitas += itemKeranjang.jumlah;
    subtotal += dataProduk.harga * itemKeranjang.jumlah;

    htmlItem += `
      <div class="item-keranjang">
        <div class="foto-item-keranjang">
          <img src="${gambarAman}" alt="${namaAman}" onerror="this.onerror=null;this.src='assets/products/foto-belum-tersedia.svg';">
        </div>
        <div class="detail-item-keranjang">
          <h4>${namaAman}</h4>
          <p>${kategoriAman} &bull; Rp ${formatRupiah(dataProduk.harga)}</p>
        </div>
        <div class="pengatur-kuantitas">
          <button type="button" class="tombol-kurang-qty" onclick="ubahJumlahItem(${dataProduk.id}, -1)" title="Kurang">-</button>
          <span>${itemKeranjang.jumlah}</span>
          <button type="button" class="tombol-tambah-qty" onclick="ubahJumlahItem(${dataProduk.id}, 1)" title="Tambah">+</button>
        </div>
      </div>
    `;
  });

  wadahDaftar.innerHTML = htmlItem;

  // Hitung Diskon 10%
  const persentaseDiskon = 10;
  const nilaiDiskon = subtotal * (persentaseDiskon / 100);
  const totalAkhir = subtotal - nilaiDiskon;

  if (teksTotalItem) teksTotalItem.textContent = totalKuantitas;
  if (teksSubtotal) teksSubtotal.textContent = formatRupiah(subtotal);
  if (teksDiskon) teksDiskon.textContent = `${persentaseDiskon}%`;
  if (teksTotalAkhir) teksTotalAkhir.textContent = formatRupiah(totalAkhir);

  // Simpan ID dan jumlah supaya halaman kasir dapat memulihkan keranjang.
  localStorage.setItem('toycore_keranjang', JSON.stringify(keranjangBelanja));
  localStorage.setItem('toycore_total_bayar', formatRupiah(totalAkhir));
  localStorage.setItem('toycore_subtotal', formatRupiah(subtotal));
  // Buat salinan nama, kategori, harga, dan gambar untuk ringkasan pembayaran.
  const ringkasanItem = [];
  for (let indeks = 0; indeks < keranjangBelanja.length; indeks += 1) {
    const item = keranjangBelanja[indeks];
    const produk = masterProdukKasir.find(data => data.id === item.id);

    // Lewati barang jika ID-nya tidak ditemukan di daftar produk.
    if (!produk) continue;

    ringkasanItem.push({
      id: produk.id,
      nama: produk.nama,
      kategori: produk.kategori,
      harga: produk.harga,
      gambar: produk.gambar,
      jumlah: item.jumlah
    });
  }
  localStorage.setItem('toycore_ringkasan_items', JSON.stringify(ringkasanItem));
}

// 2. FUNGSI TAMBAH ITEM KE KERANJANG (DIPANGGIL SAAT KLIK KARTU PRODUK)
function tambahProdukKeKeranjang(idProduk) {
  const produk = masterProdukKasir.find(data => Number(data.id) === Number(idProduk));
  if (!produk) {
    alert('Produk ini sudah tidak tersedia. Muat ulang halaman kasir.');
    return;
  }

  const adaItem = keranjangBelanja.find(item => Number(item.id) === Number(idProduk));
  const jumlahDiKeranjang = adaItem ? adaItem.jumlah : 0;
  if (jumlahDiKeranjang >= Number(produk.stok)) {
    alert('Stok ' + produk.nama + ' tidak mencukupi.');
    return;
  }

  if (adaItem) {
    adaItem.jumlah += 1;
  } else {
    keranjangBelanja.push({ id: idProduk, jumlah: 1 });
  }
  perbaruiTampilanKeranjang();
  tampilkanNotifikasiMini('Produk ditambahkan ke keranjang!');
}

// 3. FUNGSI UBAH JUMLAH (+1 ATAU -1)
function ubahJumlahItem(idProduk, delta) {
  const item = keranjangBelanja.find(i => Number(i.id) === Number(idProduk));
  if (!item) return;

  const produk = masterProdukKasir.find(data => Number(data.id) === Number(idProduk));
  if (delta > 0 && produk && item.jumlah >= Number(produk.stok)) {
    alert('Stok ' + produk.nama + ' tidak mencukupi.');
    return;
  }

  item.jumlah += delta;
  if (item.jumlah <= 0) {
    keranjangBelanja = keranjangBelanja.filter(i => i.id !== idProduk);
  }
  perbaruiTampilanKeranjang();
}

// 4. FUNGSI HAPUS SEMUA KERANJANG
function kosongkanKeranjang() {
  if (keranjangBelanja.length === 0) return;
  keranjangBelanja = [];
  perbaruiTampilanKeranjang();
  tampilkanNotifikasiMini('Keranjang belanja telah dikosongkan.');
}

// 5. FUNGSI FILTER KATEGORI (LEGO, DIECAST, PUZZLE, BONEKA, SEMUA)
function filterKategoriKasir(kategori) {
  // Update status tombol aktif
  document.querySelectorAll('.tombol-pil-kategori').forEach(btn => {
    btn.classList.remove('tombol-pil-kategori--aktif');
    if (btn.textContent.trim().toLowerCase() === kategori.toLowerCase()) {
      btn.classList.add('tombol-pil-kategori--aktif');
    }
  });

  // Tampilkan atau sembunyikan kartu
  const kartuProduk = document.querySelectorAll('.kartu-produk-kasir');
  kartuProduk.forEach(kartu => {
    const katProduk = kartu.dataset.kategori.toLowerCase();
    const kategoriCari = kategori.toLowerCase();
    const cocokPuzzle = kategoriCari.includes('puzzle') && katProduk.includes('puzzle');
    const cocokAction = kategoriCari.includes('action') && katProduk.includes('action');
    if (kategori === 'Semua' || katProduk.includes(kategoriCari) || cocokPuzzle || cocokAction) {
      kartu.style.display = 'flex';
    } else {
      kartu.style.display = 'none';
    }
  });
}

// 6. FUNGSI PENCARIAN REAL-TIME
function cariProdukKasir() {
  const input = document.getElementById('input-cari-kasir');
  if (!input) return;

  const keyword = input.value.trim().toLowerCase();
  const kartuProduk = document.querySelectorAll('.kartu-produk-kasir');

  kartuProduk.forEach(kartu => {
    const nama = kartu.dataset.nama.toLowerCase();
    const kategori = kartu.dataset.kategori.toLowerCase();

    if (nama.includes(keyword) || kategori.includes(keyword)) {
      kartu.style.display = 'flex';
    } else {
      kartu.style.display = 'none';
    }
  });
}

// 7. FUNGSI MODAL SCAN BARCODE (POP-UP ALAT SCANNER)
function bukaModalBarcode() {
  const modal = document.getElementById('modal-barcode-kasir');
  if (modal) {
    modal.classList.add('latar-modal--tampil');
  }
}

function tutupModalBarcode() {
  const modal = document.getElementById('modal-barcode-kasir');
  if (modal) {
    modal.classList.remove('latar-modal--tampil');
  }
}

// Fungsi Simulasi Scan Barcode
function prosesScanBarcodeSimulasi(idProduk) {
  tambahProdukKeKeranjang(idProduk);
  tutupModalBarcode();
  const produk = masterProdukKasir.find(p => p.id === idProduk);
  if (produk) {
    tampilkanNotifikasiMini(`Barcode terdeteksi: ${produk.nama} (${produk.barcode}) berhasil di-scan!`);
  }
}

// Helper Notifikasi Mini di Layar Kasir
function tampilkanNotifikasiMini(pesan) {
  let toast = document.getElementById('toast-notifikasi-kasir');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notifikasi-kasir';
    toast.className = 'notifikasi-mengambang';
    document.body.appendChild(toast);
  }
  toast.textContent = pesan;
  toast.classList.add('notifikasi-mengambang--tampil');
  setTimeout(() => {
    toast.classList.remove('notifikasi-mengambang--tampil');
  }, 2400);
}

// Inisialisasi Saat Halaman Dimuat
document.addEventListener('DOMContentLoaded', () => {
  renderDaftarProdukKasir();
  renderPilihanBarcode();
  perbaruiTampilanKeranjang();

  const tombolBayar = document.getElementById('tombol-ke-pembayaran');
  if (tombolBayar) {
    tombolBayar.addEventListener('click', kejadian => {
      if (keranjangBelanja.length === 0) {
        kejadian.preventDefault();
        tampilkanNotifikasiMini('Tambahkan produk sebelum melanjutkan pembayaran.');
        return;
      }
      // Awali checkout baru dengan keadaan bersih supaya bank/kembalian lama tidak terbawa.
      localStorage.removeItem('toycore_metode_bayar');
      localStorage.removeItem('toycore_bank');
      localStorage.removeItem('toycore_dibayar');
      localStorage.removeItem('toycore_kembalian');
    });
  }
});
