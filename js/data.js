/* =========================================================
   PORTFOLIO DATA — KEREMCAN ATAŞ (BILINGUAL TR / EN)
   ========================================================= */
window.PORTFOLIO_DATA = {
  projects: [
    {
      id: 'kartist',
      category: 'ai',
      year: '2026',
      accent: '#6366f1',
      tags: ['ASP.NET Core 8', 'SignalR', 'Fabric.js', 'SQL Server', 'AI'],
      liveUrl: 'https://kartist.com.tr',
      repoUrl: 'https://github.com/Keremcanatass-58',
      tr: {
        title: 'Kartist — Yapay Zekâ Destekli Tasarım Stüdyosu',
        summary: 'Kartvizit ve davetiye tasarımı için Fabric.js canvas editörü ve SignalR ile çalışan canlı topluluk akışı; uygulama yayında.',
        problem: 'Kullanıcıların teknik tasarım bilgisi olmadan hızlıca kartvizit ve davetiye oluşturup toplulukla paylaşabileceği etkileşimli bir stüdyo ihtiyacı.',
        solution: 'ASP.NET Core 8 backend üzerinde SignalR ile gerçek zamanlı topluluk akışı, Fabric.js ile katman bazlı canvas editörü ve yapay zekâ destekli tasarım akışı geliştirildi.',
        voiceNote: 'Kartist şu an kartist.com.tr adresinde canlıda. Canvas editörünü SignalR ile bağlayarak tasarımların anlık olarak topluluk akışına düşmesini sağladım.',
        metrics: [
          { value: 'Yayında', label: 'kartist.com.tr' },
          { value: 'SignalR', label: 'Canlı Topluluk Akışı' },
          { value: 'Fabric.js', label: 'Canvas Editör' }
        ]
      },
      en: {
        title: 'Kartist — AI-Powered Design Studio',
        summary: 'Canvas-based business card & invitation editor powered by Fabric.js and a real-time SignalR community feed—currently live in production.',
        problem: 'Enable non-designers to quickly craft custom business cards and invitations and share them seamlessly with a live community.',
        solution: 'Built on ASP.NET Core 8 and SQL Server with a Fabric.js interactive canvas editor, AI-assisted design workflow, and SignalR real-time feed.',
        voiceNote: 'Kartist is live at kartist.com.tr. Combining Fabric.js canvas manipulation with SignalR allowed community designs to stream in real time.',
        metrics: [
          { value: 'Live', label: 'kartist.com.tr' },
          { value: 'SignalR', label: 'Real-Time Feed' },
          { value: 'Fabric.js', label: 'Canvas Editor' }
        ]
      }
    },
    {
      id: 'ritma',
      category: 'fullstack',
      year: '2026',
      accent: '#10b981',
      tags: ['C#', 'ASP.NET Core', '.NET 10', 'Entity Framework Core', 'SQL Server'],
      liveUrl: 'https://github.com/Keremcanatass-58/ritma',
      repoUrl: 'https://github.com/Keremcanatass-58/ritma',
      tr: {
        title: 'Ritma — Randevu ve İşletme Yönetim Platformu',
        summary: 'Müşterilerin online randevu aldığı; işletmelerin randevu, personel, hizmet ve ödeme takibini yönettiği web uygulaması.',
        problem: 'Hizmet işletmelerinde randevu çakışmalarını önlemek ve personel, hizmet ve ödeme süreçlerini tek panelden yönetmek.',
        solution: 'C#, ASP.NET Core ve .NET 10 üzerinde Entity Framework Core ve SQL Server kullanılarak müşteri ve işletme panelli uçtan uca sistem kuruldu.',
        voiceNote: "Ritma'yı .NET 10 ve Entity Framework Core ile sıfırdan geliştirdim. İşletmelerin hem randevu takvimini hem de ödeme takibini tek yerden yönetmesini hedefliyor.",
        metrics: [
          { value: '.NET 10', label: 'Modern Altyapı' },
          { value: 'EF Core', label: 'Veri Katmanı' },
          { value: 'SQL Server', label: 'İlişkisel Veritabanı' }
        ]
      },
      en: {
        title: 'Ritma — Appointment & Business Management',
        summary: 'Full-stack web platform where customers book online and businesses manage appointments, staff, services, and payments.',
        problem: 'Eliminate scheduling conflicts for service businesses while unifying staff, service catalog, and payment tracking.',
        solution: 'Engineered with C#, ASP.NET Core (.NET 10), Entity Framework Core, and SQL Server covering both customer booking and admin management.',
        voiceNote: 'Built Ritma from scratch on .NET 10 and EF Core so businesses can handle calendars, staff schedules, and payments in one unified dashboard.',
        metrics: [
          { value: '.NET 10', label: 'Core Framework' },
          { value: 'EF Core', label: 'ORM & Data Layer' },
          { value: 'SQL Server', label: 'Database' }
        ]
      }
    },
    {
      id: 'menzilim',
      category: 'fullstack',
      year: '2026',
      accent: '#f59e0b',
      tags: ['Flutter', 'ASP.NET Core', '.NET 10', 'Entity Framework Core', 'SQL Server'],
      liveUrl: 'https://github.com/Keremcanatass-58/menzilim',
      repoUrl: 'https://github.com/Keremcanatass-58/menzilim',
      tr: {
        title: 'MENZİLİM — Kariyer Gelişim Platformu',
        summary: 'Kariyer hedefini öğrenme yoluna, günlük aksiyonlara ve beceri gelişimine bağlayan mobil ve web platformu.',
        problem: 'Kariyer hedeflerinin soyut kalması ve günlük öğrenme adımlarıyla ölçülebilir şekilde ilişkilendirilememesi.',
        solution: 'Flutter istemcisi ile ASP.NET Core (.NET 10) REST API backendini birleştirerek hedef-aksiyon-beceri takibi sunan çapraz platform yapı geliştirildi.',
        voiceNote: 'MENZİLİM, büyük kariyer hedeflerini günlük küçük aksiyonlara bölerek ilerlemeyi görünür kılan mobil ve web projem.',
        metrics: [
          { value: 'Flutter', label: 'Mobil & Web UI' },
          { value: '.NET 10', label: 'REST API Backend' },
          { value: 'SQL Server', label: 'Veri Modeli' }
        ]
      },
      en: {
        title: 'MENZİLİM — Career Growth Platform',
        summary: 'Cross-platform mobile & web app connecting long-term career goals to structured learning paths, daily actions, and skill growth.',
        problem: 'Career goals often stay abstract without a clear link to daily actionable learning steps and measurable skill progress.',
        solution: 'Paired a Flutter cross-platform frontend with an ASP.NET Core (.NET 10), EF Core, and SQL Server backend.',
        voiceNote: 'MENZİLİM breaks down big career milestones into daily habits and trackable skill trees across both mobile and web.',
        metrics: [
          { value: 'Flutter', label: 'Mobile & Web' },
          { value: '.NET 10', label: 'API Backend' },
          { value: 'SQL Server', label: 'Persistence' }
        ]
      }
    },
    {
      id: 'smartorganizer',
      category: 'desktop',
      year: '2025',
      accent: '#ec4899',
      tags: ['C#', 'WinForms', '.NET Framework', 'Windows Desktop'],
      liveUrl: 'https://github.com/Keremcanatass-58/SMART-ORGANIZER',
      repoUrl: 'https://github.com/Keremcanatass-58/SMART-ORGANIZER',
      tr: {
        title: 'SmartOrganizer — Akıllı Dosya Düzenleyici',
        summary: 'Belgeler, Masaüstü ve İndirilenler klasörlerini tarayıp dosyaları kategorilere ayıran, arama ve hızlı aksiyonlar sunan Windows masaüstü uygulaması.',
        problem: 'Masaüstü ve İndirilenler klasörlerinde biriken dağınık dosyaları manuel uğraşmadan hızlıca sınıflandırmak ve erişilebilir kılmak.',
        solution: 'C#, WinForms ve .NET Framework ile dosya tarama, otomatik kategori düzenleme, anlık arama ve tek tıkla hızlı aksiyonlar sunan masaüstü aracı geliştirildi.',
        voiceNote: 'SmartOrganizer ile Windows kullanıcılarının dağınık klasörlerini tek tıkla düzenli hale getiren hızlı ve sade bir C# masaüstü uygulaması geliştirdim.',
        metrics: [
          { value: 'C#', label: 'WinForms & .NET' },
          { value: '3 Klasör', label: 'Otomatik Tarama' },
          { value: 'Hızlı Arama', label: 'Anlık Filtreleme' }
        ]
      },
      en: {
        title: 'SmartOrganizer — Desktop File Organizer',
        summary: 'Windows desktop app that scans Documents, Desktop, and Downloads, organizing files into categories with instant search and quick actions.',
        problem: 'Cluttered files across Desktop, Documents, and Downloads slow down daily workflows and make retrieval tedious.',
        solution: 'Built a lightweight C# WinForms (.NET Framework) desktop utility featuring automated folder scanning, categorization, search, and quick actions.',
        voiceNote: 'SmartOrganizer brings instant folder tidying and fast file search to Windows desktops using C# and WinForms.',
        metrics: [
          { value: 'C#', label: 'WinForms & .NET' },
          { value: '3 Folders', label: 'Auto Scanning' },
          { value: 'Quick Search', label: 'Instant Actions' }
        ]
      }
    }
  ],

  experiences: [
    {
      period: 'Ağustos 2024 — Ağustos 2026',
      company: 'Sinop Üniversitesi, Ayancık MYO · Onur Belgesi (3.44 / 4.00)',
      tr: {
        role: 'Ön Lisans — İnternet ve Ağ Teknolojileri',
        desc: 'İnternet teknolojileri, ağ altyapısı, veritabanı ve yazılım geliştirme temellerini 3.44/4.00 not ortalaması ve Onur Belgesi ile tamamladım.'
      },
      en: {
        role: 'Associate Degree — Internet & Network Technologies',
        desc: 'Graduated with a 3.44/4.00 GPA and Honor Roll, focusing on web technologies, networking infrastructure, and software development.'
      }
    },
    {
      period: 'Eylül 2023 — Haziran 2024',
      company: 'Efe Endüstriyel Soğutma Sanayi A.Ş. — Gebze, Kocaeli',
      tr: {
        role: 'IT Destek Stajyeri',
        desc: 'Kurumsal ağ altyapısı kurulumu (kablolama, switch konfigürasyonu, sistem odası yönetimi), Canias ERP süreç takibi, ticket bazlı donanım/yazılım desteği ve React Native ile şirket içi mobil uygulama prototipi geliştirme.'
      },
      en: {
        role: 'IT Support Intern',
        desc: 'Handled enterprise network cabling, switch configuration & server room operations, Canias ERP user support, ticket-based troubleshooting, and built an internal React Native mobile app prototype.'
      }
    },
    {
      period: 'Eylül 2021 — Haziran 2024',
      company: 'Şehit Davut Ali Karadağ Mesleki ve Teknik Anadolu Lisesi',
      tr: {
        role: 'Lise — Yazılım Geliştirme',
        desc: 'Yazılım geliştirme alanında temel programlama, nesne yönelimli tasarım, web ve veritabanı eğitimi aldım.'
      },
      en: {
        role: 'High School — Software Development',
        desc: 'Completed vocational software engineering track covering OOP, web fundamentals, and relational databases.'
      }
    }
  ]
};
