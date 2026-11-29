/* Fungsi grafik sederhana yang dipakai di Dashboard dan Laporan. */
function tampilkanDiagramPenjualan(wadah, daftarTransaksi, jenisDiagram, pakaiTujuhHari) {
  if (!wadah) return;
  wadah.classList.remove('diagram-area--garis', 'diagram-area--lingkaran');

  const jumlahPerTanggal = {};
  daftarTransaksi.forEach(function (transaksi) {
    const tanggal = String(transaksi.tanggal || transaksi.waktu || '').slice(0, 10);
    if (!tanggal) return;
    const total = Number(String(transaksi.total || 0).replace(/[^0-9]/g, '')) || 0;
    jumlahPerTanggal[tanggal] = (jumlahPerTanggal[tanggal] || 0) + total;
  });

  let tanggalTampil = Object.keys(jumlahPerTanggal).sort();
  if (pakaiTujuhHari) {
    const hariTerakhir = [];
    for (let mundur = 6; mundur >= 0; mundur -= 1) {
      const tanggal = new Date();
      tanggal.setHours(0, 0, 0, 0);
      tanggal.setDate(tanggal.getDate() - mundur);
      hariTerakhir.push(tanggal.getFullYear() + '-' +
        String(tanggal.getMonth() + 1).padStart(2, '0') + '-' +
        String(tanggal.getDate()).padStart(2, '0'));
    }
    tanggalTampil = hariTerakhir;
  } else {
    tanggalTampil = tanggalTampil.slice(-7);
  }

  const punyaTransaksi = tanggalTampil.some(tanggal => jumlahPerTanggal[tanggal] > 0);
  if (!punyaTransaksi) {
    wadah.innerHTML = '<p class="grafik-kosong">Belum ada transaksi untuk ditampilkan.</p>';
    return;
  }

  const data = tanggalTampil.map(function (tanggal) {
    const tanggalBaca = new Date(tanggal + 'T00:00:00');
    const label = Number.isNaN(tanggalBaca.getTime()) ? tanggal :
      tanggalBaca.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short' });
    return { tanggal: tanggal, label: label, total: jumlahPerTanggal[tanggal] || 0 };
  });
  const totalSemua = data.reduce((jumlah, hari) => jumlah + hari.total, 0);
  const nilaiTertinggi = Math.max(1, ...data.map(hari => hari.total));

  if (jenisDiagram === 'garis') {
    gambarDiagramGaris(wadah, data, nilaiTertinggi);
    return;
  }
  if (jenisDiagram === 'lingkaran') {
    gambarDiagramLingkaran(wadah, data, totalSemua);
    return;
  }
  gambarDiagramBatang(wadah, data, nilaiTertinggi);
}

function rupiahUntukDiagram(nilai) {
  return 'Rp ' + Number(nilai || 0).toLocaleString('id-ID');
}

function teksAmanDiagram(teks) {
  return String(teks).replace(/[&<>"']/g, karakter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[karakter]);
}

function gambarDiagramBatang(wadah, data, nilaiTertinggi) {
  wadah.innerHTML = data.map(function (hari) {
    const tinggi = hari.total === 0 ? 2 : Math.max(4, Math.round(hari.total / nilaiTertinggi * 100));
    return '<div class="kolom-grafik-penjualan" title="' + teksAmanDiagram(hari.label + ': ' + rupiahUntukDiagram(hari.total)) + '">' +
      '<span class="nilai-grafik-penjualan">' + teksAmanDiagram(rupiahUntukDiagram(hari.total)) + '</span>' +
      '<div class="wadah-batang-grafik"><div class="batang-grafik-penjualan" style="height:' + tinggi + '%"></div></div>' +
      '<span class="label-grafik-penjualan">' + teksAmanDiagram(hari.label) + '</span></div>';
  }).join('');
}

function gambarDiagramGaris(wadah, data, nilaiTertinggi) {
  wadah.classList.add('diagram-area--garis');
  const lebar = 700;
  const tinggi = 235;
  const kiri = 54;
  const atas = 16;
  const lebarGaris = 620;
  const tinggiGaris = 150;
  const jarak = data.length > 1 ? lebarGaris / (data.length - 1) : 0;
  const titik = data.map(function (hari, indeks) {
    const x = data.length > 1 ? kiri + indeks * jarak : kiri + lebarGaris / 2;
    const y = atas + tinggiGaris - (hari.total / nilaiTertinggi) * tinggiGaris;
    return { x: x, y: y, hari: hari };
  });
  const kisi = [0, 0.5, 1].map(function (bagian) {
    const y = atas + tinggiGaris - bagian * tinggiGaris;
    return '<line x1="' + kiri + '" y1="' + y + '" x2="' + (kiri + lebarGaris) + '" y2="' + y + '" stroke="#e2e8f0" stroke-width="1" />';
  }).join('');
  const garis = titik.map(p => p.x + ',' + p.y).join(' ');
  const lingkaran = titik.map(function (titikGrafik) {
    return '<circle cx="' + titikGrafik.x + '" cy="' + titikGrafik.y + '" r="4" fill="#29415f"><title>' +
      teksAmanDiagram(titikGrafik.hari.label + ': ' + rupiahUntukDiagram(titikGrafik.hari.total)) + '</title></circle>';
  }).join('');
  const label = titik.map(function (titikGrafik) {
    return '<text x="' + titikGrafik.x + '" y="' + (atas + tinggiGaris + 28) + '" text-anchor="middle" fill="#334155" font-size="11">' +
      teksAmanDiagram(titikGrafik.hari.label) + '</text>';
  }).join('');

  wadah.innerHTML = '<div class="bungkus-svg-grafik"><svg class="svg-grafik-garis" viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="Grafik garis penjualan berdasarkan tanggal">' +
    kisi + '<polyline points="' + garis + '" fill="none" stroke="#29415f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />' + lingkaran + label + '</svg></div>';
}

function gambarDiagramLingkaran(wadah, data, totalSemua) {
  wadah.classList.add('diagram-area--lingkaran');
  const warna = ['#29415f', '#52708f', '#8297ad', '#b7c5d4', '#d59b4a', '#78a38c', '#bb7c7c'];
  let sudut = 0;
  const bagian = [];
  data.forEach(function (hari, indeks) {
    const besar = totalSemua > 0 ? hari.total / totalSemua * 360 : 0;
    bagian.push(warna[indeks % warna.length] + ' ' + sudut + 'deg ' + (sudut + besar) + 'deg');
    sudut += besar;
  });
  if (sudut < 360) bagian.push('#e2e8f0 ' + sudut + 'deg 360deg');

  const legenda = data.map(function (hari, indeks) {
    const persen = totalSemua ? Math.round(hari.total / totalSemua * 100) : 0;
    return '<li><span class="warna-legenda-grafik" style="background:' + warna[indeks % warna.length] + '"></span>' +
      '<span>' + teksAmanDiagram(hari.label) + '</span><strong>' + persen + '% · ' + teksAmanDiagram(rupiahUntukDiagram(hari.total)) + '</strong></li>';
  }).join('');

  wadah.innerHTML = '<div class="diagram-lingkaran" role="img" aria-label="Diagram lingkaran penjualan berdasarkan tanggal" style="background:conic-gradient(' + bagian.join(',') + ')"></div>' +
    '<ul class="legenda-diagram-lingkaran">' + legenda + '</ul>';
}
