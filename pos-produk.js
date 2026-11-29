/*
 * Mengatur daftar produk, form tambah/edit, unggah gambar,
 * pencarian, filter, dan konfirmasi hapus.
 */
document.addEventListener('DOMContentLoaded', function () {
  const tabelProduk = document.getElementById('baris-produk');
  const formProduk = document.getElementById('form-produk');

  // Jika elemen tabel ada, berarti halaman yang dibuka adalah daftar produk.
  if (tabelProduk) {
    jalankanHalamanDaftarProduk();
  }

  // Jika form ada, berarti halaman yang dibuka adalah tambah/edit produk.
  if (formProduk) {
    jalankanHalamanFormProduk();
  }
});

// Menampilkan daftar dan mengaktifkan tombol pada halaman Produk.
function jalankanHalamanDaftarProduk() {
  let daftarProduk = ambilDaftarProduk();
  let produkUntukDihapus = [];
  let halamanSaatIni = 1;
  const produkPerHalaman = 10;
  const produkTerpilih = new Set();

  const tabelProduk = document.getElementById('baris-produk');
  const inputCari = document.getElementById('cari-produk');
  const filterKategori = document.getElementById('filter-kategori-produk');
  const filterStok = document.getElementById('filter-stok-produk');
  const filterUsia = document.getElementById('filter-usia-produk');
  const pilihSemua = document.getElementById('pilih-semua-produk');
  const tombolHapusTerpilih = document.getElementById('tombol-hapus-terpilih');
  const modalHapus = document.getElementById('modal-hapus-produk');
  const teksModalHapus = document.getElementById('teks-modal-hapus');
  const pesanProduk = document.getElementById('pesan-produk');
  const tombolSebelumnya = document.getElementById('halaman-sebelumnya-produk');
  const tombolBerikutnya = document.getElementById('halaman-berikutnya-produk');
  const teksHalaman = document.getElementById('status-halaman-produk');

  function beriPesan(teks) {
    pesanProduk.textContent = teks;
    pesanProduk.hidden = false;
  }

  function produkYangTerlihat() {
    const kataKunci = inputCari.value.trim().toLowerCase();
    const kategoriDipilih = filterKategori.value;
    const statusDipilih = filterStok.value;
    const usiaAnak = Number(filterUsia.value) || 0;

    return daftarProduk.filter(function (produk) {
      const cocokKata = produk.nama.toLowerCase().includes(kataKunci)
        || produk.kode.toLowerCase().includes(kataKunci);
      const cocokKategori = kategoriDipilih === 'Semua' || produk.kategori === kategoriDipilih;
      let cocokStok = true;

      if (statusDipilih === 'tersedia') cocokStok = Number(produk.stok) > 5;
      if (statusDipilih === 'menipis') cocokStok = Number(produk.stok) > 0 && Number(produk.stok) <= 5;
      if (statusDipilih === 'habis') cocokStok = Number(produk.stok) === 0;
      // Usia pada produk adalah usia minimum yang disarankan.
      const cocokUsia = usiaAnak === 0 || Number(produk.usia || 3) <= usiaAnak;

      return cocokKata && cocokKategori && cocokStok && cocokUsia;
    });
  }

  function gambarUntukTabel(produk) {
    const alamatGambar = amankanTeksProduk(produk.gambar || 'assets/products/foto-belum-tersedia.svg');
    const namaProduk = amankanTeksProduk(produk.nama);
    return '<img src="' + alamatGambar + '" alt="' + namaProduk + '" onerror="this.onerror=null;this.src=\'assets/products/foto-belum-tersedia.svg\';">';
  }

  function perbaruiTabel() {
    const produkTampil = produkYangTerlihat();
    const jumlahHalaman = Math.max(1, Math.ceil(produkTampil.length / produkPerHalaman));
    halamanSaatIni = Math.min(halamanSaatIni, jumlahHalaman);
    const awalBaris = (halamanSaatIni - 1) * produkPerHalaman;
    const produkHalaman = produkTampil.slice(awalBaris, awalBaris + produkPerHalaman);
    let isiTabel = '';

    if (produkTampil.length === 0) {
      tabelProduk.innerHTML = '<tr><td colspan="9" class="baris-produk-kosong">Produk tidak ditemukan.</td></tr>';
    } else {
      for (let indeks = 0; indeks < produkHalaman.length; indeks += 1) {
        const produk = produkHalaman[indeks];
        const idTeks = String(produk.id);
        const tandaDipilih = produkTerpilih.has(idTeks) ? 'checked' : '';
        const stok = Number(produk.stok) || 0;
        let kelasStok = 'stok-produk-tersedia';
        let labelStok = stok + ' tersedia';

        if (stok === 0) {
          kelasStok = 'stok-produk-habis';
          labelStok = 'Habis';
        } else if (stok <= 5) {
          kelasStok = 'stok-produk-menipis';
          labelStok = stok + ' menipis';
        }

        isiTabel += '<tr>'
          + '<td><input type="checkbox" class="pilih-baris-produk" data-id="' + amankanTeksProduk(idTeks) + '" ' + tandaDipilih + ' aria-label="Pilih ' + amankanTeksProduk(produk.nama) + '"></td>'
          + '<td>' + (awalBaris + indeks + 1) + '.</td>'
          + '<td>' + amankanTeksProduk(produk.kode) + '</td>'
          + '<td><div class="nama-dengan-gambar-produk">' + gambarUntukTabel(produk) + '<span>' + amankanTeksProduk(produk.nama) + '</span></div></td>'
          + '<td>' + amankanTeksProduk(produk.kategori) + '</td>'
          + '<td>' + (Number(produk.usia) || 3) + '+ tahun</td>'
          + '<td>Rp ' + formatRupiahProduk(produk.harga) + '</td>'
          + '<td><span class="' + kelasStok + '">' + labelStok + '</span></td>'
          + '<td><div class="aksi-baris-produk">'
          + '<button type="button" class="tombol-edit-produk" data-aksi="edit" data-id="' + amankanTeksProduk(idTeks) + '">✎ Edit</button>'
          + '<button type="button" class="tombol-hapus-produk" data-aksi="hapus" data-id="' + amankanTeksProduk(idTeks) + '">▤ Hapus</button>'
          + '</div></td>'
          + '</tr>';
      }

      tabelProduk.innerHTML = isiTabel;
    }

    // Pilih semua hanya memilih produk pada halaman yang sedang dibuka.
    const kotakPilihBaris = document.querySelectorAll('.pilih-baris-produk');
    let jumlahDicentang = 0;
    for (let indeks = 0; indeks < kotakPilihBaris.length; indeks += 1) {
      if (kotakPilihBaris[indeks].checked) jumlahDicentang += 1;
    }

    pilihSemua.checked = kotakPilihBaris.length > 0 && jumlahDicentang === kotakPilihBaris.length;
    pilihSemua.indeterminate = jumlahDicentang > 0 && jumlahDicentang < kotakPilihBaris.length;
    tombolHapusTerpilih.hidden = produkTerpilih.size === 0;
    tombolHapusTerpilih.textContent = 'Hapus Dipilih (' + produkTerpilih.size + ')';
    tombolSebelumnya.disabled = halamanSaatIni <= 1 || produkTampil.length === 0;
    tombolBerikutnya.disabled = halamanSaatIni >= jumlahHalaman || produkTampil.length === 0;
    teksHalaman.textContent = produkTampil.length === 0
      ? 'Tidak ada produk untuk ditampilkan.'
      : 'Halaman ' + halamanSaatIni + ' dari ' + jumlahHalaman + ' · ' + produkTampil.length + ' produk';
  }

  function bukaKonfirmasiHapus(idProduk) {
    if (idProduk === null) {
      produkUntukDihapus = Array.from(produkTerpilih);
    } else {
      produkUntukDihapus = [String(idProduk)];
    }

    if (produkUntukDihapus.length === 1) {
      teksModalHapus.textContent = 'Apakah kamu yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan.';
    } else {
      teksModalHapus.textContent = 'Apakah kamu yakin ingin menghapus ' + produkUntukDihapus.length + ' produk terpilih? Tindakan ini tidak dapat dibatalkan.';
    }

    modalHapus.hidden = false;
    document.getElementById('tombol-batal-hapus').focus();
  }

  function tutupKonfirmasiHapus() {
    modalHapus.hidden = true;
    produkUntukDihapus = [];
  }

  // Klik tombol tambah membuka form kosong.
  document.getElementById('tombol-tambah-produk').addEventListener('click', function () {
    window.location.href = 'pos-produk-form.html';
  });

  // Event klik pada tabel dipakai bersama untuk tombol Edit dan Hapus.
  tabelProduk.addEventListener('click', function (event) {
    const tombol = event.target.closest('button[data-aksi]');
    if (!tombol) return;

    const idProduk = tombol.dataset.id;
    if (tombol.dataset.aksi === 'edit') {
      window.location.href = 'pos-produk-form.html?id=' + encodeURIComponent(idProduk);
    }
    if (tombol.dataset.aksi === 'hapus') {
      bukaKonfirmasiHapus(idProduk);
    }
  });

  // Centang pada baris menambahkan/menghapus ID dari pilihan.
  tabelProduk.addEventListener('change', function (event) {
    if (!event.target.classList.contains('pilih-baris-produk')) return;

    const idProduk = event.target.dataset.id;
    if (event.target.checked) {
      produkTerpilih.add(idProduk);
    } else {
      produkTerpilih.delete(idProduk);
    }
    perbaruiTabel();
  });

  pilihSemua.addEventListener('change', function () {
    const produkTampil = produkYangTerlihat();
    const awalBaris = (halamanSaatIni - 1) * produkPerHalaman;
    const produkHalaman = produkTampil.slice(awalBaris, awalBaris + produkPerHalaman);
    for (let indeks = 0; indeks < produkHalaman.length; indeks += 1) {
      const idTeks = String(produkHalaman[indeks].id);
      if (pilihSemua.checked) {
        produkTerpilih.add(idTeks);
      } else {
        produkTerpilih.delete(idTeks);
      }
    }
    perbaruiTabel();
  });

  document.getElementById('tombol-hapus-terpilih').addEventListener('click', function () {
    if (produkTerpilih.size > 0) bukaKonfirmasiHapus(null);
  });

  document.getElementById('tombol-batal-hapus').addEventListener('click', tutupKonfirmasiHapus);
  modalHapus.addEventListener('click', function (event) {
    if (event.target === modalHapus) tutupKonfirmasiHapus();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !modalHapus.hidden) tutupKonfirmasiHapus();
  });

  document.getElementById('tombol-konfirmasi-hapus').addEventListener('click', function () {
    const idYangDihapus = new Set(produkUntukDihapus);
    daftarProduk = daftarProduk.filter(function (produk) {
      return !idYangDihapus.has(String(produk.id));
    });
    simpanDaftarProduk(daftarProduk);

    // Hapus juga barang tersebut dari keranjang tersimpan agar data tetap cocok.
    try {
      const keranjang = JSON.parse(localStorage.getItem('toycore_keranjang') || '[]');
      const keranjangBaru = keranjang.filter(function (item) {
        return !idYangDihapus.has(String(item.id));
      });
      localStorage.setItem('toycore_keranjang', JSON.stringify(keranjangBaru));
    } catch (error) {
      console.warn('Keranjang tersimpan tidak dapat diperbarui.', error);
    }

    produkTerpilih.clear();
    tutupKonfirmasiHapus();
    perbaruiTabel();
    beriPesan('Produk berhasil dihapus.');
  });

  function terapkanFilterDariAwal() {
    halamanSaatIni = 1;
    perbaruiTabel();
  }

  inputCari.addEventListener('input', terapkanFilterDariAwal);
  filterKategori.addEventListener('change', terapkanFilterDariAwal);
  filterStok.addEventListener('change', terapkanFilterDariAwal);
  filterUsia.addEventListener('change', terapkanFilterDariAwal);
  tombolSebelumnya.addEventListener('click', function () {
    halamanSaatIni -= 1;
    perbaruiTabel();
  });
  tombolBerikutnya.addEventListener('click', function () {
    halamanSaatIni += 1;
    perbaruiTabel();
  });

  // Tampilkan keterangan setelah kembali dari form tambah/edit.
  const parameterHalaman = new URLSearchParams(window.location.search);
  if (parameterHalaman.get('pesan') === 'ditambah') beriPesan('Produk baru berhasil ditambahkan.');
  if (parameterHalaman.get('pesan') === 'diubah') beriPesan('Data produk berhasil diperbarui.');

  perbaruiTabel();
}

