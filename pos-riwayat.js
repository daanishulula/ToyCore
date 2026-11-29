// Menampilkan dan menyaring transaksi yang tersimpan di browser.
document.addEventListener('DOMContentLoaded', () => {
  const inputCari = document.getElementById('cari-riwayat-transaksi');
  const inputTanggal = document.getElementById('filter-tanggal-transaksi');
  const tombolReset = document.getElementById('tombol-reset-riwayat');
  const badanTabel = document.getElementById('baris-riwayat-transaksi');
  const status = document.getElementById('status-riwayat');

  let semuaTransaksi = [];

  function muatTransaksiTerbaru() {
    try {
      semuaTransaksi = JSON.parse(localStorage.getItem('toycore_riwayat_transaksi') || '[]');
      if (!Array.isArray(semuaTransaksi)) semuaTransaksi = [];
    } catch (error) {
      console.warn('Daftar transaksi tidak bisa dibaca.', error);
      semuaTransaksi = [];
    }
  }

  function tanggalJakarta(waktu) {
    const bagian = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(waktu);
    const ambil = jenis => bagian.find(item => item.type === jenis)?.value || '';
    return ambil('year') + '-' + ambil('month') + '-' + ambil('day');
  }

  function formatRupiah(angka) {
    return Number(angka || 0).toLocaleString('id-ID');
  }

  function teksAman(teks) {
    return String(teks ?? '').replace(/[&<>"']/g, karakter => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[karakter]);
  }

  function tanggalTransaksi(transaksi) {
    if (transaksi.waktu) {
      const waktu = new Date(transaksi.waktu);
      if (!Number.isNaN(waktu.getTime())) return tanggalJakarta(waktu);
    }
    return String(transaksi.tanggal || '').slice(0, 10);
  }

  function tanggalTampil(transaksi) {
    const tanggal = tanggalTransaksi(transaksi);
    if (!tanggal) return '-';
    const bagian = tanggal.split('-');
    if (bagian.length === 3) return bagian[2] + '-' + bagian[1] + '-' + bagian[0];
    return tanggal;
  }

  function gambarTabel() {
    const kataKunci = inputCari.value.trim().toLowerCase();
    const tanggalDipilih = inputTanggal.value;
    const hasil = semuaTransaksi.filter(transaksi => {
      const daftarNamaBarang = (transaksi.barang || []).map(item => item.nama || '').join(' ');
      const teksTransaksi = [
        transaksi.nomor,
        transaksi.tanggal,
        transaksi.metode,
        transaksi.kasir,
        transaksi.bank,
        daftarNamaBarang
      ].join(' ').toLowerCase();
      const cocokKata = kataKunci === '' || teksTransaksi.includes(kataKunci);
      const cocokTanggal = tanggalDipilih === '' || tanggalTransaksi(transaksi) === tanggalDipilih;
      return cocokKata && cocokTanggal;
    });

    hasil.sort((a, b) => String(b.waktu || b.tanggal).localeCompare(String(a.waktu || a.tanggal)));
    status.textContent = 'Menampilkan ' + hasil.length + ' dari ' + semuaTransaksi.length + ' transaksi.';

    if (hasil.length === 0) {
      const pesan = semuaTransaksi.length === 0
        ? 'Belum ada transaksi berhasil. Selesaikan pembayaran untuk mengisi halaman ini.'
        : 'Transaksi yang sesuai dengan pencarian tidak ditemukan.';
      badanTabel.innerHTML = '<tr><td colspan="5" class="pesan-tabel-riwayat">' + pesan + '</td></tr>';
      return;
    }

    let isiBaris = '';
    for (let indeks = 0; indeks < hasil.length; indeks += 1) {
      const transaksi = hasil[indeks];
      isiBaris += '<tr>' +
        '<td><strong>' + teksAman(transaksi.nomor || '-') + '</strong></td>' +
        '<td>' + teksAman(tanggalTampil(transaksi)) + '</td>' +
        '<td>Rp ' + formatRupiah(transaksi.total) + '</td>' +
        '<td>' + teksAman(transaksi.metode || '-') + '</td>' +
        '<td>' + teksAman(transaksi.kasir || '-') + '</td>' +
        '</tr>';
    }
    badanTabel.innerHTML = isiBaris;
  }

  inputCari.addEventListener('input', gambarTabel);
  inputTanggal.addEventListener('input', gambarTabel);
  tombolReset.addEventListener('click', () => {
    inputCari.value = '';
    inputTanggal.value = '';
    muatTransaksiTerbaru();
    gambarTabel();
  });

  window.addEventListener('storage', kejadian => {
    if (kejadian.key === 'toycore_riwayat_transaksi') {
      muatTransaksiTerbaru();
      gambarTabel();
    }
  });

  muatTransaksiTerbaru();
  gambarTabel();
});
