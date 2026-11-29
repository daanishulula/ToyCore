/**
 * Tombol-tombol untuk pembayaran Debit.
 * Alur ini hanya simulasi dan tidak menghubungi bank atau mesin EDC.
 */
document.addEventListener('DOMContentLoaded', () => {
  const pilihanBank = document.getElementById('pilih-bank');
  const tombolProses = document.getElementById('tombol-proses-debit');
  const tombolBatal = document.getElementById('tombol-batal-debit');
  const tombolSelanjutnya = document.getElementById('tombol-konfirmasi-debit');
  const tombolBatalKonfirmasi = document.getElementById('tombol-batal-konfirmasi-debit');

  // Jika halaman dibuka lagi, tampilkan bank yang terakhir dipilih.
  if (pilihanBank) {
    const bankTersimpan = localStorage.getItem('toycore_bank') || 'BCA';
    pilihanBank.value = bankTersimpan;
  }

  // Simpan pilihan bank lalu buka layar instruksi kartu.
  if (tombolProses) {
    tombolProses.addEventListener('click', () => {
      localStorage.setItem('toycore_metode_bayar', 'Debit');
      localStorage.setItem('toycore_bank', pilihanBank ? pilihanBank.value : 'BCA');
      window.location.href = 'pos-debit-proses.html';
    });
  }

  // Batalkan pilihan Debit dan kembali ke metode pembayaran.
  if (tombolBatal) {
    tombolBatal.addEventListener('click', () => {
      localStorage.removeItem('toycore_bank');
      localStorage.setItem('toycore_metode_bayar', 'Tunai');
      localStorage.setItem('toycore_kembalian', '0');
      window.location.href = 'pos-pembayaran.html';
    });
  }

  // Proses Selanjutnya menyelesaikan transaksi contoh dan membuka halaman sukses.
  if (tombolSelanjutnya) {
    tombolSelanjutnya.addEventListener('click', () => {
      const elemenTotal = document.querySelector('.dinamis-total-bayar');
      const teksTotal = elemenTotal ? elemenTotal.textContent : '0';
      const total = Number(String(teksTotal).replace(/[^0-9]/g, '')) || 0;

      localStorage.setItem('toycore_metode_bayar', 'Debit');
      localStorage.setItem('toycore_dibayar', total.toLocaleString('id-ID'));
      localStorage.setItem('toycore_kembalian', '0');
      const transaksi = simpanTransaksiBerhasil();
      if (!transaksi) {
        alert('Transaksi belum dapat disimpan. Pastikan keranjang berisi barang dan total pembayaran lebih dari nol.');
        return;
      }
      kurangiStokProdukDariKeranjang(transaksi.nomor);
      window.location.href = 'pos-sukses.html';
    });
  }

  // Batalkan konfirmasi dan kembali ke halaman pilih bank.
  if (tombolBatalKonfirmasi) {
    tombolBatalKonfirmasi.addEventListener('click', () => {
      window.location.href = 'pos-debit.html';
    });
  }
});
