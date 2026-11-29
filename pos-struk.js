/**
 * Mengisi struk dari data keranjang dan pembayaran yang tersimpan di browser.
 */
document.addEventListener('DOMContentLoaded', () => {
  const wadahBaris = document.getElementById('baris-detail-struk');
  const subtotalTersimpan = localStorage.getItem('toycore_subtotal') || '0';
  const totalTersimpan = localStorage.getItem('toycore_total_bayar') || '0';
  const dibayarTersimpan = localStorage.getItem('toycore_dibayar') || totalTersimpan;
  const kembalianTersimpan = localStorage.getItem('toycore_kembalian') || '0';
  const metode = localStorage.getItem('toycore_metode_bayar') || 'Tunai';

  // Tampilkan nilai transaksi di bagian total struk.
  document.getElementById('subtotal-struk').textContent = subtotalTersimpan;
  document.getElementById('total-struk').textContent = totalTersimpan;
  document.getElementById('dibayar-struk').textContent = dibayarTersimpan;
  document.getElementById('kembalian-struk').textContent = kembalianTersimpan;

  // Bank hanya ditampilkan bila metode yang dipilih adalah Debit.
  if (metode === 'Debit') {
    document.getElementById('label-bank-struk').hidden = false;
    document.getElementById('nilai-bank-struk').hidden = false;
  }

  // Buat satu baris tabel untuk setiap produk yang ada di keranjang.
  if (wadahBaris) {
    let daftarItem = [];
    try {
      daftarItem = JSON.parse(localStorage.getItem('toycore_ringkasan_items') || '[]');
    } catch (error) {
      console.warn('Data item struk tidak dapat dibaca.', error);
    }

    if (daftarItem.length) {
      let isiTabel = '';

      // Perulangan ini membuat satu baris untuk setiap barang di daftar.
      for (let indeks = 0; indeks < daftarItem.length; indeks += 1) {
        const item = daftarItem[indeks];
        const harga = Number(item.harga) || 0;
        const jumlah = Number(item.jumlah) || 0;
        const subtotalItem = harga * jumlah;
        isiTabel += `
          <tr>
            <td>${indeks + 1}.</td>
            <td>${escapeHtml(item.nama)}</td>
            <td>Rp ${formatRupiahStruk(harga)}</td>
            <td>${jumlah}</td>
            <td>Rp ${formatRupiahStruk(subtotalItem)}</td>
          </tr>
        `;
      }

      wadahBaris.innerHTML = isiTabel;
    } else {
      wadahBaris.innerHTML = '<tr><td colspan="5">Belum ada barang di keranjang.</td></tr>';
    }
  }

  // Tombol pertama membuka dialog cetak bawaan browser.
  document.getElementById('tombol-cetak-struk').addEventListener('click', () => {
    window.print();
  });

  // Tombol kedua memulai sesi kasir berikutnya.
  document.getElementById('tombol-kembali-kasir').addEventListener('click', () => {
    localStorage.removeItem('toycore_metode_bayar');
    localStorage.removeItem('toycore_bank');
    localStorage.removeItem('toycore_dibayar');
    localStorage.removeItem('toycore_kembalian');
    localStorage.setItem('toycore_keranjang', '[]');
    localStorage.setItem('toycore_subtotal', '0');
    localStorage.setItem('toycore_total_bayar', '0');
    localStorage.setItem('toycore_ringkasan_items', '[]');

    // Nomor berikutnya sudah disiapkan saat pembayaran berhasil disimpan.
    window.location.href = 'pos-kasir.html';
  });
});

function formatRupiahStruk(angka) {
  return Number(angka).toLocaleString('id-ID');
}

function escapeHtml(teks) {
  return String(teks).replace(/[&<>"']/g, karakter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[karakter]);
}
