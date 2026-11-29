// Tab dan formulir Pengaturan disambungkan dengan penyimpanan browser.
document.addEventListener('DOMContentLoaded', () => {
  const kunciToko = 'toycore_pengaturan_toko';
  const kunciAkun = 'toycore_pengaturan_akun';
  const kunciPreferensi = 'toycore_pengaturan_preferensi';

  function baca(kunci) {
    try { return JSON.parse(localStorage.getItem(kunci) || '{}'); }
    catch (kesalahan) { console.warn('Pengaturan lama tidak terbaca.', kesalahan); return {}; }
  }
  function simpan(kunci, data) {
    try { localStorage.setItem(kunci, JSON.stringify(data)); return true; }
    catch (kesalahan) { console.warn('Pengaturan tidak dapat disimpan.', kesalahan); return false; }
  }
  function pesan(elemen, teks, gagal) {
    elemen.textContent = teks;
    elemen.classList.toggle('status-pengaturan--gagal', Boolean(gagal));
  }

  // Tekan salah satu tab untuk membuka panel pengaturannya.
  const tab = Array.from(document.querySelectorAll('[data-tab]'));
  const panel = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const tombolKeluarPengaturan = document.getElementById('tombol-keluar-pengaturan');
  function pilihTab(nama) {
    tab.forEach(tombol => {
      const aktif = tombol.dataset.tab === nama;
      tombol.classList.toggle('tab-pengaturan--aktif', aktif);
      tombol.setAttribute('aria-selected', String(aktif));
    });
    panel.forEach(bagian => { bagian.hidden = bagian.id !== 'panel-' + nama; });
    tombolKeluarPengaturan.hidden = nama === 'preferensi';
  }
  tab.forEach(tombol => tombol.addEventListener('click', () => pilihTab(tombol.dataset.tab)));

  tombolKeluarPengaturan.addEventListener('click', () => {
    const perluKonfirmasi = localStorage.getItem('toycore_konfirmasi_sebelum_keluar') !== 'false';
    if (perluKonfirmasi && !window.confirm('Kembali ke Dashboard?')) return;
    window.location.href = 'pos-dashboard.html';
  });

  const toko = baca(kunciToko);
  const namaToko = document.getElementById('nama-toko');
  const alamat = document.getElementById('alamat-toko');
  const telepon = document.getElementById('telepon-toko');
  const emailToko = document.getElementById('email-toko');
  namaToko.value = toko.namaToko || '';
  alamat.value = toko.alamat || '';
  telepon.value = toko.telepon || '';
  emailToko.value = toko.email || '';
  document.getElementById('form-informasi-toko').addEventListener('submit', kejadian => {
    kejadian.preventDefault();
    const data = { namaToko: namaToko.value.trim(), alamat: alamat.value.trim(), telepon: telepon.value.trim(), email: emailToko.value.trim() };
    const berhasil = simpan(kunciToko, data);
    pesan(document.getElementById('status-toko'), berhasil ? 'Informasi toko berhasil disimpan.' : 'Informasi toko tidak dapat disimpan di browser.', !berhasil);
  });

  const akun = baca(kunciAkun);
  const namaLengkap = document.getElementById('nama-lengkap-akun');
  const user = document.getElementById('nama-pengguna-akun');
  const emailAkun = document.getElementById('email-akun');
  const role = document.getElementById('role-akun');
  const pilihFoto = document.getElementById('pilih-foto-akun');
  const gambarFoto = document.getElementById('gambar-foto-akun');
  const ikonFoto = document.getElementById('ikon-foto-default');
  const statusAkun = document.getElementById('status-akun');
  let foto = akun.foto || '';
  namaLengkap.value = akun.namaLengkap || localStorage.getItem('toycore_kasir') || 'USER';
  user.value = akun.pengguna || localStorage.getItem('toycore_kasir') || 'USER';
  emailAkun.value = akun.email || '';
  role.value = akun.role || localStorage.getItem('toycore_role') || 'Kasir';

  function tampilkanFoto(nilai) {
    gambarFoto.hidden = !nilai;
    ikonFoto.hidden = Boolean(nilai);
    if (nilai) gambarFoto.src = nilai;
    else gambarFoto.removeAttribute('src');
  }
  tampilkanFoto(foto);

  pilihFoto.addEventListener('change', () => {
    const file = pilihFoto.files && pilihFoto.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pesan(statusAkun, 'Pilih file gambar.', true);
      pilihFoto.value = '';
      return;
    }
    if (file.size > 700 * 1024) {
      pesan(statusAkun, 'Ukuran gambar maksimal 700 KB.', true);
      pilihFoto.value = '';
      return;
    }
    const pembaca = new FileReader();
    pembaca.addEventListener('load', () => {
      foto = String(pembaca.result || '');
      tampilkanFoto(foto);
      pesan(statusAkun, 'Foto diperbarui. Tekan Simpan Perubahan untuk menyimpan.', false);
    });
    pembaca.addEventListener('error', () => pesan(statusAkun, 'Foto tidak dapat dibaca. Pilih file lain.', true));
    pembaca.readAsDataURL(file);
  });

  document.getElementById('form-akun').addEventListener('submit', kejadian => {
    kejadian.preventDefault();
    const data = { namaLengkap: namaLengkap.value.trim(), pengguna: user.value.trim(), email: emailAkun.value.trim(), role: role.value, foto: foto };
    if (!simpan(kunciAkun, data)) {
      pesan(statusAkun, 'Informasi akun tidak dapat disimpan di browser.', true);
      return;
    }
    localStorage.setItem('toycore_kasir', data.pengguna);
    localStorage.setItem('toycore_role', data.role);
    document.querySelectorAll('.nama-user-pos').forEach(el => { el.textContent = data.pengguna; });
    document.querySelectorAll('.avatar-user-pos').forEach(el => {
      if (data.foto && data.foto.startsWith('data:image/')) {
        const gambarAvatar = document.createElement('img');
        gambarAvatar.className = 'foto-profil-gambar';
        gambarAvatar.src = data.foto;
        gambarAvatar.alt = 'Foto profil ' + data.pengguna;
        el.replaceChildren(gambarAvatar);
      } else {
        el.textContent = data.pengguna.charAt(0).toUpperCase() || 'U';
      }
    });
    document.querySelectorAll('.role-user-pos').forEach(el => { el.textContent = data.role; });
    pesan(statusAkun, 'Informasi akun berhasil disimpan.', false);
  });

  const preferensi = baca(kunciPreferensi);
  const bahasa = document.getElementById('bahasa-pengaturan');
  const konfirmasi = document.getElementById('konfirmasi-sebelum-keluar');
  bahasa.value = preferensi.bahasa || 'id';
  konfirmasi.checked = preferensi.konfirmasiSebelumKeluar !== false;
  document.getElementById('form-preferensi').addEventListener('submit', kejadian => {
    kejadian.preventDefault();
    const data = { bahasa: bahasa.value, konfirmasiSebelumKeluar: konfirmasi.checked };
    const status = document.getElementById('status-preferensi');
    if (!simpan(kunciPreferensi, data)) {
      pesan(status, 'Preferensi tidak dapat disimpan di browser.', true);
      return;
    }
    localStorage.setItem('toycore_bahasa', data.bahasa);
    localStorage.setItem('toycore_konfirmasi_sebelum_keluar', String(data.konfirmasiSebelumKeluar));
    pesan(status, 'Preferensi berhasil disimpan.', false);
    if (!data.konfirmasiSebelumKeluar || window.confirm('Preferensi tersimpan. Kembali ke Dashboard?')) {
      window.location.href = 'pos-dashboard.html';
    }
  });
});
