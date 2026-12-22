/**
 * Portfolio JavaScript
 * Author: Faqih Afivan Birayudha
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. THEME TOGGLE (Dark / Light Mode) ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Check saved theme or default to light (matching reference)
    const savedTheme = localStorage.getItem('faqih_theme') || 'light';
    htmlElement.setAttribute('data-theme', savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('faqih_theme', newTheme);
        showToast(`Tema diganti ke mode ${newTheme === 'dark' ? 'Gelap (Dark)' : 'Terang (Light)'}`);
    });

    // --- 2. MOBILE NAVIGATION DRAWER ---
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Close menu on outside click
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // --- 3. NAVBAR SCROLL EFFECT & ACTIVE LINK SPY ---
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link spy
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });

        // Back to top button visibility
        const backToTop = document.getElementById('back-to-top');
        if (backToTop) {
            if (window.scrollY > 400) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        }
    });

    // Back to top click
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- 4. SUBTLE HERO PARALLAX, SCROLL REVEAL & SKILL BARS ---
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Gentle cursor parallax on hero geometric shapes & portrait
    function initHeroParallax() {
        const area = document.getElementById('hero-parallax');
        if (!area || prefersReducedMotion || !hasFinePointer) return;
        const layers = area.querySelectorAll('[data-depth]');
        if (!layers.length) return;

        window.addEventListener('pointermove', (e) => {
            const nx = (e.clientX / window.innerWidth) - 0.5;
            const ny = (e.clientY / window.innerHeight) - 0.5;
            layers.forEach(el => {
                const depth = parseFloat(el.getAttribute('data-depth') || '0.03');
                const tx = (nx * depth * 420).toFixed(1);
                const ty = (ny * depth * 320).toFixed(1);
                el.style.translate = `${tx}px ${ty}px`;
            });
        }, { passive: true });
    }

    // Scroll reveal + animated skill meters
    function initScrollReveal() {
        const reveals = document.querySelectorAll('.reveal');
        const skillFills = document.querySelectorAll('.skill-fill');

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            reveals.forEach(el => el.classList.add('in-view'));
            skillFills.forEach(el => { el.style.width = (el.dataset.level || 0) + '%'; });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    entry.target.querySelectorAll('.skill-fill').forEach(fill => {
                        fill.style.width = (fill.dataset.level || 0) + '%';
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.14 });

        reveals.forEach(el => observer.observe(el));
    }

    function initSmartImageFallback() {
        document.querySelectorAll('img').forEach(img => {
            img.addEventListener('error', function handleError() {
                if (this.dataset.fallbackApplied) return;
                this.dataset.fallbackApplied = 'true';
                const alt = this.getAttribute('alt') || 'Pratinjau gambar';
                const fallback = document.createElement('div');
                fallback.style.cssText = 'width:100%;height:100%;min-height:140px;display:flex;align-items:center;justify-content:center;padding:1rem;text-align:center;color:var(--text-muted);font-size:0.8rem;';
                fallback.textContent = alt;
                if (this.parentElement) {
                    this.style.display = 'none';
                    this.parentElement.appendChild(fallback);
                }
            });
        });
    }

    initHeroParallax();
    initScrollReveal();
    initSmartImageFallback();

    // --- 5. PROJECT FILTERING ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category');
                if (filterValue === 'all' || (categories && categories.includes(filterValue))) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 200);
                }
            });
        });
    });

    // --- 6. PROJECT DETAIL MODAL & SCREENSHOT GALLERY ---
    const projectData = {
        'asetra': {
            title: 'ASETRA - Asset Management System',
            badge: 'Laravel • Web Application',
            desc: 'ASETRA adalah sistem manajemen aset dan inventaris terpadu berbasis web yang dirancang untuk membantu institusi atau organisasi mendata barang, pelacakan mutasi lokasi, pengelolaan kategori aset, pencatatan pengadaan baru, cetak label KIR, dan pelaporan berkala secara akurat dan terstruktur.',
            screenshots: [
                { src: 'assets/screenshots/asetra/desktop-02-dashboard.webp', title: 'Dashboard Statistik & Nilai Inventaris (Desktop)', desc: 'Ringkasan total aset aktif, nilai inventaris, peminjaman aktif, dan grafik pengadaan.' },
                { src: 'assets/screenshots/asetra/desktop-03-items.webp', title: 'Katalog Master Barang & Inventaris (Desktop)', desc: 'Tabel data aset lengkap dengan filter kategori, kondisi fisik, lokasi ruangan, serta pencarian cepat.' },
                { src: 'assets/screenshots/asetra/desktop-04-reports.webp', title: 'Laporan Analitik & Ekspor Dokumen (Desktop)', desc: 'Ekspor laporan inventaris berkala ke format PDF dan Excel untuk audit dan pertanggungjawaban.' },
                { src: 'assets/screenshots/asetra/desktop-01-hero.webp', title: 'Halaman Login Terpusat (Desktop)', desc: 'Autentikasi akun pengguna & staf inventaris dengan sistem keamanan sesi terpadu.' },
                { src: 'assets/screenshots/asetra/mobile-02-dashboard.webp', title: 'Dashboard Statistik ASETRA (Mobile)', desc: 'Tampilan responsif mobile untuk memantau kondisi fisik unit aset dan peminjaman.' },
                { src: 'assets/screenshots/asetra/mobile-03-items.webp', title: 'Katalog Barang (Mobile)', desc: 'Pencarian dan pengecekan status unit aset langsung dari smartphone.' },
                { src: 'assets/screenshots/asetra/mobile-04-reports.webp', title: 'Laporan & Ekspor (Mobile)', desc: 'Akses ringkasan laporan dan arsip semester dari perangkat mobile.' },
                { src: 'assets/screenshots/asetra/mobile-01-hero.webp', title: 'Halaman Login (Mobile)', desc: 'Antarmuka login bersih dan ramah sentuhan.' }
            ],
            architecture: [
                { layer: 'Backend Framework', tech: 'Laravel (PHP 8.2+)' },
                { layer: 'Database Layer', tech: 'MySQL / MariaDB (Relational Model)' },
                { layer: 'Frontend & UI', tech: 'Blade Templates, Bootstrap, Custom CSS' },
                { layer: 'Export Engine', tech: 'Barryvdh/DomPDF, Laravel-Excel' }
            ],
            features: [
                'Pencatatan data aset lengkap (kode register, kondisi fisik, tanggal perolehan, nilai aset).',
                'Kategorisasi aset dan penempatan lokasi ruangan/departemen secara hierarkis.',
                'Riwayat mutasi, pemeliharaan berkala, dan perbaikan aset.',
                'Cetak Kartu Inventaris Ruangan (KIR) dan label barcode aset terstandarisasi.',
                'Ekspor rekapitulasi laporan inventaris ke format PDF dan spreadsheet Excel.',
                'Manajemen hak akses berbasis peran (Admin, Staf Inventaris, Pengguna).'
            ],
            tech: ['Laravel', 'PHP', 'MySQL', 'Blade UI', 'JavaScript', 'Bootstrap', 'DomPDF', 'Excel Export'],
            linkType: 'internal'
        },
        'sibeka': {
            title: 'SiBeKa - Sistem Bimbingan Konseling',
            badge: 'SMKN 3 Palu • Education System (Laravel 11.x)',
            desc: 'SiBeKa (Sistem Bimbingan dan Konseling) dikembangkan khusus untuk mendukung layanan guru BK dan staf tata usaha di SMKN 3 Palu. Sistem ini mendigitalisasi catatan pembinaan, pemantauan perilaku siswa, catatan pelanggaran dan prestasi, portal pencarian SP publik, serta dashboard multi-role.',
            screenshots: [
                { src: 'assets/screenshots/sibeka/desktop-03-dashboard.webp', title: 'Dashboard Utama Operator Tata Usaha (Desktop)', desc: 'Panel administrasi 2.308 siswa aktif, 72 rombel, tren surat peringatan, dan absensi harian.' },
                { src: 'assets/screenshots/sibeka/desktop-04-siswa.webp', title: 'Manajemen Data Siswa & Filter Rombel (Desktop)', desc: 'Tabel data induk siswa lengkap dengan pencarian cepat, filter jurusan, dan aksi pembinaan.' },
                { src: 'assets/screenshots/sibeka/desktop-01-hero.webp', title: 'Portal Pencarian Surat Peringatan (SP) Publik (Desktop)', desc: 'Layanan publik cepat untuk memverifikasi dan melacak status pembinaan atau SP siswa secara transparan.' },
                { src: 'assets/screenshots/sibeka/desktop-02-login.webp', title: 'Halaman Login Multi-Role (Desktop)', desc: 'Portal autentikasi aman untuk Operator TU, Guru BK, Kepala Sekolah, dan Wali Kelas.' },
                { src: 'assets/screenshots/sibeka/mobile-03-dashboard.webp', title: 'Dashboard Operator (Mobile)', desc: 'Tampilan responsif mobile untuk memantau metrik bimbingan konseling harian.' },
                { src: 'assets/screenshots/sibeka/mobile-04-siswa.webp', title: 'Data Siswa (Mobile)', desc: 'Akses cepat profil dan riwayat siswa dari perangkat mobile.' },
                { src: 'assets/screenshots/sibeka/mobile-01-hero.webp', title: 'Pencarian SP Publik (Mobile)', desc: 'Portal verifikasi SP publik yang mudah digunakan orang tua melalui ponsel.' },
                { src: 'assets/screenshots/sibeka/mobile-02-login.webp', title: 'Halaman Login (Mobile)', desc: 'Autentikasi multi-role yang dioptimalkan untuk layar smartphone.' }
            ],
            architecture: [
                { layer: 'Backend Framework', tech: 'Laravel 11.x (PHP 8.2+)' },
                { layer: 'Database', tech: 'MySQL / MariaDB (Relational RDBMS)' },
                { layer: 'Frontend UI', tech: 'HTML5, CSS3, JavaScript (ES6+), Bootstrap 5.3, FontAwesome 6' },
                { layer: 'Libraries & Engines', tech: 'Chart.js (Grafik), Barryvdh/DomPDF, Maatwebsite/Laravel-Excel, TomSelect (Auto-complete)' }
            ],
            features: [
                'Buku catatan konseling digital dengan proteksi kerahasiaan data pembinaan siswa.',
                'Portal pencarian publik mandiri untuk mengecek status tindak lanjut Surat Peringatan (SP).',
                'Dashboard khusus 4 role pengguna: Operator TU, Guru BK, Kepala Sekolah, dan Wali Kelas.',
                'Visualisasi grafik dan analitik statistik kasus bimbingan siswa menggunakan Chart.js.',
                'Ekspor dan impor rekapitulasi data konseling otomatis via DomPDF dan Laravel-Excel.',
                'Input pilihan siswa dan kategori dinamis dengan auto-complete TomSelect.'
            ],
            tech: ['Laravel 11.x', 'PHP 8.2+', 'MySQL', 'Bootstrap 5.3', 'Chart.js', 'DomPDF', 'Laravel Excel', 'TomSelect'],
            linkType: 'internal'
        },
        'simba': {
            title: 'SIMBA - Sistem Minat Bakat & Prestasi',
            badge: 'Extracurricular & Talent Platform (Laravel 12 + React 19)',
            desc: 'SIMBA adalah platform web komprehensif untuk mendata, mengelola, dan memonitor keikutsertaan siswa dalam kegiatan ekstrakurikuler, kejuaraan lomba, serta riwayat penghargaan/prestasi yang diraih. Dibangun dengan arsitektur hybrid React 19 + Inertia.js untuk portal publik dan Blade Templates untuk manajemen admin.',
            screenshots: [
                { src: 'assets/screenshots/simba/desktop-01-hero.webp', title: 'Landing Page Hero & Showcase Talenta (Desktop)', desc: 'Antarmuka publik interaktif berbasis React 19 + Tailwind CSS dengan pencarian talenta dan prestasi.' },
                { src: 'assets/screenshots/simba/desktop-02-explorer.webp', title: 'Explorer Portofolio & Prestasi Siswa (Desktop)', desc: 'Etalase karya dan rekam jejak prestasi siswa lintas kategori lomba.' },
                { src: 'assets/screenshots/simba/desktop-03-dashboard.webp', title: 'Dashboard Kontrol & Analitik Admin (Desktop)', desc: 'Panel kendali utama dengan antrean verifikasi prestasi, grafik pertumbuhan, dan distribusi bidang.' },
                { src: 'assets/screenshots/simba/desktop-04-students.webp', title: 'Manajemen Data Siswa & Akun (Desktop)', desc: 'Tabel pengelolaan data induk siswa, aktivasi akun, dan akses portofolio digital.' },
                { src: 'assets/screenshots/simba/mobile-01-hero.webp', title: 'Landing Page Hero (Mobile)', desc: 'Tampilan mobile showcase talenta dan prestasi SMKN 3 Palu.' },
                { src: 'assets/screenshots/simba/mobile-02-explorer.webp', title: 'Explorer Portofolio (Mobile)', desc: 'Penjelajah portofolio dan prestasi responsif di layar ponsel.' },
                { src: 'assets/screenshots/simba/mobile-03-dashboard.webp', title: 'Dashboard Admin (Mobile)', desc: 'Monitoring ringkasan prestasi dan antrean kurasi dari mobile.' },
                { src: 'assets/screenshots/simba/mobile-04-students.webp', title: 'Manajemen Siswa (Mobile)', desc: 'Pengelolaan data siswa yang rapi pada layar 390px.' }
            ],
            architecture: [
                { layer: 'Backend', tech: 'Laravel 12 (PHP 8.3)' },
                { layer: 'Frontend Publik', tech: 'React 19 + Inertia.js + Tailwind CSS + Vite' },
                { layer: 'Frontend Admin', tech: 'Blade Templates + Custom CSS + Bootstrap Icons' },
                { layer: 'Database', tech: 'MySQL 8.4' },
                { layer: 'PDF Engine', tech: 'Barryvdh/DomPDF' },
                { layer: 'Excel Engine', tech: 'Maatwebsite/Laravel-Excel' },
                { layer: 'Authentication', tech: 'Laravel Built-in Session Auth' }
            ],
            features: [
                'Frontend publik modern berbasis React 19 + Inertia.js untuk pengalaman pengguna SPA yang cepat dan mulus.',
                'Etalase portofolio digital publik dan explorer prestasi siswa dengan filter multi-kategori.',
                'Verifikasi keaslian sertifikat & CV resmi berbasis QR Code scanner instan.',
                'Panel admin terstruktur menggunakan Blade Templates untuk pengelolaan ekstrakurikuler, delegasi lomba, dan medali.',
                'Ekspor portofolio dan resume resmi siswa dalam format PDF (DomPDF) dan Excel.',
                'Sistem autentikasi aman dengan multi-level user privilege.'
            ],
            tech: ['Laravel 12', 'React 19', 'Inertia.js', 'Tailwind CSS', 'Vite', 'MySQL 8.4', 'PHP 8.3', 'DomPDF', 'Laravel-Excel'],
            linkType: 'internal'
        },
        'archpoint': {
            title: 'Archpoint System - Archery Club Management',
            badge: 'Sport Club Management & Analytics',
            desc: 'Archpoint System adalah platform manajemen perkumpulan olahraga panahan modern. Aplikasi ini mempermudah klub dalam mengelola keanggotaan atlet panahan, mencatat skor seri latihan dan kejuaraan, serta menampilkan visualisasi analitik leaderboard performa pemanah.',
            screenshots: [
                { src: 'assets/screenshots/archpoint/desktop-02-dashboard.webp', title: 'Dashboard Personal Atlet Panahan (Desktop)', desc: 'Pantauan performa individu atlet, skor rata-rata panahan, dan pencapaian target personal.' },
                { src: 'assets/screenshots/archpoint/desktop-03-leaderboard.webp', title: 'Leaderboard Akurasi Klub (Desktop)', desc: 'Klasemen performa akurasi panahan internal klub berdasarkan hasil skor terverifikasi.' },
                { src: 'assets/screenshots/archpoint/desktop-04-results.webp', title: 'Riwayat Pertandingan & Rekap Skor (Desktop)', desc: 'Pencatatan skor per pertandingan dan riwayat hasil kejuaraan atlet.' },
                { src: 'assets/screenshots/archpoint/desktop-01-hero.webp', title: 'Landing Page Archpoint Club (Desktop)', desc: 'Halaman beranda modern untuk memperkenalkan profil klub panahan dan program pembinaan.' },
                { src: 'assets/screenshots/archpoint/mobile-02-dashboard.webp', title: 'Dashboard Atlet (Mobile)', desc: 'Pantauan statistik latihan dan performa personal melalui smartphone.' },
                { src: 'assets/screenshots/archpoint/mobile-03-leaderboard.webp', title: 'Leaderboard Klub (Mobile)', desc: 'Klasemen peringkat atlet responsif pada layar mobile.' },
                { src: 'assets/screenshots/archpoint/mobile-04-results.webp', title: 'Riwayat Pertandingan (Mobile)', desc: 'Akses cepat histori skor pertandingan saat berada di lapangan.' },
                { src: 'assets/screenshots/archpoint/mobile-01-hero.webp', title: 'Landing Page (Mobile)', desc: 'Tampilan beranda klub panahan yang tajam pada mobile.' }
            ],
            architecture: [
                { layer: 'Backend Framework', tech: 'Laravel (PHP 8.2+)' },
                { layer: 'Database Layer', tech: 'MySQL / MariaDB' },
                { layer: 'Frontend UI', tech: 'Blade Templates, Custom CSS, Bootstrap' },
                { layer: 'Analytics Engine', tech: 'Chart.js (Hit Rate & Score Trend)' }
            ],
            features: [
                'Manajemen profil atlet dan divisi busur (Recurve, Compound, Barebow, Standar Bow).',
                'Input skor penilaian target panahan secara real-time per seri/rambahan.',
                'Grafik visualisasi tren akurasi dan perkembangan skor atlet menggunakan Chart.js.',
                'Leaderboard akurasi dan klasemen klub otomatis berdasarkan akumulasi poin.',
                'Manajemen jadwal latihan bersama, turnamen internal, dan data keikutsertaan event.'
            ],
            tech: ['Laravel', 'PHP', 'MySQL', 'Charts.js', 'Blade UI', 'Bootstrap'],
            linkType: 'internal'
        },
        'metroPos': {
            title: 'Metro POS - Point of Sale & Self-Order System',
            badge: 'Retail & Financial Transaction (POS)',
            desc: 'Metro POS adalah aplikasi kasir dan sistem pemesanan modern yang dirancang untuk toko ritel, cafe, dan resto. Menyediakan transaksi kasir kilat, manajemen katalog produk, pelacakan stok otomatis, grafik omzet harian/bulanan, penutupan kasir Z-Report & cetak struk thermal, serta portal pemesanan mandiri (Self-Order) via mobile.',
            screenshots: [
                { src: 'assets/screenshots/metropos/desktop-01-hero.webp', title: 'Interface Kasir POS & Transaksi Cepat (Desktop)', desc: 'Antarmuka kasir cepat dengan filter kategori, diskon, QRIS/Cash, dan keranjang belanja multi-tab.' },
                { src: 'assets/screenshots/metropos/desktop-02-products.webp', title: 'Manajemen Produk & Stok (Desktop)', desc: 'Katalog inventori produk toko dengan penetapan harga jual, status aktif, dan restok instan.' },
                { src: 'assets/screenshots/metropos/desktop-03-reports.webp', title: 'Riwayat Transaksi & Laporan Z-Report (Desktop)', desc: 'Ringkasan omzet, riwayat penjualan harian, dan tombol cetak Z-Report.' },
                { src: 'assets/screenshots/metropos/desktop-04-self-order.webp', title: 'Self-Order Pelanggan QR Meja (Desktop)', desc: 'Portal pemesanan mandiri pelanggan per nomor meja tanpa antre di kasir.' },
                { src: 'assets/screenshots/metropos/mobile-01-hero.webp', title: 'Interface Kasir POS (Mobile)', desc: 'Tampilan POS responsif untuk tablet maupun ponsel kasir.' },
                { src: 'assets/screenshots/metropos/mobile-02-products.webp', title: 'Manajemen Produk (Mobile)', desc: 'Kontrol stok dan katalog langsung dari perangkat mobile.' },
                { src: 'assets/screenshots/metropos/mobile-03-reports.webp', title: 'Riwayat Transaksi (Mobile)', desc: 'Ringkasan omzet dan laporan penjualan mobile.' },
                { src: 'assets/screenshots/metropos/mobile-04-self-order.webp', title: 'Self-Order Pelanggan (Mobile)', desc: 'Pengalaman utama pelanggan memesan menu lewat scan QR di meja.' }
            ],
            architecture: [
                { layer: 'Backend Framework', tech: 'Laravel / PHP (RESTful & Session)' },
                { layer: 'Database', tech: 'MySQL (Relational Schema Transaction)' },
                { layer: 'Frontend UI', tech: 'JavaScript ES6+, Bootstrap 5, Mobile Viewport' },
                { layer: 'Printing & Reports', tech: 'Thermal Receipt ESC/POS & Chart Analytics' }
            ],
            features: [
                'Antarmuka kasir cepat (Point of Sale) dengan pencarian barcode/nama produk instan.',
                'Portal Self-Order Mobile bagi pelanggan dengan antarmuka mobile-friendly via QR Code.',
                'Manajemen master data produk, kategori, stok minimum alert, dan harga grosir/eceran.',
                'Laporan penutupan kasir otomatis (Z-Report) dan pencetakan struk transaksi thermal.',
                'Visualisasi grafik omzet harian, keuntungan kotor, dan ringkasan produk terlaris.'
            ],
            tech: ['Laravel / PHP', 'MySQL', 'JavaScript', 'Bootstrap', 'Thermal Print', 'Chart.js'],
            linkType: 'github',
            linkUrl: 'https://github.com/faqihafivan'
        },
        'pos': {
            // Alias for metroPos
            title: 'Metro POS - Point of Sale & Self-Order System',
            badge: 'Retail & Financial Transaction (POS)',
            desc: 'Metro POS adalah aplikasi kasir dan sistem pemesanan modern yang dirancang untuk toko ritel, cafe, dan resto. Menyediakan transaksi kasir kilat, manajemen katalog produk, pelacakan stok otomatis, grafik omzet harian/bulanan, penutupan kasir Z-Report & cetak struk thermal, serta portal pemesanan mandiri (Self-Order) via mobile.',
            screenshots: [
                { src: 'assets/screenshots/metropos/desktop-01-hero.webp', title: 'Interface Kasir POS & Transaksi Cepat (Desktop)', desc: 'Antarmuka kasir cepat dengan filter kategori, diskon, QRIS/Cash, dan keranjang belanja multi-tab.' },
                { src: 'assets/screenshots/metropos/desktop-02-products.webp', title: 'Manajemen Produk & Stok (Desktop)', desc: 'Katalog inventori produk toko dengan penetapan harga jual, status aktif, dan restok instan.' },
                { src: 'assets/screenshots/metropos/desktop-03-reports.webp', title: 'Riwayat Transaksi & Laporan Z-Report (Desktop)', desc: 'Ringkasan omzet, riwayat penjualan harian, dan tombol cetak Z-Report.' },
                { src: 'assets/screenshots/metropos/desktop-04-self-order.webp', title: 'Self-Order Pelanggan QR Meja (Desktop)', desc: 'Portal pemesanan mandiri pelanggan per nomor meja tanpa antre di kasir.' },
                { src: 'assets/screenshots/metropos/mobile-01-hero.webp', title: 'Interface Kasir POS (Mobile)', desc: 'Tampilan POS responsif untuk tablet maupun ponsel kasir.' },
                { src: 'assets/screenshots/metropos/mobile-02-products.webp', title: 'Manajemen Produk (Mobile)', desc: 'Kontrol stok dan katalog langsung dari perangkat mobile.' },
                { src: 'assets/screenshots/metropos/mobile-03-reports.webp', title: 'Riwayat Transaksi (Mobile)', desc: 'Ringkasan omzet dan laporan penjualan mobile.' },
                { src: 'assets/screenshots/metropos/mobile-04-self-order.webp', title: 'Self-Order Pelanggan (Mobile)', desc: 'Pengalaman utama pelanggan memesan menu lewat scan QR di meja.' }
            ],
            architecture: [
                { layer: 'Backend Framework', tech: 'Laravel / PHP (RESTful & Session)' },
                { layer: 'Database', tech: 'MySQL (Relational Schema Transaction)' },
                { layer: 'Frontend UI', tech: 'JavaScript ES6+, Bootstrap 5, Mobile Viewport' },
                { layer: 'Printing & Reports', tech: 'Thermal Receipt ESC/POS & Chart Analytics' }
            ],
            features: [
                'Antarmuka kasir cepat (Point of Sale) dengan pencarian barcode/nama produk instan.',
                'Portal Self-Order Mobile bagi pelanggan dengan antarmuka mobile-friendly via QR Code.',
                'Manajemen master data produk, kategori, stok minimum alert, dan harga grosir/eceran.',
                'Laporan penutupan kasir otomatis (Z-Report) dan pencetakan struk transaksi thermal.',
                'Visualisasi grafik omzet harian, keuntungan kotor, dan ringkasan produk terlaris.'
            ],
            tech: ['Laravel / PHP', 'MySQL', 'JavaScript', 'Bootstrap', 'Thermal Print', 'Chart.js'],
            linkType: 'github',
            linkUrl: 'https://github.com/faqihafivan'
        },
        'pockito': {
            title: 'Pockito - Smart Budgeting & Expense Tracker',
            badge: 'Personal Finance & Modern Neobrutalism (Saweria Theme)',
            desc: 'Pockito adalah aplikasi manajemen keuangan pribadi cerdas yang dirancang dengan antarmuka neobrutalisme modern (Saweria theme). Menyediakan alokasi anggaran metode 50/30/20 (Needs, Wants, Savings) dengan kalkulasi integer presisi bebas floating-point error, sistem kantong (custom pockets), pelacakan pengeluaran instan, savings goals (target tabungan), kalender pengeluaran, sinkronisasi hybrid Supabase (PostgreSQL dengan Row Level Security) dan LocalStorage offline-first, serta ekspor data riwayat transaksi ke CSV.',
            screenshots: [
                { src: 'assets/screenshots/pockito/desktop-02-dashboard.webp', title: 'Dashboard Utama & Alokasi Kantong (Desktop)', desc: 'Dashboard neobrutalisme interaktif menampilkan ringkasan saldo, alokasi 50/30/20, dan aksi cepat.' },
                { src: 'assets/screenshots/pockito/desktop-03-budget.webp', title: 'Perencanaan Budget 50/30/20 (Desktop)', desc: 'Pengaturan limit dan persentase alokasi kebutuhan, keinginan, serta tabungan.' },
                { src: 'assets/screenshots/pockito/desktop-04-transactions.webp', title: 'Riwayat Transaksi & Mutasi (Desktop)', desc: 'Pencatatan arus kas masuk/keluar dengan filter kategori dan ekspor CSV.' },
                { src: 'assets/screenshots/pockito/desktop-01-hero.webp', title: 'Halaman Welcome Pockito (Desktop)', desc: 'Onboarding pengguna baru dengan opsi mode demo lokal maupun akun cloud Supabase.' },
                { src: 'assets/screenshots/pockito/mobile-02-dashboard.webp', title: 'Dashboard Pockito (Mobile)', desc: 'Navigasi keuangan harian yang ringkas dan nyaman di layar smartphone.' },
                { src: 'assets/screenshots/pockito/mobile-03-budget.webp', title: 'Budgeting 50/30/20 (Mobile)', desc: 'Kontrol anggaran kantong langsung dari ponsel.' },
                { src: 'assets/screenshots/pockito/mobile-04-transactions.webp', title: 'Riwayat Transaksi (Mobile)', desc: 'Pencatatan pengeluaran instan saat beraktivitas.' },
                { src: 'assets/screenshots/pockito/mobile-01-hero.webp', title: 'Halaman Welcome (Mobile)', desc: 'Tampilan pembuka Pockito responsif di 390px.' }
            ],
            architecture: [
                { layer: 'Frontend Framework', tech: 'React 19 + TypeScript + Vite' },
                { layer: 'Styling & Design System', tech: 'Tailwind CSS (Saweria Admin Neobrutalism Theme)' },
                { layer: 'Backend & Database', tech: 'Supabase (PostgreSQL with Row Level Security - RLS)' },
                { layer: 'Data Persistence', tech: 'Hybrid Offline-First (LocalStorage & Supabase Sync)' },
                { layer: 'Testing & Quality', tech: 'Vitest (100% Green Unit Tests)' },
                { layer: 'Mobile Ready', tech: 'Capacitor-Ready PWA / Hybrid Mobile' }
            ],
            features: [
                'Alokasi anggaran pintar 50/30/20 (Needs, Wants, Savings) dengan kalkulasi integer presisi.',
                'Sistem kantong fleksibel (custom pockets) dan pelacakan riwayat mutasi keuangan harian.',
                'Fitur Savings Goals dengan indikator progres visual pencapaian target tabungan.',
                'Arsitektur hybrid Supabase PostgreSQL dengan Row Level Security (RLS) dan offline LocalStorage.',
                'Ekspor riwayat transaksi ke CSV & backup data dengan sekali klik.',
                'Unit test komprehensif dengan Vitest (100% passing tests) menjamin kehandalan logika matematika finansial.'
            ],
            tech: ['React 19', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Vitest', 'Vite'],
            linkType: 'live',
            linkUrl: 'https://pockito.vercel.app'
        },
        'asalFoto': {
            title: 'Asal Foto - Digital Disposable Camera for Events',
            badge: 'Event Camera & 1D-LUT Deep B&W Filter (React 18 + Canvas)',
            desc: 'Asal Foto adalah kamera web sekali pakai bergaya analog untuk acara pernikahan/event. Dilengkapi fitur Planned Candid (Retake tanpa memotong kuota roll), Live Photo 1.8 detik via MediaRecorder, filter Editorial Deep B&W berbasis algoritma 1D-LUT di Canvas 2D, efek suara rana mekanis Web Audio API, galeri event, serta mode Live Wall.',
            screenshots: [
                { src: 'assets/screenshots/asal-foto/desktop-01-hero.webp', title: 'Landing Page Asal Foto (Desktop)', desc: 'Halaman pengenalan konsep kamera analog digital untuk event dan panduan tamu.' },
                { src: 'assets/screenshots/asal-foto/desktop-02-camera.webp', title: 'Viewfinder Kamera & Filter B&W (Desktop)', desc: 'Antarmuka kamera analog 35mm dengan live stream MediaStream, kuota roll, dan tombol shutter.' },
                { src: 'assets/screenshots/asal-foto/desktop-03-gallery.webp', title: 'Galeri Roll Foto Event (Desktop)', desc: 'Galeri koleksi foto yang telah dijepret dan disimpan ke dalam roll acara.' },
                { src: 'assets/screenshots/asal-foto/desktop-04-livewall.webp', title: 'Mode Live Wall Proyektor (Desktop)', desc: 'Tampilan dinding foto langsung untuk layar panggung atau proyektor acara.' },
                { src: 'assets/screenshots/asal-foto/mobile-01-hero.webp', title: 'Landing Page (Mobile)', desc: 'Pengalaman pembuka yang dirancang mobile-first bagi tamu event.' },
                { src: 'assets/screenshots/asal-foto/mobile-02-camera.webp', title: 'Viewfinder Kamera 100dvh (Mobile)', desc: 'Layar kamera penuh di smartphone dengan kontrol lensa dan indikator sisa roll.' },
                { src: 'assets/screenshots/asal-foto/mobile-03-gallery.webp', title: 'Galeri Event (Mobile)', desc: 'Penjelajah hasil foto analog dari ponsel tamu.' },
                { src: 'assets/screenshots/asal-foto/mobile-04-livewall.webp', title: 'Live Wall (Mobile)', desc: 'Pratinjau Live Wall responsif pada layar 390px.' }
            ],
            architecture: [
                { layer: 'Frontend Framework', tech: 'React 18 + Vite 6 + Tailwind CSS' },
                { layer: 'Media & Filter Engine', tech: 'HTML5 getUserMedia, Canvas 2D 1D-LUT, MediaRecorder API' },
                { layer: 'Audio Engine', tech: 'Web Audio API Synthesizer (Mechanical Shutter Sound)' },
                { layer: 'Backend / Sync', tech: 'Supabase JS + LocalStorage Resilient Persistence' },
                { layer: 'Testing', tech: 'Node Test Runner (Unit LUT) + Playwright E2E' }
            ],
            features: [
                'Filter Editorial Deep B&W berbasis Look-Up Table (1D-LUT) 256 nilai di HTML5 Canvas 2D.',
                'Mekanisme Planned Candid (Snap, Peek, Retake bebas, dan Keep ke roll film).',
                'Perekaman gerak Live Photo 1.8 detik dan sintesis suara jepretan rana mekanis.',
                'Galeri event terintegrasi QR meja dan tampilan proyektor Live Wall real-time.'
            ],
            tech: ['React 18', 'Vite', 'Canvas 2D', 'getUserMedia', 'Web Audio API', 'Supabase', 'Playwright'],
            linkType: 'live',
            linkUrl: 'https://asal-foto.vercel.app'
        },
        'pixbooth': {
            title: 'Pixbooth - Interactive Web Photobooth Studio',
            badge: '4-Step Photobooth Wizard (React 19 + Tailwind v4)',
            desc: 'Pixbooth adalah studio photobooth berbasis browser 4 langkah (Beranda → Jumlah Frame → Kamera & Filter → Editor Frame & Unduh HD). Mendukung layout Classic 4-Strip, timer otomatis, filter film real-time, QR Live Photo Viewer, serta panel admin untuk manajemen frame dan konfigurasi promo.',
            screenshots: [
                { src: 'assets/screenshots/pixbooth/desktop-01-hero.webp', title: 'Landing Page Pixbooth (Desktop)', desc: 'Beranda editorial retro photobooth dengan pilihan cepat layout strip dan alur 4 langkah.' },
                { src: 'assets/screenshots/pixbooth/desktop-02-layout.webp', title: 'Pemilihan Jumlah Pose & Layout (Desktop)', desc: 'Langkah memilih rasio strip dan jumlah pose sebelum membuka kamera.' },
                { src: 'assets/screenshots/pixbooth/desktop-03-capture.webp', title: 'Kamera & Filter Film Real-Time (Desktop)', desc: 'Pengambilan foto otomatis 4 pose dengan pilihan filter Normal/Mono/Golden Film/Pastel/90s Retro.' },
                { src: 'assets/screenshots/pixbooth/desktop-04-admin.webp', title: 'Panel Login Admin Pixbooth (Desktop)', desc: 'Pintu masuk dashboard manajemen frame kustom, konfigurasi iklan, dan promo.' },
                { src: 'assets/screenshots/pixbooth/mobile-01-hero.webp', title: 'Landing Page (Mobile)', desc: 'Tampilan beranda photobooth yang proporsional di smartphone.' },
                { src: 'assets/screenshots/pixbooth/mobile-02-layout.webp', title: 'Pemilihan Layout (Mobile)', desc: 'Pilihan format strip foto yang nyaman disentuh di mobile.' },
                { src: 'assets/screenshots/pixbooth/mobile-03-capture.webp', title: 'Kamera & Filter (Mobile)', desc: 'Pengambilan pose otomatis dengan timer 3s/5s/10s di ponsel.' },
                { src: 'assets/screenshots/pixbooth/mobile-04-admin.webp', title: 'Login Admin (Mobile)', desc: 'Akses manajemen frame dari perangkat mobile.' }
            ],
            architecture: [
                { layer: 'Frontend Framework', tech: 'React 19 + Vite 8 + Tailwind CSS v4' },
                { layer: 'Media Capture', tech: 'HTML5 MediaStream API + Canvas Photostrip Composer' },
                { layer: 'QR & Sharing', tech: 'QRCode Generator & Live Photo Session Viewer' },
                { layer: 'Monetization & Admin', tech: 'Custom Frame Overrides, Pro Pass & Admin Route (/admin)' }
            ],
            features: [
                'Alur wizard 4 langkah intuitif dari pemilihan pose hingga unduh PNG HD.',
                'Filter film real-time dengan slider intensitas dan tombol perbandingan Before/After.',
                'Dukungan timer otomatis (3s/5s/10s), mirror kamera depan, dan upload galeri.',
                'Dashboard admin terpisah (/admin) untuk mengelola frame kustom dan konfigurasi.'
            ],
            tech: ['React 19', 'Vite 8', 'Tailwind CSS v4', 'MediaStream', 'Canvas 2D', 'QRCode'],
            linkType: 'live',
            linkUrl: 'https://pixboot.vercel.app'
        }
    };

    const projectModal = document.getElementById('project-modal');
    const modalBodyContent = document.getElementById('modal-body-content');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    // Lightbox Elements
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
    const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
    const lightboxNextBtn = document.getElementById('lightbox-next-btn');

    let currentProjectScreenshots = [];
    let currentScreenshotIndex = 0;

    // Helper to render active gallery image in project modal
    function updateGalleryView(index) {
        if (!currentProjectScreenshots || currentProjectScreenshots.length === 0) return;
        
        currentScreenshotIndex = (index + currentProjectScreenshots.length) % currentProjectScreenshots.length;
        const currentItem = currentProjectScreenshots[currentScreenshotIndex];

        const mainImg = document.getElementById('gallery-main-img');
        const counterEl = document.getElementById('gallery-counter');
        const captionTitleEl = document.getElementById('gallery-caption-title');
        const captionDescEl = document.getElementById('gallery-caption-desc');

        if (mainImg) {
            mainImg.style.opacity = '0.3';
            setTimeout(() => {
                mainImg.src = currentItem.src;
                mainImg.alt = currentItem.title;
                mainImg.style.opacity = '1';
            }, 120);
        }

        if (counterEl) {
            counterEl.textContent = `${currentScreenshotIndex + 1} / ${currentProjectScreenshots.length}`;
        }

        if (captionTitleEl) {
            captionTitleEl.textContent = currentItem.title;
        }

        if (captionDescEl) {
            captionDescEl.textContent = currentItem.desc || '';
        }

        // Update active thumbnail
        const thumbs = document.querySelectorAll('.gallery-thumb');
        thumbs.forEach((thumb, idx) => {
            if (idx === currentScreenshotIndex) {
                thumb.classList.add('active');
                thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            } else {
                thumb.classList.remove('active');
            }
        });

        // If Lightbox is open, sync it
        if (lightboxModal && lightboxModal.classList.contains('active')) {
            updateLightboxView(currentScreenshotIndex);
        }
    }

    // Helper to update Lightbox
    function updateLightboxView(index) {
        if (!currentProjectScreenshots || currentProjectScreenshots.length === 0) return;
        currentScreenshotIndex = (index + currentProjectScreenshots.length) % currentProjectScreenshots.length;
        const currentItem = currentProjectScreenshots[currentScreenshotIndex];

        if (lightboxImg) {
            lightboxImg.style.opacity = '0.3';
            setTimeout(() => {
                lightboxImg.src = currentItem.src;
                lightboxImg.alt = currentItem.title;
                lightboxImg.style.opacity = '1';
            }, 100);
        }

        if (lightboxCaption) {
            lightboxCaption.innerHTML = `
                <h4>${currentItem.title} (${currentScreenshotIndex + 1}/${currentProjectScreenshots.length})</h4>
                <p>${currentItem.desc || ''}</p>
            `;
        }
    }

    function openLightbox(index) {
        if (!currentProjectScreenshots || currentProjectScreenshots.length === 0) return;
        if (lightboxModal) {
            updateLightboxView(index);
            lightboxModal.classList.add('active');
            lightboxModal.setAttribute('aria-hidden', 'false');
        }
    }

    function closeLightbox() {
        if (lightboxModal) {
            lightboxModal.classList.remove('active');
            lightboxModal.setAttribute('aria-hidden', 'true');
        }
    }

    if (lightboxCloseBtn) {
        lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    if (lightboxPrevBtn) {
        lightboxPrevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateGalleryView(currentScreenshotIndex - 1);
        });
    }

    if (lightboxNextBtn) {
        lightboxNextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateGalleryView(currentScreenshotIndex + 1);
        });
    }

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal || e.target.classList.contains('lightbox-container') || e.target.classList.contains('lightbox-image-wrapper')) {
                closeLightbox();
            }
        });
    }

    // Modal Opening Handler
    document.querySelectorAll('.open-modal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const projectKey = btn.getAttribute('data-project');
            const data = projectData[projectKey];

            if (data && projectModal && modalBodyContent) {
                currentProjectScreenshots = data.screenshots || [];
                currentScreenshotIndex = 0;

                const featuresHtml = data.features.map(f => `<li>${f}</li>`).join('');
                const techHtml = data.tech.map(t => `<span class="modal-tech-tag">${t}</span>`).join('');

                // Architecture table HTML if available
                let architectureHtml = '';
                if (data.architecture && data.architecture.length > 0) {
                    const rows = data.architecture.map(a => `
                        <tr>
                            <td class="layer-col">${a.layer}</td>
                            <td class="tech-col">${a.tech}</td>
                        </tr>
                    `).join('');

                    architectureHtml = `
                        <h4 class="modal-section-title"><i class="fa-solid fa-server" style="color: var(--accent); margin-right: 6px;"></i> Arsitektur & Lapisan Teknologi:</h4>
                        <div class="modal-arch-container">
                            <table class="modal-arch-table">
                                <thead>
                                    <tr>
                                        <th>Lapisan</th>
                                        <th>Teknologi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rows}
                                </tbody>
                            </table>
                        </div>
                    `;
                }

                // Screenshot Gallery HTML if available
                let galleryHtml = '';
                if (currentProjectScreenshots.length > 0) {
                    const thumbsHtml = currentProjectScreenshots.map((item, idx) => `
                        <button class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-index="${idx}" title="${item.title}">
                            <img src="${item.src}" alt="${item.title}" loading="lazy">
                        </button>
                    `).join('');

                    galleryHtml = `
                        <h4 class="modal-section-title">
                            <i class="fa-solid fa-images" style="color: var(--accent); margin-right: 6px;"></i> 
                            Galeri Screenshot Sistem (${currentProjectScreenshots.length} Layar):
                        </h4>
                        <div class="modal-gallery-container">
                            <div class="modal-gallery-main" id="gallery-main-container">
                                <img src="${currentProjectScreenshots[0].src}" alt="${currentProjectScreenshots[0].title}" id="gallery-main-img" class="gallery-main-img">
                                
                                <div class="gallery-overlay-controls">
                                    <button class="gallery-nav-btn prev" id="gallery-prev-btn" aria-label="Sebelumnya">
                                        <i class="fa-solid fa-chevron-left"></i>
                                    </button>
                                    <button class="gallery-nav-btn next" id="gallery-next-btn" aria-label="Selanjutnya">
                                        <i class="fa-solid fa-chevron-right"></i>
                                    </button>
                                </div>

                                <div class="gallery-top-bar">
                                    <span class="gallery-counter" id="gallery-counter">1 / ${currentProjectScreenshots.length}</span>
                                    <span class="gallery-zoom-hint" id="gallery-zoom-btn">
                                        <i class="fa-solid fa-up-right-and-down-left-from-center"></i> Perbesar
                                    </span>
                                </div>
                            </div>

                            <div class="modal-gallery-caption">
                                <h5 class="gallery-caption-title" id="gallery-caption-title">${currentProjectScreenshots[0].title}</h5>
                                <p class="gallery-caption-desc" id="gallery-caption-desc">${currentProjectScreenshots[0].desc || ''}</p>
                            </div>

                            <div class="modal-gallery-thumbs-wrapper">
                                <div class="modal-gallery-thumbs" id="gallery-thumbs-track">
                                    ${thumbsHtml}
                                </div>
                            </div>
                        </div>
                    `;
                }

                let modalActionHtml = '';
                if (data.linkType === 'live' && data.linkUrl) {
                    modalActionHtml = `<a href="${data.linkUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-pill btn-sm"><i class="fa-solid fa-globe"></i> Kunjungi Live Demo (Vercel)</a>`;
                } else if (data.linkType === 'github' && data.linkUrl) {
                    modalActionHtml = `<a href="${data.linkUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-pill btn-sm"><i class="fa-brands fa-github"></i> Lihat Repositori GitHub</a>`;
                } else {
                    modalActionHtml = `<span class="modal-internal-pill"><i class="fa-solid fa-lock"></i> Sistem Internal (Source Code Privat)</span>`;
                }

                modalBodyContent.innerHTML = `
                    <span class="modal-header-badge">${data.badge}</span>
                    <h2 class="modal-project-title">${data.title}</h2>
                    <p class="modal-project-desc">${data.desc}</p>
                    
                    ${galleryHtml}

                    ${architectureHtml}

                    <h4 class="modal-section-title"><i class="fa-solid fa-list-check" style="color: var(--accent); margin-right: 6px;"></i> Fitur & Keunggulan Utama:</h4>
                    <ul class="modal-features-list">${featuresHtml}</ul>

                    <h4 class="modal-section-title"><i class="fa-solid fa-layer-group" style="color: var(--accent); margin-right: 6px;"></i> Teknologi & Stack Terkait:</h4>
                    <div class="modal-tech-tags">${techHtml}</div>

                    <div class="modal-actions">
                        ${modalActionHtml}
                        <button type="button" class="btn btn-outline-dark btn-pill btn-sm" id="modal-inner-close">Tutup</button>
                    </div>
                `;

                projectModal.classList.add('active');
                document.body.style.overflow = 'hidden';

                // Attach gallery event listeners
                if (currentProjectScreenshots.length > 0) {
                    const prevBtn = document.getElementById('gallery-prev-btn');
                    const nextBtn = document.getElementById('gallery-next-btn');
                    const mainImg = document.getElementById('gallery-main-img');
                    const zoomBtn = document.getElementById('gallery-zoom-btn');
                    const thumbBtns = document.querySelectorAll('.gallery-thumb');

                    if (prevBtn) {
                        prevBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            updateGalleryView(currentScreenshotIndex - 1);
                        });
                    }

                    if (nextBtn) {
                        nextBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            updateGalleryView(currentScreenshotIndex + 1);
                        });
                    }

                    if (mainImg) {
                        mainImg.addEventListener('click', () => {
                            openLightbox(currentScreenshotIndex);
                        });
                    }

                    if (zoomBtn) {
                        zoomBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            openLightbox(currentScreenshotIndex);
                        });
                    }

                    thumbBtns.forEach(thumb => {
                        thumb.addEventListener('click', () => {
                            const index = parseInt(thumb.getAttribute('data-index'), 10);
                            updateGalleryView(index);
                        });
                    });
                }

                const modalInnerClose = document.getElementById('modal-inner-close');
                if (modalInnerClose) {
                    modalInnerClose.addEventListener('click', closeModal);
                }
            }
        });
    });

    function closeModal() {
        if (lightboxModal && lightboxModal.classList.contains('active')) {
            closeLightbox();
            return;
        }
        if (projectModal) {
            projectModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) {
                closeModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (lightboxModal && lightboxModal.classList.contains('active')) {
                closeLightbox();
            } else if (projectModal && projectModal.classList.contains('active')) {
                closeModal();
            }
        } else if (e.key === 'ArrowLeft') {
            if (currentProjectScreenshots.length > 0 && (lightboxModal.classList.contains('active') || projectModal.classList.contains('active'))) {
                updateGalleryView(currentScreenshotIndex - 1);
            }
        } else if (e.key === 'ArrowRight') {
            if (currentProjectScreenshots.length > 0 && (lightboxModal.classList.contains('active') || projectModal.classList.contains('active'))) {
                updateGalleryView(currentScreenshotIndex + 1);
            }
        }
    });

    // --- 7. TOAST NOTIFICATION & COPY TO CLIPBOARD ---
    const toastContainer = document.getElementById('toast-container');
    const toastText = document.getElementById('toast-text');
    let toastTimeout;

    function showToast(message) {
        if (!toastContainer || !toastText) return;
        toastText.textContent = message;
        toastContainer.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toastContainer.classList.remove('show');
        }, 3000);
    }

    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const textToCopy = btn.getAttribute('data-copy');
            if (textToCopy) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    showToast(`Tersalin ke clipboard: ${textToCopy}`);
                }).catch(() => {
                    // Fallback
                    const tempInput = document.createElement('input');
                    tempInput.value = textToCopy;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand('copy');
                    document.body.removeChild(tempInput);
                    showToast(`Tersalin ke clipboard: ${textToCopy}`);
                });
            }
        });
    });

    // --- 8. DIRECT CONTACT FORM ACTIONS (WhatsApp & Email) ---
    const sendWhatsAppBtn = document.getElementById('send-whatsapp-btn');
    const sendEmailBtn = document.getElementById('send-email-btn');
    const formErrorEl = document.getElementById('form-error');

    function setFormError(msg) {
        if (!formErrorEl) return;
        if (msg) {
            formErrorEl.textContent = msg;
            formErrorEl.classList.add('visible');
        } else {
            formErrorEl.textContent = '';
            formErrorEl.classList.remove('visible');
        }
    }

    if (sendWhatsAppBtn) {
        sendWhatsAppBtn.addEventListener('click', () => {
            const name = document.getElementById('form-name').value.trim();
            const subject = document.getElementById('form-subject').value.trim();
            const message = document.getElementById('form-message').value.trim();

            if (!name || !message) {
                setFormError('Isi kolom Nama / Perusahaan dan Pesan terlebih dahulu sebelum mengirim via WhatsApp.');
                showToast('Mohon lengkapi nama dan pesan terlebih dahulu.');
                return;
            }
            setFormError('');

            const waText = `Halo Faqih, saya *${name}*.\n\n*Perihal:* ${subject || 'Tawaran Kerja / Diskusi Proyek'}\n\n*Pesan:* ${message}`;
            const encodedText = encodeURIComponent(waText);
            window.open(`https://wa.me/6282223334209?text=${encodedText}`, '_blank');
        });
    }

    if (sendEmailBtn) {
        sendEmailBtn.addEventListener('click', () => {
            const name = document.getElementById('form-name').value.trim();
            const subject = document.getElementById('form-subject').value.trim();
            const message = document.getElementById('form-message').value.trim();

            if (!name || !message) {
                setFormError('Isi kolom Nama / Perusahaan dan Pesan terlebih dahulu sebelum mengirim via Email.');
                showToast('Mohon lengkapi nama dan pesan terlebih dahulu.');
                return;
            }
            setFormError('');

            const mailSubject = encodeURIComponent(subject ? `[Portofolio] ${subject}` : `[Portofolio] Pesan dari ${name}`);
            const mailBody = encodeURIComponent(`Halo Faqih,\n\nNama: ${name}\n\nPesan:\n${message}\n`);
            window.location.href = `mailto:Faqihunw@gmail.com?subject=${mailSubject}&body=${mailBody}`;
        });
    }

    // Dynamic Year in Footer
    const currentYearEl = document.getElementById('current-year');
    if (currentYearEl) {
        currentYearEl.textContent = new Date().getFullYear();
    }
});
