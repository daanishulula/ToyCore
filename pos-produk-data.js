/*
 * Data bersama untuk halaman Produk dan Kasir.
 * Produk dan transaksi disimpan di browser dengan localStorage.
 */

const KUNCI_DAFTAR_PRODUK = 'toycore_produk';
// Versi foto dinaikkan supaya browser memperbarui foto lama yang tersimpan.
const KUNCI_MIGRASI_PRODUK = 'toycore_produk_seed_v7_foto_produk';

// Foto yang cocok dipilih berdasarkan kode/nama; sisanya memakai penanda netral.
const FOTO_PRODUK = {
  Lego: 'assets/products/foto-belum-tersedia.svg',
  Puzzle: 'assets/products/foto-belum-tersedia.svg',
  Diecast: 'assets/products/foto-belum-tersedia.svg',
  'Action Figure': 'assets/products/foto-belum-tersedia.svg',
  Boneka: 'assets/products/foto-belum-tersedia.svg'
};

const FOTO_PRODUK_KODE = {
  'E-0001': 'assets/products/lego-mecha-robot.webp',
  'E-0002': 'assets/products/wooden-shape-puzzle.webp',
  'E-0003': 'assets/products/diecast-huracan.webp',
  'E-0004': 'assets/products/action-spiderman.webp',
  'E-0005': 'assets/products/lego-hogwarts.jpg',
  'E-0006': 'assets/products/lego-worldcup.webp',
  'E-0007': 'assets/products/boneka-stitch.jpg',
  'E-0008': 'assets/products/boneka-nailong.jpg',
  'E-0009': 'assets/products/action-ironman.jpg',
  'E-0010': 'assets/products/lego-mario.jpg',
  'E-0011': 'assets/products/balok-susun-warna.jpg',
  'E-0012': 'assets/products/puzzle-hewan-kayu.jpg',
  'E-0013': 'assets/products/puzzle-peta-indonesia.jpg',
  'E-0014': 'assets/products/puzzle-angka-1-20.jpg',
  'E-0015': 'assets/products/puzzle-3d-istana.jpeg',
  'E-0016': 'assets/products/puzzle-transportasi.jpg',
  'E-0017': 'assets/products/puzzle-tata-surya.webp',
  'E-0018': 'assets/products/puzzle-huruf-alfabet.webp',
  'E-0019': 'assets/products/diecast-mobil-balap-mini.jpg',
  'E-0020': 'assets/products/diecast-bus-siku.png',
  'E-0021': 'assets/products/diecast-truk-pemadam-mini.jpg',
  'E-0022': 'assets/products/diecast-offroad-jeep.webp',
  'E-0023': 'assets/products/diecast-train-3-gerbong.jpg',
  'E-0024': 'assets/products/diecast-mobil-klasik.jpg',
  'E-0025': 'assets/products/diecast-pesawat-mini.jpg',
  'E-0026': 'assets/products/diecast-kapal-penjelajah.jpg',
  'E-0027': 'assets/products/action-robot-penjaga-galaksi.jpg',
  'E-0028': 'assets/products/action-ksatria-naga.webp',
  'E-0029': 'assets/products/action-pahlawan-super-biru.jpeg',
  'E-0030': 'assets/products/action-dino-penjelajah.jpeg',
  'E-0031': 'assets/products/action-ranger-penyelamat.jpg',
  'E-0032': 'assets/products/action-ninja-bayangan.jpg',
  'E-0033': 'assets/products/action-astronaut-mini.jpg',
  'E-0034': 'assets/products/action-rover-mars.jpeg',
  'E-0035': 'assets/products/boneka-beruang-cokelat.webp',
  'E-0036': 'assets/products/boneka-kelinci-putih.jpg',
  'E-0037': 'assets/products/boneka-kucing-abu.jpg',
  'E-0038': 'assets/products/boneka-panda.webp',
  'E-0039': 'assets/products/boneka-dinosaurus.jpg',
  'E-0040': 'assets/products/boneka-penguin.jpg',
  'E-0041': 'assets/products/boneka-anak-anjing.jpeg',
  'E-0042': 'assets/products/boneka-beruang-besar.jpeg',
  'E-0043': 'assets/products/lego-kota-mini-60380.png',
  'E-0044': 'assets/products/lego-pirate-ship-70413.jpg',
  'E-0045': 'assets/products/lego-family-house.jpg',
  'E-0046': 'assets/products/lego-truk-konstruksi-60478.png',
  'E-0047': 'assets/products/lego-taman-bunga-41425.jpg',
  'E-0048': 'assets/products/lego-fire-station-60414.jpg',
  'E-0049': 'assets/products/lego-passenger-airplane-60367.jpg',
  'E-0050': 'assets/products/lego-kebun-binatang-6157.jpg'
};