// Mengisi form tambah atau edit dan menyimpan perubahannya.
function jalankanHalamanFormProduk() {
  const daftarProduk = ambilDaftarProduk();
  const parameterHalaman = new URLSearchParams(window.location.search);
  const idYangDiedit = parameterHalaman.get('id');
  let produkLama = null;
  let gambarProduk = '';

  if (idYangDiedit) {
    for (let indeks = 0; indeks < daftarProduk.length; indeks += 1) {
      if (String(daftarProduk[indeks].id) === idYangDiedit) {
        produkLama = daftarProduk[indeks];
        break;
      }
    }
  }

  const judul = document.getElementById('judul-form-produk');
  const inputKode = document.getElementById('kode-produk');
  const inputNama = document.getElementById('nama-produk');
  const inputKategori = document.getElementById('kategori-produk');
  const inputStok = document.getElementById('stok-produk');
  const inputUsia = document.getElementById('usia-produk');
  const inputHarga = document.getElementById('harga-produk');
  const inputGambar = document.getElementById('input-gambar-produk');
  const pratinjau = document.getElementById('pratinjau-gambar-produk');
  const ikonFile = document.getElementById('ikon-file-produk');
  const teksUnggah = document.getElementById('teks-unggah-gambar');
  const tombolUbahGambar = document.getElementById('tombol-ubah-gambar');
  const pesanForm = document.getElementById('pesan-form-produk');

  if (produkLama) {
    document.title = 'Edit Produk - ToyCore POS';
    judul.textContent = 'Edit Produk';
    inputKode.value = produkLama.kode;
    inputNama.value = produkLama.nama;
    inputKategori.value = produkLama.kategori;
    inputStok.value = produkLama.stok;
    inputUsia.value = String(produkLama.usia || 3);
    inputHarga.value = produkLama.harga;
    gambarProduk = produkLama.gambar || '';
    tampilkanPratinjau(gambarProduk);
  } else {
    inputKode.value = buatKodeProdukBaru(daftarProduk);
    inputStok.value = '0';
    inputUsia.value = '3';
  }

  function tampilkanPesan(teks) {
    pesanForm.textContent = teks;
  }

  function tampilkanPratinjau(alamatGambar) {
    if (!alamatGambar) return;
    gambarProduk = alamatGambar;
    pratinjau.src = alamatGambar;
    pratinjau.onerror = function () {
      pratinjau.onerror = null;
      pratinjau.src = 'assets/products/foto-belum-tersedia.svg';
    };
    pratinjau.hidden = false;
    ikonFile.hidden = true;
    teksUnggah.textContent = 'Gambar produk siap digunakan';
    tombolUbahGambar.hidden = false;
  }

  function bacaFileGambar(file) {
    if (!file) return;
    const tipeDiizinkan = ['image/png', 'image/jpeg', 'image/webp'];
    if (!tipeDiizinkan.includes(file.type)) {
      tampilkanPesan('Pilih gambar PNG, JPG, atau WEBP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      tampilkanPesan('Ukuran gambar maksimal 2 MB.');
      return;
    }

    const pembacaFile = new FileReader();
    pembacaFile.onload = function (event) {
      tampilkanPesan('');
      tampilkanPratinjau(event.target.result);
    };
    pembacaFile.readAsDataURL(file);
  }

  inputGambar.addEventListener('change', function () {
    bacaFileGambar(inputGambar.files[0]);
  });

  document.getElementById('tombol-ubah-gambar').addEventListener('click', function () {
    inputGambar.click();
  });

  const areaUnggah = document.getElementById('area-unggah-produk');
  areaUnggah.addEventListener('dragover', function (event) {
    event.preventDefault();
    areaUnggah.classList.add('area-unggah-produk--disorot');
  });
  areaUnggah.addEventListener('dragleave', function () {
    areaUnggah.classList.remove('area-unggah-produk--disorot');
  });
  areaUnggah.addEventListener('drop', function (event) {
    event.preventDefault();
    areaUnggah.classList.remove('area-unggah-produk--disorot');
    bacaFileGambar(event.dataTransfer.files[0]);
  });

  document.getElementById('tombol-batal-form').addEventListener('click', function () {
    window.location.href = 'pos-produk.html';
  });

  formProduk.addEventListener('submit', function (event) {
    event.preventDefault();

    const kodeBaru = inputKode.value.trim();
    const namaBaru = inputNama.value.trim();
    const kategoriBaru = inputKategori.value;
    const stokBaru = Number(inputStok.value);
    const hargaBaru = Number(inputHarga.value);

    if (!kodeBaru || !namaBaru || !kategoriBaru || inputStok.value === '' || inputHarga.value === '') {
      tampilkanPesan('Lengkapi semua data produk terlebih dahulu.');
      return;
    }
    if (stokBaru < 0 || hargaBaru <= 0) {
      tampilkanPesan('Stok tidak boleh negatif dan harga harus lebih dari nol.');
      return;
    }

    // Kode produk tidak boleh sama dengan kode milik produk lain.
    for (let indeks = 0; indeks < daftarProduk.length; indeks += 1) {
      const produk = daftarProduk[indeks];
      const iniProdukYangDiedit = produkLama && String(produk.id) === String(produkLama.id);
      if (!iniProdukYangDiedit && produk.kode.toLowerCase() === kodeBaru.toLowerCase()) {
        tampilkanPesan('Kode produk sudah dipakai. Masukkan kode yang berbeda.');
        return;
      }
    }

    const produkDisimpan = {
      id: produkLama ? produkLama.id : buatIdProdukBaru(daftarProduk),
      kode: kodeBaru,
      nama: namaBaru,
      kategori: kategoriBaru,
      stok: stokBaru,
      usia: Number(inputUsia.value),
      harga: hargaBaru,
      gambar: gambarProduk || (produkLama ? produkLama.gambar : 'assets/products/foto-belum-tersedia.svg'),
      barcode: produkLama ? (produkLama.barcode || kodeBaru) : kodeBaru
    };

    if (produkLama) {
      for (let indeks = 0; indeks < daftarProduk.length; indeks += 1) {
        if (String(daftarProduk[indeks].id) === String(produkLama.id)) {
          daftarProduk[indeks] = produkDisimpan;
          break;
        }
      }
    } else {
      daftarProduk.push(produkDisimpan);
    }

    try {
      simpanDaftarProduk(daftarProduk);
    } catch (error) {
      tampilkanPesan('Data tidak dapat disimpan. Ruang penyimpanan browser mungkin penuh.');
      console.warn('Produk gagal disimpan.', error);
      return;
    }
    const pesanSelesai = produkLama ? 'diubah' : 'ditambah';
    window.location.href = 'pos-produk.html?pesan=' + pesanSelesai;
  });
}
