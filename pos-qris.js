document.addEventListener('DOMContentLoaded', () => {
  // Ambil elemen yang akan diperbarui: timer, status, dan tombol.
  const timer = document.getElementById('timer-qris');
  const status = document.getElementById('status-qris');
  const tombolProses = document.getElementById('tombol-konfirmasi-qris');
  const tombolBatal = document.getElementById('tombol-batal-qris');
  let detikTersisa = 120;

  function perbaruiTimer() {
    if (!timer) return;
    // Ubah jumlah detik menjadi format menit:detik, misalnya 02:00.
    const menit = Math.floor(detikTersisa / 60).toString().padStart(2, '0');
    const detik = (detikTersisa % 60).toString().padStart(2, '0');
    timer.textContent = `${menit}:${detik}`;
  }

  perbaruiTimer();
  // Kurangi waktu satu detik sekali sampai batas dua menit.
  const intervalTimer = window.setInterval(() => {
    detikTersisa -= 1;
    perbaruiTimer();
    if (detikTersisa <= 0) {
      window.clearInterval(intervalTimer);
      if (status) status.textContent = 'Waktu pembayaran habis';
      if (tombolProses) {
        tombolProses.disabled = true;
        tombolProses.textContent = 'Waktu Habis';
      }
    }
  }, 1000);

  if (tombolProses) {
    tombolProses.addEventListener('click', () => {
      // Tombol ini menyelesaikan demo; belum ada konfirmasi dari bank sungguhan.
      const elemenTotal = document.querySelector('.dinamis-total-bayar');
      const totalTeks = elemenTotal
        ? elemenTotal.textContent
        : (localStorage.getItem('toycore_total_bayar') || '0');
      const total = Number(String(totalTeks).replace(/[^0-9]/g, '')) || 0;
      localStorage.setItem('toycore_metode_bayar', 'QRIS');
      localStorage.setItem('toycore_dibayar', total.toLocaleString('id-ID'));
      localStorage.setItem('toycore_kembalian', '0');
      const transaksi = simpanTransaksiBerhasil();
      if (!transaksi) {
        window.clearInterval(intervalTimer);
        alert('Transaksi belum dapat disimpan. Pastikan keranjang berisi barang dan total pembayaran lebih dari nol.');
        return;
      }
      kurangiStokProdukDariKeranjang(transaksi.nomor);
      window.clearInterval(intervalTimer);
      window.location.href = 'pos-sukses.html';
    });
  }

  if (tombolBatal) {
    tombolBatal.addEventListener('click', () => {
      // Batalkan timer, bersihkan bank, dan kembali ke pilihan metode pembayaran.
      window.clearInterval(intervalTimer);
      localStorage.removeItem('toycore_bank');
      localStorage.setItem('toycore_metode_bayar', 'Tunai');
      localStorage.setItem('toycore_kembalian', '0');
      window.location.href = 'pos-pembayaran.html';
    });
  }
});
