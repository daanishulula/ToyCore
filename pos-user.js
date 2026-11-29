/**
 * TOYCORE POS - PENGATUR IDENTITAS KASIR & SINKRONISASI TRANSAKSI
 * 1. Mengambil nama pengguna yang diketik saat Login (misal: rafabogel77)
 *    dan menerapkannya ke seluruh halaman POS (Navbar, Avatar, Dashboard, Struk).
 * 2. Menyinkronkan daftar item keranjang & total belanja ke halaman pembayaran.
 * 3. Menghitung uang kembalian secara otomatis saat kasir mengetik jumlah bayar.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. SINKRONISASI USERNAME KASIR
  // ==========================================
  const parameterURL = new URLSearchParams(window.location.search);
  let namaPengguna = parameterURL.get('username') || localStorage.getItem('toycore_kasir') || 'USER';

  // Simpan ke localStorage agar bertahan
  localStorage.setItem('toycore_kasir', namaPengguna);

  // Huruf awal untuk lingkaran avatar
  const hurufAwal = namaPengguna.charAt(0).toUpperCase();

  // Foto profil disimpan sebagai data gambar di pengaturan akun.
  let dataAkun = {};
  try {
    dataAkun = JSON.parse(localStorage.getItem('toycore_pengaturan_akun') || '{}');
  } catch (error) {
    console.warn('Data akun tidak dapat dibaca.', error);
  }
  const fotoProfil = typeof dataAkun.foto === 'string' && dataAkun.foto.startsWith('data:image/')
    ? dataAkun.foto
    : '';

  function tampilkanAvatar(elemen) {
    if (!fotoProfil) {
      elemen.textContent = hurufAwal;
      return;
    }
    const gambar = document.createElement('img');
    gambar.className = 'foto-profil-gambar';
    gambar.src = fotoProfil;
    gambar.alt = 'Foto profil ' + namaPengguna;
    elemen.replaceChildren(gambar);
  }

  // Update teks nama di navbar
  document.querySelectorAll('.nama-user-pos').forEach(el => {
    el.textContent = namaPengguna;
  });

  // Update inisial avatar
  document.querySelectorAll('.avatar-user-pos').forEach(el => {
    tampilkanAvatar(el);
  });

  // Role dari halaman Pengaturan ikut tampil pada profil setiap halaman POS.
  const rolePengguna = String(dataAkun.role || localStorage.getItem('toycore_role') || 'Kasir').trim();
  // Simpan nilai awal juga supaya Dashboard membaca role yang sama dengan navbar.
  localStorage.setItem('toycore_role', rolePengguna);
  document.querySelectorAll('.role-user-pos').forEach(el => {
    el.textContent = rolePengguna;
  });

  // Update sapaan Dashboard
  const judulSapaan = document.getElementById('judul-sapaan');
  if (judulSapaan) {
    judulSapaan.textContent = `Selamat Datang, ${namaPengguna}!`;
  }

  // Update nama kasir di struk transaksi
  document.querySelectorAll('.nama-kasir-transaksi').forEach(el => {
    el.textContent = namaPengguna;
  });

  // Siapkan nomor transaksi dan tanggal untuk semua halaman pembayaran.
  const halamanSaatIni = window.location.pathname.split('/').pop();
  const halamanStruk = halamanSaatIni === 'pos-sukses.html' || halamanSaatIni === 'pos-struk.html';
  const nomorTransaksi = halamanStruk
    ? (localStorage.getItem('toycore_transaksi_berhasil_terakhir') || localStorage.getItem('toycore_transaksi_id') || 'Trx-00008')
    : (localStorage.getItem('toycore_transaksi_id') || 'Trx-00008');
  if (!localStorage.getItem('toycore_transaksi_id')) {
    localStorage.setItem('toycore_transaksi_id', nomorTransaksi);
  }
  document.querySelectorAll('.nomor-transaksi-dinamis').forEach(el => {
    el.textContent = nomorTransaksi;
  });

  const tanggalHariIni = new Date().toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit', month: '2-digit', year: 'numeric'
  }).replaceAll('/', '-');
  document.querySelectorAll('.tanggal-transaksi-dinamis').forEach(el => {
    el.textContent = tanggalHariIni;
  });

  // Tampilkan metode yang dipilih dan sesuaikan judul/kolom tunai.
  const metodeBayar = localStorage.getItem('toycore_metode_bayar') || 'Tunai';
  document.querySelectorAll('.metode-bayar-terpilih').forEach(el => {
    el.textContent = metodeBayar;
  });

  // Tampilkan nama bank pada halaman Debit dan struk sukses.
  const bankDipilih = metodeBayar === 'Debit'
    ? (localStorage.getItem('toycore_bank') || 'BCA')
    : '';
  if (metodeBayar !== 'Debit') localStorage.removeItem('toycore_bank');
  document.querySelectorAll('.bank-terpilih').forEach(el => {
    el.textContent = bankDipilih || '—';
  });
  const detailBankSukses = document.getElementById('detail-bank-sukses');
  if (detailBankSukses) detailBankSukses.hidden = metodeBayar !== 'Debit';

  const judulMetodeTunai = document.getElementById('judul-metode-tunai');
  const judulKartuTunai = document.getElementById('judul-kartu-metode-tunai');
  const judulMetodeSukses = document.getElementById('judul-metode-sukses');
  if (judulMetodeTunai) judulMetodeTunai.textContent = `PEMBAYARAN ${metodeBayar.toUpperCase()}`;
  if (judulKartuTunai) judulKartuTunai.textContent = `METODE PEMBAYARAN ${metodeBayar.toUpperCase()}`;
  if (judulMetodeSukses) judulMetodeSukses.textContent = `PEMBAYARAN ${metodeBayar.toUpperCase()}`;

  const detailTunai = document.getElementById('detail-pembayaran-tunai');
  const barisJumlahDibayar = document.getElementById('baris-jumlah-dibayar');
  const barisKembalian = document.getElementById('baris-kembalian');
  const detailTunaiSukses = document.getElementById('detail-tunai-sukses');
  if (detailTunai) detailTunai.hidden = metodeBayar !== 'Tunai';
  if (barisJumlahDibayar) barisJumlahDibayar.hidden = metodeBayar !== 'Tunai';
  if (barisKembalian) barisKembalian.hidden = metodeBayar !== 'Tunai';
  if (detailTunaiSukses) detailTunaiSukses.hidden = metodeBayar !== 'Tunai';

  // Ganti contoh item statis dengan barang yang benar-benar dipilih di keranjang.
  const wadahRingkasanItem = document.getElementById('daftar-item-transaksi');
  if (wadahRingkasanItem) {
    try {
      const ringkasanItem = JSON.parse(localStorage.getItem('toycore_ringkasan_items') || '[]');
      if (ringkasanItem.length) {
        let isiRingkasan = '<span style="font-size: 12px; font-weight: 700; color: #64748b; display: block; margin-bottom: 10px;">Item Pembelian</span>';

        // Perulangan membuat tampilan untuk setiap barang yang dibeli.
        for (let indeks = 0; indeks < ringkasanItem.length; indeks += 1) {
          const item = ringkasanItem[indeks];
          isiRingkasan += `
            <div class="item-keranjang">
              <div class="foto-item-keranjang">
                <img src="${escapeAttribute(item.gambar)}" alt="${escapeAttribute(item.nama)}" onerror="this.onerror=null;this.src='assets/products/foto-belum-tersedia.svg';">
              </div>
              <div class="detail-item-keranjang">
                <h4>${escapeHtml(item.nama)}</h4>
                <p>${escapeHtml(item.kategori)} &bull; ${item.jumlah} x Rp ${formatAngkaRupiah(Number(item.harga) || 0)}</p>
              </div>
            </div>
          `;
        }

        wadahRingkasanItem.innerHTML = isiRingkasan;
      }
    } catch (error) {
      console.warn('Ringkasan keranjang tidak dapat dibaca.', error);
    }
  }

  // ==========================================
  // 2. SINKRONISASI TOTAL BELANJA & STRUK
  // ==========================================
  const tersimpanTotal = localStorage.getItem('toycore_total_bayar');
  document.querySelectorAll('.dinamis-total-bayar').forEach(el => {
    el.textContent = tersimpanTotal || '0';
  });

  const tersimpanDibayar = localStorage.getItem('toycore_dibayar');
  const elDibayarSukses = document.getElementById('teks-dibayar-sukses');
  if (tersimpanDibayar && elDibayarSukses) {
    elDibayarSukses.textContent = tersimpanDibayar;
  }

  const tersimpanKembalian = localStorage.getItem('toycore_kembalian');
  const elKembalianSukses = document.getElementById('teks-kembalian-sukses');
  if (tersimpanKembalian && elKembalianSukses) {
    elKembalianSukses.textContent = tersimpanKembalian;
  }

  // Inisialisasi perhitungan kembalian jika ada input pembayaran tunai
  // Aktifkan perhitungan kembalian hanya pada halaman yang memiliki input tunai.
  const inputBayar = document.getElementById('input-jumlah-bayar');
  if (inputBayar) {
    const halamanPilihanBayar = halamanSaatIni === 'pos-pembayaran.html';
    const nilaiDibayar = halamanPilihanBayar
      ? (tersimpanTotal || '0')
      : (localStorage.getItem('toycore_dibayar') || inputBayar.value || '0');
    inputBayar.value = nilaiDibayar;
    if (halamanPilihanBayar) {
      // Pembayaran baru dimulai dari nominal total terbaru, bukan sisa uang transaksi lalu.
      localStorage.removeItem('toycore_bank');
      localStorage.setItem('toycore_dibayar', nilaiDibayar);
      localStorage.setItem('toycore_kembalian', '0');
    }

    // Rapikan nilai awal dan pilih nominal pertama kali agar mudah diganti.
    formatInputNominalTunai(inputBayar);
    let pilihNominalPertamaKali = true;
    inputBayar.addEventListener('focus', () => {
      if (!pilihNominalPertamaKali) return;
      pilihNominalPertamaKali = false;
      window.setTimeout(() => {
        if (document.activeElement === inputBayar) inputBayar.select();
      }, 0);
    });

    // Format titik ribuan saat mengetik, lalu hitung ulang kembalian.
    inputBayar.addEventListener('input', () => {
      formatInputNominalTunai(inputBayar);
      hitungKembalianTunai();
    });
    hitungKembalianTunai();
  }
});

// Format Angka ke Rupiah (Titik Ribuan)
function formatAngkaRupiah(angka) {
  return angka.toLocaleString('id-ID');
}

// Parse string rupiah ("9.720.000") menjadi integer (9720000)
function parseRupiahKeAngka(str) {
  // Contoh: teks "9.720.000" menjadi angka 9720000.
  if (!str) return 0;
  return parseInt(str.toString().replace(/[^0-9]/g, ''), 10) || 0;
}

// Tambahkan titik ribuan otomatis tanpa menggeser posisi kursor secara keliru.
function formatInputNominalTunai(input) {
  const posisiKursorLama = input.selectionStart ?? input.value.length;
  const jumlahAngkaSebelumKursor = input.value.slice(0, posisiKursorLama).replace(/[^0-9]/g, '').length;
  const angkaSaja = input.value.replace(/[^0-9]/g, '').slice(0, 15);
  const nilaiBaru = angkaSaja ? Number(angkaSaja).toLocaleString('id-ID') : '';

  input.value = nilaiBaru;

  // Hitung posisi kursor baru berdasarkan jumlah angka sebelum kursor tadi.
  if (document.activeElement === input) {
    let posisiKursorBaru = 0;
    let jumlahAngkaTerlewati = 0;
    while (posisiKursorBaru < nilaiBaru.length && jumlahAngkaTerlewati < jumlahAngkaSebelumKursor) {
      if (/[0-9]/.test(nilaiBaru[posisiKursorBaru])) jumlahAngkaTerlewati += 1;
      posisiKursorBaru += 1;
    }
    input.setSelectionRange(posisiKursorBaru, posisiKursorBaru);
  }
}

// Fungsi Hitung Kembalian Otomatis
function hitungKembalianTunai() {
  const elTotal = document.querySelector('.dinamis-total-bayar');
  const inputBayar = document.getElementById('input-jumlah-bayar');
  const elKembalian = document.getElementById('teks-nilai-kembalian');

  // Berhenti jika halaman tidak memiliki input atau metode yang dipilih bukan tunai.
  if (!inputBayar || !elKembalian) return;
  if ((localStorage.getItem('toycore_metode_bayar') || 'Tunai') !== 'Tunai') return;

  const totalBelanja = parseRupiahKeAngka(elTotal ? elTotal.textContent : '0');
  const uangDibayar = parseRupiahKeAngka(inputBayar.value);

  const selisih = uangDibayar - totalBelanja;
  if (selisih >= 0) {
    elKembalian.textContent = formatAngkaRupiah(selisih);
    elKembalian.style.color = '#1e293b';
  } else {
    elKembalian.textContent = 'Kurang Rp ' + formatAngkaRupiah(Math.abs(selisih));
    elKembalian.style.color = '#ef4444';
  }

  // Simpan nilai pembayaran terakhir ke localStorage untuk struk sukses
  localStorage.setItem('toycore_dibayar', formatAngkaRupiah(uangDibayar));
  localStorage.setItem('toycore_kembalian', selisih >= 0 ? formatAngkaRupiah(selisih) : '0');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
