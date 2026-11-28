const PEMBUAT = {
  nama: 'Nama Mahasiswa',
  nim: 'NIM Mahasiswa',
};

export default function Profile() {
  return (
    <div className="page">
      <header className="page-header"><h1>Profile</h1></header>
      <article className="profile-card">
        <div className="profile-icon" aria-hidden="true">♻</div>
        <h2>Audit Sampah</h2>
        <p>Tugas Akhir PWA Prak PPB.</p>
      </article>
      <section className="detail-card">
        <h2>Informasi Aplikasi</h2>
        <dl>
          <dt>Web Audit Sampah Setoran Daur Ulang</dt><dd>1.0.0</dd>
          <dt>Tech</dt><dd>React, Vite, Express, Supabase</dd>
        </dl>
      </section>
      <section className="detail-card">
        <h2>Pembuat</h2>
        <dl><dt>Nama</dt><dd>{PEMBUAT.nama}</dd><dt>NIM</dt><dd>{PEMBUAT.nim}</dd></dl>
      </section>
    </div>
  );
}
