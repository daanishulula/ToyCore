// Dashboard menghitung ringkasan dari transaksi yang benar-benar tersimpan.
document.addEventListener('DOMContentLoaded', function () {
  const totalPenjualan = document.getElementById('total-penjualan-hari-ini');
  const jumlahTransaksi = document.getElementById('jumlah-transaksi-hari-ini');
  const jumlahProduk = document.getElementById('jumlah-produk-terjual-hari-ini');
  const jumlahKasir = document.getElementById('jumlah-kasir-hari-ini');
  const daftarTerbaru = document.getElementById('daftar-transaksi-terbaru');
  const grafik = document.getElementById('grafik-dashboard');
  const jenisDiagram = document.getElementById('jenis-diagram-dashboard');

  function bacaTransaksi() {
    try {
      const daftar = JSON.parse(localStorage.getItem('toycore_riwayat_transaksi') || '[]');
      return Array.isArray(daftar) ? daftar : [];
    } catch (error) {
      console.warn('Riwayat transaksi tidak dapat dibaca.', error);
      return [];
    }
  }

  function tanggalJakarta(tanggal) {
    const bagian = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(tanggal);
    const ambil = jenis => bagian.find(item => item.type === jenis)?.value || '';
    return ambil('year') + '-' + ambil('month') + '-' + ambil('day');
  }

  function tanggalTransaksi(transaksi) {
    if (transaksi.waktu) {
      const waktu = new Date(transaksi.waktu);
      if (!Number.isNaN(waktu.getTime())) return tanggalJakarta(waktu);
    }
    return String(transaksi.tanggal || '').slice(0, 10);
  }

  function angka(nilai) {
    return Number(String(nilai || 0).replace(/[^0-9]/g, '')) || 0;
  }

  function render() {
    const semuaTransaksi = bacaTransaksi();
    const hariIni = tanggalJakarta(new Date());
    const transaksiHariIni = semuaTransaksi.filter(function (transaksi) {
      return tanggalTransaksi(transaksi) === hariIni;
    });

    const nilaiPenjualan = transaksiHariIni.reduce((jumlah, transaksi) => jumlah + angka(transaksi.total), 0);
    const barangTerjual = transaksiHariIni.reduce(function (jumlah, transaksi) {
      const barang = Array.isArray(transaksi.barang) ? transaksi.barang : [];
      return jumlah + barang.reduce((jumlahBarang, item) => jumlahBarang + (Number(item.jumlah) || 0), 0);
    }, 0);
    const namaKasirAktif = localStorage.getItem('toycore_kasir');
    let akunTersimpan = {};
    try {
      akunTersimpan = JSON.parse(localStorage.getItem('toycore_pengaturan_akun') || '{}');
    } catch (error) {
      console.warn('Data akun tidak dapat dibaca.', error);
    }
    const roleAktif = String(akunTersimpan.role || localStorage.getItem('toycore_role') || '').trim().toLowerCase();
    // Aplikasi ini menyimpan satu sesi di browser ini; transaksi lama bukan sesi yang sedang aktif.
    const jumlahKasirAktif = roleAktif === 'kasir' && namaKasirAktif ? 1 : 0;

    totalPenjualan.textContent = 'Rp ' + nilaiPenjualan.toLocaleString('id-ID');
    jumlahTransaksi.textContent = transaksiHariIni.length.toLocaleString('id-ID');
    jumlahProduk.textContent = barangTerjual.toLocaleString('id-ID');
    jumlahKasir.textContent = jumlahKasirAktif.toLocaleString('id-ID');

    daftarTerbaru.replaceChildren();
    if (semuaTransaksi.length === 0) {
      const barisKosong = document.createElement('li');
      barisKosong.textContent = 'Belum ada transaksi.';
      daftarTerbaru.appendChild(barisKosong);
    } else {
      semuaTransaksi.slice(0, 5).forEach(function (transaksi) {
        const baris = document.createElement('li');
        const nomor = document.createElement('span');
        const total = document.createElement('small');
        nomor.textContent = transaksi.nomor || 'Transaksi';
        total.textContent = 'Rp ' + angka(transaksi.total).toLocaleString('id-ID');
        baris.append(nomor, total);
        daftarTerbaru.appendChild(baris);
      });
    }

    tampilkanDiagramPenjualan(grafik, semuaTransaksi, jenisDiagram.value, true);
  }

  jenisDiagram.addEventListener('change', render);
  window.addEventListener('storage', function (event) {
    if (event.key === 'toycore_riwayat_transaksi') render();
  });
  render();
});
