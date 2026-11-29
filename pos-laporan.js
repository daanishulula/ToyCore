// Laporan membaca transaksi yang sama dengan halaman Data Transaksi.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-filter-laporan');
  const mulai = document.getElementById('tanggal-mulai');
  const akhir = document.getElementById('tanggal-akhir');
  const status = document.getElementById('status-laporan');
  const grafik = document.getElementById('grafik-penjualan');
  const jenisDiagram = document.getElementById('jenis-diagram');

  function bacaTransaksi() {
    try {
      const data = JSON.parse(localStorage.getItem('toycore_riwayat_transaksi') || '[]');
      return Array.isArray(data) ? data : [];
    } catch (kesalahan) {
      console.warn('Data transaksi tidak dapat dibaca.', kesalahan);
      return [];
    }
  }

  function angka(nilai) {
    return Number(String(nilai || '').replace(/[^0-9]/g, '')) || 0;
  }

  function rupiah(nilai) {
    return 'Rp ' + Number(nilai || 0).toLocaleString('id-ID');
  }

  function tanggalTransaksi(transaksi) {
    if (transaksi.waktu) {
      const waktu = new Date(transaksi.waktu);
      if (!Number.isNaN(waktu.getTime())) {
        const bagian = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
        }).formatToParts(waktu);
        const ambil = jenis => bagian.find(item => item.type === jenis)?.value || '';
        return ambil('year') + '-' + ambil('month') + '-' + ambil('day');
      }
    }
    return String(transaksi.tanggal || '').slice(0, 10);
  }

  function gambarGrafik(daftar) {
    tampilkanDiagramPenjualan(grafik, daftar, jenisDiagram.value, false);
  }

  function tampilkan(daftar) {
    const total = daftar.reduce((jumlah, transaksi) => jumlah + angka(transaksi.total), 0);
    document.getElementById('total-penjualan').textContent = rupiah(total);
    document.getElementById('jumlah-transaksi').textContent = daftar.length.toLocaleString('id-ID');
    document.getElementById('rata-rata-transaksi').textContent = rupiah(daftar.length ? Math.round(total / daftar.length) : 0);
    status.textContent = 'Menampilkan ' + daftar.length.toLocaleString('id-ID') + ' transaksi.';
    gambarGrafik(daftar);
  }

  function filterLaporan() {
    const tanggalAwal = mulai.value;
    const tanggalAkhir = akhir.value;
    if ((tanggalAwal && !tanggalAkhir) || (!tanggalAwal && tanggalAkhir)) {
      status.textContent = 'Isi kedua tanggal, atau kosongkan keduanya untuk melihat semua transaksi.';
      return;
    }
    if (tanggalAwal && tanggalAkhir && tanggalAwal > tanggalAkhir) {
      status.textContent = 'Tanggal mulai tidak boleh melewati tanggal akhir.';
      return;
    }
    const hasil = bacaTransaksi().filter(transaksi => {
      const tanggal = tanggalTransaksi(transaksi);
      if (!tanggal) return !tanggalAwal && !tanggalAkhir;
      return (!tanggalAwal || tanggal >= tanggalAwal) && (!tanggalAkhir || tanggal <= tanggalAkhir);
    });
    tampilkan(hasil);
  }

  form.addEventListener('submit', kejadian => {
    kejadian.preventDefault();
    filterLaporan();
  });

  jenisDiagram.addEventListener('change', filterLaporan);

  document.getElementById('tombol-keluar-laporan').addEventListener('click', () => {
    const perluKonfirmasi = localStorage.getItem('toycore_konfirmasi_sebelum_keluar') !== 'false';
    if (perluKonfirmasi && !window.confirm('Kembali ke Dashboard?')) return;
    window.location.href = 'pos-dashboard.html';
  });

  window.addEventListener('storage', kejadian => {
    if (kejadian.key === 'toycore_riwayat_transaksi') filterLaporan();
  });
  tampilkan(bacaTransaksi());
});