function pilihGambarProduk(produk) {
  const kode = String(produk.kode || '').toUpperCase();
  if (FOTO_PRODUK_KODE[kode]) return FOTO_PRODUK_KODE[kode];

  // Pencarian berdasarkan nama membantu produk tetap mendapat foto jika kodenya berubah.
  const nama = String(produk.nama || '').trim().toLowerCase();
  const fotoNama = {
    'lego mecha robot': 'assets/products/lego-mecha-robot.webp',
    'puzzle geometri': 'assets/products/wooden-shape-puzzle.webp',
    'diecast mobil': 'assets/products/diecast-huracan.webp',
    'action figure spider-man': 'assets/products/action-spiderman.webp',
    'lego harry potter hogwarts castle': 'assets/products/lego-hogwarts.jpg',
    'lego harry potter': 'assets/products/lego-hogwarts.jpg',
    'lego piala dunia': 'assets/products/lego-worldcup.webp',
    'boneka stitch': 'assets/products/boneka-stitch.jpg',
    'boneka nailong': 'assets/products/boneka-nailong.jpg',
    'action figure iron man': 'assets/products/action-ironman.jpg',
    'lego mario bros': 'assets/products/lego-mario.jpg',
    'balok susun warna': 'assets/products/balok-susun-warna.jpg',
    'puzzle hewan kayu': 'assets/products/puzzle-hewan-kayu.jpg',
    'puzzle peta indonesia': 'assets/products/puzzle-peta-indonesia.jpg',
    'puzzle angka 1–20': 'assets/products/puzzle-angka-1-20.jpg',
    'puzzle angka 1-20': 'assets/products/puzzle-angka-1-20.jpg',
    'puzzle 3d istana': 'assets/products/puzzle-3d-istana.jpeg',
    'puzzle transportasi': 'assets/products/puzzle-transportasi.jpg',
    'puzzle tata surya': 'assets/products/puzzle-tata-surya.webp',
    'puzzle huruf alfabet': 'assets/products/puzzle-huruf-alfabet.webp',
    'mobil balap mini': 'assets/products/diecast-mobil-balap-mini.jpg',
    'bus kota mini': 'assets/products/diecast-bus-siku.png',
    'truk pemadam mini': 'assets/products/diecast-truk-pemadam-mini.jpg',
    'mobil off-road mini': 'assets/products/diecast-offroad-jeep.webp',
    'kereta mini 3 gerbong': 'assets/products/diecast-train-3-gerbong.jpg',
    'mobil klasik mini': 'assets/products/diecast-mobil-klasik.jpg',
    'pesawat mini': 'assets/products/diecast-pesawat-mini.jpg',
    'kapal penjelajah mini': 'assets/products/diecast-kapal-penjelajah.jpg',
    'robot penjaga galaksi': 'assets/products/action-robot-penjaga-galaksi.jpg',
    'ksatria naga': 'assets/products/action-ksatria-naga.webp',
    'pahlawan super biru': 'assets/products/action-pahlawan-super-biru.jpeg',
    'dino penjelajah': 'assets/products/action-dino-penjelajah.jpeg',
    'ranger penyelamat': 'assets/products/action-ranger-penyelamat.jpg',
    'ninja bayangan': 'assets/products/action-ninja-bayangan.jpg',
    'astronaut mini': 'assets/products/action-astronaut-mini.jpg',
    'robot penjelajah mars': 'assets/products/action-rover-mars.jpeg',
    'boneka beruang cokelat': 'assets/products/boneka-beruang-cokelat.webp',
    'boneka kelinci putih': 'assets/products/boneka-kelinci-putih.jpg',
    'boneka kucing abu': 'assets/products/boneka-kucing-abu.jpg',
    'boneka panda mini': 'assets/products/boneka-panda.webp',
    'boneka dinosaurus': 'assets/products/boneka-dinosaurus.jpg',
    'boneka penguin': 'assets/products/boneka-penguin.jpg',
    'boneka anak anjing': 'assets/products/boneka-anak-anjing.jpeg',
    'boneka beruang besar': 'assets/products/boneka-beruang-besar.jpeg',
    'lego kota mini': 'assets/products/lego-kota-mini-60380.png',
    'lego kapal bajak laut': 'assets/products/lego-pirate-ship-70413.jpg',
    'lego rumah keluarga': 'assets/products/lego-family-house.jpg',
    'lego truk konstruksi': 'assets/products/lego-truk-konstruksi-60478.png',
    'lego taman bunga': 'assets/products/lego-taman-bunga-41425.jpg',
    'lego stasiun pemadam': 'assets/products/lego-fire-station-60414.jpg',
    'lego pesawat penumpang': 'assets/products/lego-passenger-airplane-60367.jpg',
    'lego kebun binatang': 'assets/products/lego-kebun-binatang-6157.jpg',
    'hot wheels monster truck': 'assets/products/hotwheels-monster-truck.png',
    'diecast lamborghini huracan': 'assets/products/diecast-huracan.webp',
    'lego star wars millennium falcon': 'assets/products/lego-starwars-millennium-falcon.webp',
    'boneka panda raksasa': 'assets/products/boneka-panda.webp',
    "rubik's cube 3x3 speedcube": 'assets/products/rubik-speedcube.webp',
    'action figure batman dark knight': 'assets/products/action-batman.webp',
    'wooden shape puzzle': 'assets/products/wooden-shape-puzzle.webp'
  };
  return fotoNama[nama] || FOTO_PRODUK[produk.kategori] || 'assets/products/foto-belum-tersedia.svg';
}
// Data contoh berisi 50 jenis mainan agar katalog langsung dapat dipakai.
function buatDaftarProdukAwal() {
  const data = [
    [1, 'E-0001', 'Lego Mecha Robot', 'Lego', 300000, 25, 6, '8991001001'],
    [10, 'E-0002', 'Puzzle Geometri', 'Puzzle', 20000, 10, 3, '8991001010'],
    [4, 'E-0003', 'Diecast Mobil', 'Diecast', 200000, 17, 6, '8991001004'],
    [9, 'E-0004', 'Action Figure Spider-Man', 'Action Figure', 500000, 7, 6, '8991001009'],
    [3, 'E-0005', 'Lego Harry Potter Hogwarts Castle', 'Lego', 3300000, 7, 9, '8991001003'],
    [2, 'E-0006', 'Lego Piala Dunia', 'Lego', 6300000, 20, 9, '8991001002'],
    [5, 'E-0007', 'Boneka Stitch', 'Boneka', 1300000, 12, 3, '8991001005'],
    [8, 'E-0008', 'Boneka Nailong', 'Boneka', 300000, 8, 3, '8991001008'],
    [6, 'E-0009', 'Action Figure Iron Man', 'Action Figure', 4300000, 9, 9, '8991001006'],
    [7, 'E-0010', 'Lego Mario Bros', 'Lego', 1500000, 15, 6, '8991001007'],
    [11, 'E-0011', 'Balok Susun Warna', 'Puzzle', 85000, 18, 3, '8991001011'],
    [12, 'E-0012', 'Puzzle Hewan Kayu', 'Puzzle', 65000, 14, 3, '8991001012'],
    [13, 'E-0013', 'Puzzle Peta Indonesia', 'Puzzle', 95000, 11, 6, '8991001013'],
    [14, 'E-0014', 'Puzzle Angka 1–20', 'Puzzle', 45000, 22, 3, '8991001014'],
    [15, 'E-0015', 'Puzzle 3D Istana', 'Puzzle', 175000, 8, 9, '8991001015'],
    [16, 'E-0016', 'Puzzle Transportasi', 'Puzzle', 55000, 16, 3, '8991001016'],
    [17, 'E-0017', 'Puzzle Tata Surya', 'Puzzle', 125000, 10, 6, '8991001017'],
    [18, 'E-0018', 'Puzzle Huruf Alfabet', 'Puzzle', 50000, 19, 3, '8991001018'],
    [19, 'E-0019', 'Mobil Balap Mini', 'Diecast', 75000, 24, 3, '8991001019'],
    [20, 'E-0020', 'Bus Kota Mini', 'Diecast', 95000, 13, 3, '8991001020'],
    [21, 'E-0021', 'Truk Pemadam Mini', 'Diecast', 120000, 10, 3, '8991001021'],
    [22, 'E-0022', 'Mobil Off-Road Mini', 'Diecast', 135000, 9, 6, '8991001022'],
    [23, 'E-0023', 'Kereta Mini 3 Gerbong', 'Diecast', 180000, 7, 6, '8991001023'],
    [24, 'E-0024', 'Mobil Klasik Mini', 'Diecast', 150000, 12, 6, '8991001024'],
    [25, 'E-0025', 'Pesawat Mini', 'Diecast', 110000, 15, 3, '8991001025'],
    [26, 'E-0026', 'Kapal Penjelajah Mini', 'Diecast', 140000, 6, 6, '8991001026'],
    [27, 'E-0027', 'Robot Penjaga Galaksi', 'Action Figure', 275000, 8, 6, '8991001027'],
    [28, 'E-0028', 'Ksatria Naga', 'Action Figure', 225000, 10, 6, '8991001028'],
    [29, 'E-0029', 'Pahlawan Super Biru', 'Action Figure', 190000, 12, 6, '8991001029'],
    [30, 'E-0030', 'Dino Penjelajah', 'Action Figure', 160000, 14, 3, '8991001030'],
    [31, 'E-0031', 'Ranger Penyelamat', 'Action Figure', 245000, 7, 9, '8991001031'],
    [32, 'E-0032', 'Ninja Bayangan', 'Action Figure', 210000, 9, 9, '8991001032'],
    [33, 'E-0033', 'Astronaut Mini', 'Action Figure', 175000, 11, 6, '8991001033'],
    [34, 'E-0034', 'Robot Penjelajah Mars', 'Action Figure', 320000, 5, 9, '8991001034'],
    [35, 'E-0035', 'Boneka Beruang Cokelat', 'Boneka', 175000, 16, 3, '8991001035'],
    [36, 'E-0036', 'Boneka Kelinci Putih', 'Boneka', 155000, 13, 3, '8991001036'],
    [37, 'E-0037', 'Boneka Kucing Abu', 'Boneka', 165000, 12, 3, '8991001037'],
    [38, 'E-0038', 'Boneka Panda Mini', 'Boneka', 145000, 18, 3, '8991001038'],
    [39, 'E-0039', 'Boneka Dinosaurus', 'Boneka', 195000, 9, 3, '8991001039'],
    [40, 'E-0040', 'Boneka Penguin', 'Boneka', 135000, 10, 3, '8991001040'],
    [41, 'E-0041', 'Boneka Anak Anjing', 'Boneka', 185000, 8, 3, '8991001041'],
    [42, 'E-0042', 'Boneka Beruang Besar', 'Boneka', 350000, 6, 3, '8991001042'],
    [43, 'E-0043', 'Lego Kota Mini', 'Lego', 450000, 9, 6, '8991001043'],
    [44, 'E-0044', 'Lego Kapal Bajak Laut', 'Lego', 890000, 5, 9, '8991001044'],
    [45, 'E-0045', 'Lego Rumah Keluarga', 'Lego', 520000, 8, 6, '8991001045'],
    [46, 'E-0046', 'Lego Truk Konstruksi', 'Lego', 680000, 7, 6, '8991001046'],
    [47, 'E-0047', 'Lego Taman Bunga', 'Lego', 390000, 12, 6, '8991001047'],
    [48, 'E-0048', 'Lego Stasiun Pemadam', 'Lego', 740000, 4, 6, '8991001048'],
    [49, 'E-0049', 'Lego Pesawat Penumpang', 'Lego', 990000, 6, 9, '8991001049'],
    [50, 'E-0050', 'Lego Kebun Binatang', 'Lego', 610000, 10, 6, '8991001050']
  ];

  return data.map(function (baris) {
    const kategori = baris[3];
    return {
      id: baris[0],
      kode: baris[1],
      nama: baris[2],
      kategori: kategori,
      harga: baris[4],
      stok: baris[5],
      usia: baris[6],
      gambar: pilihGambarProduk({ kode: baris[1], nama: baris[2], kategori: kategori }),
      barcode: baris[7]
    };
  });
}

