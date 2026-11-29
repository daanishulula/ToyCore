/**
 * Alur pilihan metode dan konfirmasi pembayaran POS ToyCore.
 * QRIS disimulasikan karena proyek ini belum memakai layanan pembayaran.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Ambil tombol metode, baris tunai, dan tombol proses dari halaman HTML.
  const kartuMetode = document.querySelectorAll('[data-metode]');
  const barisJumlah = document.getElementById('baris-jumlah-dibayar');
  const barisKembalian = document.getElementById('baris-kembalian');
  const tombolProses = document.getElementById('tombol-proses-pembayaran');
  const tombolKonfirmasi = document.getElementById('tombol-konfirmasi-pembayaran');

  function metodeSekarang() {
    // Pilihan disimpan agar halaman berikutnya tahu metode yang dipakai.
    return localStorage.getItem('toycore_metode_bayar') || 'Tunai';
  }

  function pilihMetode(metode) {
    // Simpan pilihan, beri tanda pada kartu yang aktif, dan sembunyikan detail tunai bila perlu.
    localStorage.setItem('toycore_metode_bayar', metode);
if (metode !== 'Debit') localStorage.removeItem('toycore_bank');
    if (metode !== 'Tunai') {
      simpanPembayaran(totalBelanjaSekarang(), 0);
    }
    kartuMetode.forEach(kartu => {
      const aktif = kartu.dataset.metode === metode;
      kartu.classList.toggle('kartu-metode--aktif', aktif);
      kartu.setAttribute('aria-pressed', String(aktif));
    });

    const tunaiDipilih = metode === 'Tunai';
    if (barisJumlah) barisJumlah.hidden = !tunaiDipilih;
    if (barisKembalian) barisKembalian.hidden = !tunaiDipilih;
    if (tunaiDipilih && typeof hitungKembalianTunai === 'function') {
      hitungKembalianTunai();
    }
  }

  kartuMetode.forEach(kartu => {
    // Setiap kartu memilih metodenya berdasarkan atribut data-metode di HTML.
    kartu.addEventListener('click', () => pilihMetode(kartu.dataset.metode));
  });

  // Pulihkan pilihan terakhir. Jika tidak ada, gunakan Tunai sebagai pilihan awal.
  if (kartuMetode.length) {
    let metodeTersimpanAda = false;
    const metodeTersimpan = metodeSekarang();
    for (let i = 0; i < kartuMetode.length; i += 1) {
      if (kartuMetode[i].dataset.metode === metodeTersimpan) {
        metodeTersimpanAda = true;
        break;
      }
    }
    pilihMetode(metodeTersimpanAda ? metodeTersimpan : 'Tunai');
  }

  if (tombolProses) {
    tombolProses.addEventListener('click', () => {
      const metode = metodeSekarang();
      const total = totalBelanjaSekarang();
      if (total <= 0) {
        alert('Keranjang masih kosong. Tambahkan produk sebelum membayar.');
        return;
      }

      // Pembayaran tunai perlu jumlah uang dan tidak boleh kurang dari total belanja.
      if (metode === 'Tunai') {
        const dibayar = jumlahTunaiSekarang();
        if (dibayar < total) {
          alert('Jumlah uang tunai belum mencukupi total belanja.');
          return;
        }
        simpanPembayaran(dibayar, dibayar - total);
        window.location.href = 'pos-tunai.html';
        return;
      }

      if (metode === 'QRIS') {
        // QRIS punya halaman kode dan timer tersendiri.
        window.location.href = 'pos-qris.html';
        return;
      }

      // Debit memilih bank pada halaman khusus sebelum dikonfirmasi.
      window.location.href = 'pos-debit.html';
    });
  }

  if (tombolKonfirmasi) {
    tombolKonfirmasi.addEventListener('click', () => {
      const metode = metodeSekarang();
      const total = totalBelanjaSekarang();
      if (total <= 0) {
        alert('Keranjang masih kosong. Tambahkan produk sebelum membayar.');
        return;
      }
      // Pastikan tunai cukup; debit menggunakan total belanja sebagai jumlah pembayaran.
      if (metode === 'Tunai') {
        // Halaman konfirmasi tidak memiliki input uang. Ambil nilai yang sudah disimpan dari halaman sebelumnya.
        const inputTunai = document.getElementById('input-jumlah-bayar');
        const dibayar = inputTunai
          ? jumlahTunaiSekarang()
          : nilaiRupiah(localStorage.getItem('toycore_dibayar') || '0');
        if (dibayar < total) {
          alert('Jumlah uang tunai belum mencukupi total belanja.');
          return;
        }
        simpanPembayaran(dibayar, dibayar - total);
      } else {
        simpanPembayaran(total, 0);
      }
      const transaksi = simpanTransaksiBerhasil();
      if (!transaksi) {
        alert('Transaksi belum dapat disimpan. Pastikan keranjang berisi barang dan total pembayaran lebih dari nol.');
        return;
      }
      kurangiStokProdukDariKeranjang(transaksi.nomor);
      window.location.href = 'pos-sukses.html';
    });
  }
});

// Ambil total yang terlihat di halaman, lalu ubah teksnya menjadi angka.
function totalBelanjaSekarang() {
  const elemenTotal = document.querySelector('.dinamis-total-bayar');
  const teksTotal = elemenTotal ? elemenTotal.textContent : '0';
  return nilaiRupiah(teksTotal);
}

// Ambil uang tunai yang dimasukkan kasir.
function jumlahTunaiSekarang() {
  const inputTunai = document.getElementById('input-jumlah-bayar');
  const teksTunai = inputTunai ? inputTunai.value : '0';
  return nilaiRupiah(teksTunai);
}

function nilaiRupiah(nilai) {
  // Hapus titik, spasi, dan teks lain agar nilai Rupiah bisa dihitung sebagai angka.
  return Number(String(nilai).replace(/[^0-9]/g, '')) || 0;
}

function simpanPembayaran(dibayar, kembalian) {
  // Simpan hasil agar halaman struk dapat menampilkannya.
  localStorage.setItem('toycore_dibayar', dibayar.toLocaleString('id-ID'));
  localStorage.setItem('toycore_kembalian', kembalian.toLocaleString('id-ID'));
}