// Membaca daftar produk. Data contoh baru digabungkan satu kali dengan data lama.
function ambilDaftarProduk() {
  const teksProduk = localStorage.getItem(KUNCI_DAFTAR_PRODUK);
  let daftarProduk;

  if (!teksProduk) {
    daftarProduk = buatDaftarProdukAwal();
    simpanDaftarProduk(daftarProduk);
    localStorage.setItem(KUNCI_MIGRASI_PRODUK, 'selesai');
    return daftarProduk;
  }

  try {
    daftarProduk = JSON.parse(teksProduk);
    if (!Array.isArray(daftarProduk)) throw new Error('Data produk bukan daftar.');
  } catch (error) {
    console.warn('Data produk lama tidak dapat dibaca. Memakai data contoh.', error);
    daftarProduk = buatDaftarProdukAwal();
    simpanDaftarProduk(daftarProduk);
    localStorage.setItem(KUNCI_MIGRASI_PRODUK, 'selesai');
    return daftarProduk;
  }

  if (localStorage.getItem(KUNCI_MIGRASI_PRODUK) !== 'selesai') {
    const contoh = buatDaftarProdukAwal();
    const idYangAda = new Set(daftarProduk.map(produk => String(produk.id)));

    contoh.forEach(function (produkContoh) {
      const produkLama = daftarProduk.find(produk =>
        String(produk.kode || '').toLowerCase() === produkContoh.kode.toLowerCase()
      );

      if (produkLama) {
        // Produk contoh E-0001 sampai E-0050 memakai foto katalog yang sudah dicocokkan.
        // Foto unggahan untuk produk lain tetap dipertahankan.
        const kodeProdukContoh = String(produkLama.kode || '').toUpperCase();
        if (FOTO_PRODUK_KODE[kodeProdukContoh]) {
          produkLama.gambar = FOTO_PRODUK_KODE[kodeProdukContoh];
        } else if (!produkLama.gambar || /(?:\.svg(?:[?#].*)?$|^data:image\/svg\+xml)/i.test(produkLama.gambar)) {
          produkLama.gambar = pilihGambarProduk(produkLama);
        }
        if (produkLama.kode === 'E-0005' && /^lego harry potter$/i.test(produkLama.nama || '')) {
          produkLama.nama = produkContoh.nama;
        }
        if (!produkLama.usia) produkLama.usia = produkContoh.usia;
        if (produkLama.kategori === 'Action & Figure') produkLama.kategori = 'Action Figure';
        return;
      }

      const produkBaru = Object.assign({}, produkContoh);
      if (idYangAda.has(String(produkBaru.id))) produkBaru.id = buatIdProdukBaru(daftarProduk);
      daftarProduk.push(produkBaru);
      idYangAda.add(String(produkBaru.id));
    });

    daftarProduk.forEach(function (produk) {
      if (!produk.usia) produk.usia = 3;
      if (produk.kategori === 'Action & Figure') produk.kategori = 'Action Figure';
    });
    simpanDaftarProduk(daftarProduk);
    localStorage.setItem(KUNCI_MIGRASI_PRODUK, 'selesai');
  }

  return daftarProduk;
}

// Menyimpan daftar supaya perubahan terlihat pada halaman Produk dan Kasir.
function simpanDaftarProduk(daftarProduk) {
  localStorage.setItem(KUNCI_DAFTAR_PRODUK, JSON.stringify(daftarProduk));
}

// Mengurangi stok satu kali dan mengosongkan keranjang setelah pembayaran berhasil.
function kurangiStokProdukDariKeranjang(idTransaksi) {
  const nomorTransaksi = idTransaksi || localStorage.getItem('toycore_transaksi_id') || 'Trx-00008';
  const transaksiTerakhir = localStorage.getItem('toycore_stok_transaksi_terakhir');
  if (transaksiTerakhir === nomorTransaksi) return;

  let keranjang = [];
  try {
    keranjang = JSON.parse(localStorage.getItem('toycore_keranjang') || '[]');
    if (!Array.isArray(keranjang)) keranjang = [];
  } catch (error) {
    console.warn('Keranjang tidak dapat dibaca; stok tidak diubah.', error);
    return;
  }

  const daftarProduk = ambilDaftarProduk();
  keranjang.forEach(function (item) {
    const produk = daftarProduk.find(data => Number(data.id) === Number(item.id));
    if (!produk) return;
    const stokLama = Number(produk.stok) || 0;
    const jumlahDibeli = Number(item.jumlah) || 0;
    produk.stok = Math.max(0, stokLama - jumlahDibeli);
  });

  try {
    simpanDaftarProduk(daftarProduk);
    localStorage.setItem('toycore_stok_transaksi_terakhir', nomorTransaksi);
    localStorage.setItem('toycore_keranjang', '[]');
  } catch (error) {
    console.warn('Stok tidak dapat disimpan. Periksa ruang penyimpanan browser.', error);
  }
}

// Membuat kode berikutnya, misalnya E-0051.
function buatKodeProdukBaru(daftarProduk) {
  let nomorTerbesar = 0;
  daftarProduk.forEach(function (produk) {
    const nomorKode = Number(String(produk.kode || '').replace(/[^0-9]/g, '')) || 0;
    if (nomorKode > nomorTerbesar) nomorTerbesar = nomorKode;
  });
  return 'E-' + String(nomorTerbesar + 1).padStart(4, '0');
}

// Membuat ID angka yang belum dipakai.
function buatIdProdukBaru(daftarProduk) {
  let idTerbesar = 0;
  daftarProduk.forEach(function (produk) {
    const idProduk = Number(produk.id) || 0;
    if (idProduk > idTerbesar) idTerbesar = idProduk;
  });
  return idTerbesar + 1;
}

function formatRupiahProduk(angka) {
  return Number(angka || 0).toLocaleString('id-ID');
}

function amankanTeksProduk(teks) {
  return String(teks).replace(/[&<>"']/g, karakter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[karakter]);
}

// Simpan transaksi baru, nomor struk terakhir, lalu siapkan nomor transaksi berikutnya.
function simpanTransaksiBerhasil() {
  const kunciRiwayat = 'toycore_riwayat_transaksi';
  const angkaRupiah = nilai => Number(String(nilai || '').replace(/[^0-9]/g, '')) || 0;
  let keranjang = [];
  let riwayat = [];

  try {
    keranjang = JSON.parse(localStorage.getItem('toycore_keranjang') || '[]');
    if (!Array.isArray(keranjang)) keranjang = [];
  } catch (error) {
    console.warn('Keranjang tidak dapat dibaca. Transaksi tidak disimpan.', error);
    return null;
  }

  try {
    riwayat = JSON.parse(localStorage.getItem(kunciRiwayat) || '[]');
    if (!Array.isArray(riwayat)) riwayat = [];
  } catch (error) {
    console.warn('Riwayat lama tidak terbaca. Riwayat baru akan dibuat.', error);
    riwayat = [];
  }

  // Buat rincian transaksi dari keranjang agar data lama yang tertinggal tidak ikut tercatat.
  const daftarProduk = ambilDaftarProduk();
  const barang = [];
  let subtotal = 0;
  for (const item of keranjang) {
    const produk = daftarProduk.find(data => Number(data.id) === Number(item.id));
    const jumlah = Number(item.jumlah) || 0;
    if (!produk || jumlah <= 0) {
      console.warn('Ada produk keranjang yang tidak valid. Transaksi tidak disimpan.');
      return null;
    }
    const harga = Number(produk.harga) || 0;
    subtotal += harga * jumlah;
    barang.push({
      id: produk.id,
      nama: produk.nama,
      kategori: produk.kategori,
      harga: harga,
      gambar: produk.gambar || '',
      jumlah: jumlah
    });
  }

  if (barang.length === 0 || subtotal <= 0) return null;

  // Gunakan diskon 10% yang sama dengan halaman Kasir.
  const total = Math.round(subtotal * 0.9);
  const metodeTersimpan = localStorage.getItem('toycore_metode_bayar') || 'Tunai';
  const metode = ['Tunai', 'Debit', 'QRIS'].includes(metodeTersimpan) ? metodeTersimpan : 'Tunai';
  const uangTunai = angkaRupiah(localStorage.getItem('toycore_dibayar'));
  const dibayar = metode === 'Tunai' ? uangTunai : total;
  if (dibayar < total) return null;

  const kembalian = metode === 'Tunai' ? dibayar - total : 0;
  const bank = metode === 'Debit' ? (localStorage.getItem('toycore_bank') || 'BCA') : '';

  // Jika nomor lama masih tersimpan, cari nomor berikutnya yang belum pernah dipakai.
  const cocokNomor = String(localStorage.getItem('toycore_transaksi_id') || 'Trx-00008').match(/^(.*?)(\d+)$/);
  const awalanNomor = cocokNomor ? cocokNomor[1] : 'Trx-';
  const lebarNomor = cocokNomor ? cocokNomor[2].length : 5;
  let urutanNomor = cocokNomor ? Number(cocokNomor[2]) : 8;
  let nomor = awalanNomor + String(urutanNomor).padStart(lebarNomor, '0');
  while (riwayat.some(transaksi => String(transaksi.nomor) === nomor)) {
    urutanNomor += 1;
    nomor = awalanNomor + String(urutanNomor).padStart(lebarNomor, '0');
  }

  const sekarang = new Date();
  const bagianTanggal = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(sekarang);
  const nilaiTanggal = nama => bagianTanggal.find(bagian => bagian.type === nama)?.value || '';
  const tanggalLokal = nilaiTanggal('year') + '-' + nilaiTanggal('month') + '-' + nilaiTanggal('day');
  const transaksiBaru = {
    nomor: nomor,
    waktu: sekarang.toISOString(),
    tanggal: tanggalLokal,
    total: total,
    dibayar: dibayar,
    kembalian: kembalian,
    metode: metode,
    bank: bank,
    kasir: localStorage.getItem('toycore_kasir') || 'USER',
    kasirRole: localStorage.getItem('toycore_role') || 'Kasir',
    barang: barang
  };

  try {
    localStorage.setItem('toycore_subtotal', subtotal.toLocaleString('id-ID'));
    localStorage.setItem('toycore_total_bayar', total.toLocaleString('id-ID'));
    localStorage.setItem('toycore_ringkasan_items', JSON.stringify(barang));
    localStorage.setItem('toycore_dibayar', dibayar.toLocaleString('id-ID'));
    localStorage.setItem('toycore_kembalian', kembalian.toLocaleString('id-ID'));
    if (metode === 'Debit') localStorage.setItem('toycore_bank', bank);
    else localStorage.removeItem('toycore_bank');

    riwayat.unshift(transaksiBaru);
    localStorage.setItem(kunciRiwayat, JSON.stringify(riwayat));
    localStorage.setItem('toycore_transaksi_berhasil_terakhir', nomor);
    localStorage.setItem('toycore_transaksi_id', buatNomorTransaksiBerikutnya(nomor));
    return transaksiBaru;
  } catch (error) {
    console.warn('Transaksi berhasil, tetapi riwayat tidak dapat disimpan.', error);
    return null;
  }
}
function buatNomorTransaksiBerikutnya(nomor) {
  const cocok = String(nomor).match(/^(.*?)(\d+)$/);
  if (!cocok) return 'Trx-00009';
  return cocok[1] + String(Number(cocok[2]) + 1).padStart(cocok[2].length, '0');
}
