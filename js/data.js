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
      liveUrl: 'https://github.com/Keremcanatass-58/Kartist-Editor',
      repoUrl: 'https://github.com/Keremcanatass-58',
      tr: {
        title: 'Kartist — Yapay Zekâ Destekli Tasarım Stüdyosu',
        summary: 'Kartvizit ve davetiye tasarımı için Fabric.js canvas editörü ve SignalR ile çalışan canlı topluluk akışı; uygulama yayında.',
        problem: 'Kullanıcıların teknik tasarım bilgisi olmadan hızlıca kartvizit ve davetiye oluşturup toplulukla paylaşabileceği etkileşimli bir stüdyo ihtiyacı.',
        solution: 'ASP.NET Core 8 backend üzerinde SignalR ile gerçek zamanlı topluluk akışı, Fabric.js ile katman bazlı canvas editörü ve yapay zekâ destekli tasarım akışı geliştirildi.',
        voiceNote: 'Kartist şu an kartistt.com.tr adresinde canlıda. Canvas editörünü SignalR ile bağlayarak tasarımların anlık olarak topluluk akışına düşmesini sağladım.',
        metrics: [
          { value: 'Yayında', label: 'kartistt.com.tr' },
          { value: 'SignalR', label: 'Canlı Topluluk Akışı' },
          { value: 'Fabric.js', label: 'Canvas Editör' }
        ],
        role: 'Full-Stack Developer & Ürün Tasarımı',
        features: [
          { title: 'Katmanlı Canvas Editörü', desc: 'Fabric.js ile sürükle-bırak metin, şekil, görsel, hizalama ve şablon düzenleme deneyimi.' },
          { title: 'Canlı Topluluk Akışı', desc: 'SignalR hub üzerinden yeni paylaşılan tasarımların anlık olarak diğer kullanıcılara yansıması.' },
          { title: 'AI Destekli Tasarım Akışı', desc: 'Kullanıcının sektör ve stil tercihine göre hızlı kartvizit/davetiye başlangıç önerileri.' },
          { title: 'Yüksek Çözünürlüklü Çıktı', desc: 'Baskıya ve dijital paylaşıma hazır PNG/SVG dışa aktarma altyapısı.' }
        ],
        architecture: [
          { layer: 'Backend', detail: 'ASP.NET Core 8 MVC & Web API, kimlik doğrulama ve iş kuralları' },
          { layer: 'Gerçek Zamanlı', detail: 'SignalR Hub ile anlık bildirim ve topluluk akışı senkronizasyonu' },
          { layer: 'Frontend / Canvas', detail: 'Fabric.js tabanlı özel editör, responsive arayüz ve durum yönetimi' },
          { layer: 'Veritabanı', detail: 'SQL Server üzerinde tasarım JSON şemaları ve kullanıcı varlıkları' }
        ],
        learnings: 'Canvas durumunu JSON olarak veritabanında verimli saklamak ve SignalR üzerinden çakışmasız canlı akış yönetmek üretim ortamında ölçeklenebilirlik bakış açımı güçlendirdi.'
      },
      en: {
        title: 'Kartist — AI-Powered Design Studio',
        summary: 'Canvas-based business card & invitation editor powered by Fabric.js and a real-time SignalR community feed—currently live in production.',
        problem: 'Enable non-designers to quickly craft custom business cards and invitations and share them seamlessly with a live community.',
        solution: 'Built on ASP.NET Core 8 and SQL Server with a Fabric.js interactive canvas editor, AI-assisted design workflow, and SignalR real-time feed.',
        voiceNote: 'Kartist is live at kartistt.com.tr. Combining Fabric.js canvas manipulation with SignalR allowed community designs to stream in real time.',
        metrics: [
          { value: 'Live', label: 'kartistt.com.tr' },
          { value: 'SignalR', label: 'Real-Time Feed' },
          { value: 'Fabric.js', label: 'Canvas Editor' }
        ],
        role: 'Full-Stack Developer & Product Design',
        features: [
          { title: 'Layered Canvas Editor', desc: 'Drag-and-drop text, shapes, images, snapping guides, and template editing with Fabric.js.' },
          { title: 'Real-Time Community Feed', desc: 'Instant design broadcasting to connected users via SignalR hubs.' },
          { title: 'AI-Assisted Workflow', desc: 'Smart starter suggestions tailored to the user’s industry and style preferences.' },
          { title: 'Print-Ready Export', desc: 'High-resolution PNG/SVG export pipeline for both print and digital sharing.' }
        ],
        architecture: [
          { layer: 'Backend', detail: 'ASP.NET Core 8 MVC & Web API handling auth and business logic' },
          { layer: 'Real-Time', detail: 'SignalR Hub for live notifications and community stream updates' },
          { layer: 'Frontend / Canvas', detail: 'Custom Fabric.js editor with responsive UI and state management' },
          { layer: 'Database', detail: 'SQL Server storing serialized canvas JSON schemas and user assets' }
        ],
        learnings: 'Serializing complex Fabric.js canvas states cleanly into SQL Server and keeping SignalR broadcasts lightweight sharpened my production engineering skills.'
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
        ],
        role: 'Full-Stack .NET Developer',
        features: [
          { title: 'Akıllı Randevu Takvimi', desc: 'Personel müsaitliğine göre çakışma kontrolü yapan dinamik zaman dilimi seçimi.' },
          { title: 'İşletme & Personel Paneli', desc: 'Hizmet tanımlama, çalışma saatleri, vardiya ve günlük randevu akışı yönetimi.' },
          { title: 'Ödeme & Gelir Takibi', desc: 'Tamamlanan randevuların tahsilat durumu, günlük/aylık ciro özeti.' },
          { title: 'Rol Bazlı Yetkilendirme', desc: 'Müşteri, personel ve işletme yöneticisi için ayrıştırılmış güvenli erişim.' }
        ],
        architecture: [
          { layer: 'Backend', detail: 'C# & ASP.NET Core (.NET 10) katmanlı servis mimarisi' },
          { layer: 'ORM & Veri', detail: 'Entity Framework Core, Code-First migration ve LINQ sorguları' },
          { layer: 'Veritabanı', detail: 'SQL Server üzerinde ilişkisel randevu, personel ve ödeme tabloları' },
          { layer: 'Arayüz', detail: 'Hızlı, temiz ve mobil uyumlu yönetim + rezervasyon ekranları' }
        ],
        learnings: 'Zaman dilimi çakışmalarını veritabanı ve servis katmanında atomik olarak önlemek, ilişkisel veri modelleme pratiğimi ileri seviyeye taşıdı.'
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
        ],
        role: 'Full-Stack .NET Developer',
        features: [
          { title: 'Conflict-Free Booking', desc: 'Dynamic time-slot calculation based on real-time staff availability.' },
          { title: 'Business & Staff Dashboard', desc: 'Unified management for services, working hours, shifts, and daily queues.' },
          { title: 'Payment & Revenue Tracking', desc: 'Track completed appointment payments and daily/monthly revenue metrics.' },
          { title: 'Role-Based Access Control', desc: 'Dedicated workflows for customers, staff members, and business owners.' }
        ],
        architecture: [
          { layer: 'Backend', detail: 'C# & ASP.NET Core (.NET 10) layered service architecture' },
          { layer: 'ORM & Data', detail: 'Entity Framework Core with Code-First migrations and optimized LINQ' },
          { layer: 'Database', detail: 'Relational SQL Server schema for bookings, staff, and transactions' },
          { layer: 'Frontend', detail: 'Responsive booking flow and clean admin dashboard' }
        ],
        learnings: 'Preventing double-bookings atomically at both the service and database layers deepened my understanding of transactional integrity.'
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
        ],
        role: 'Mobile & Backend Developer',
        features: [
          { title: 'Hedef → Aksiyon Haritası', desc: 'Uzun vadeli kariyer hedeflerini haftalık ve günlük yapılabilir görevlere böler.' },
          { title: 'Beceri Ağacı & İlerleme', desc: 'Tamamlanan aksiyonların doğrudan ilgili teknik/kişisel beceri puanına yansıması.' },
          { title: 'Çapraz Platform Deneyim', desc: 'Flutter ile tek kod tabanından hem mobil hem web üzerinde akıcı arayüz.' },
          { title: 'RESTful API Senkronizasyonu', desc: 'ASP.NET Core (.NET 10) backend ile güvenli JWT/oturum tabanlı veri akışı.' }
        ],
        architecture: [
          { layer: 'İstemci (Mobile/Web)', detail: 'Flutter & Dart ile modüler widget mimarisi' },
          { layer: 'REST API', detail: 'ASP.NET Core (.NET 10) controller ve DTO/servis katmanı' },
          { layer: 'Veri Katmanı', detail: 'Entity Framework Core & SQL Server ilişkisel şema' },
          { layer: 'Durum Yönetimi', detail: 'İstemci-sunucu senkronizasyonu ve çevrimdışı dostu yapı' }
        ],
        learnings: 'Flutter istemcisi ile .NET REST API arasında temiz sözleşme (DTO) tasarlamak ve çapraz platform UI tutarlılığı sağlamak projedeki en değerli kazanım oldu.'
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
        ],
        role: 'Mobile & Backend Developer',
        features: [
          { title: 'Goal-to-Action Mapping', desc: 'Breaks long-term career milestones into structured weekly and daily tasks.' },
          { title: 'Skill Tree & Progress', desc: 'Completed actions directly feed into measurable skill growth metrics.' },
          { title: 'Cross-Platform UI', desc: 'Single Flutter codebase delivering fluid mobile and web experiences.' },
          { title: 'REST API Sync', desc: 'Secure communication with an ASP.NET Core (.NET 10) backend.' }
        ],
        architecture: [
          { layer: 'Client (Mobile/Web)', detail: 'Flutter & Dart modular widget architecture' },
          { layer: 'REST API', detail: 'ASP.NET Core (.NET 10) controllers, DTOs, and service layer' },
          { layer: 'Data Layer', detail: 'Entity Framework Core & SQL Server relational schema' },
          { layer: 'Integration', detail: 'Clean API contracts and responsive cross-device layouts' }
        ],
        learnings: 'Designing clean API contracts between a Flutter frontend and a .NET 10 backend while keeping mobile and web layouts cohesive was a great engineering exercise.'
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
        ],
        role: 'Windows Desktop Developer',
        features: [
          { title: 'Akıllı Klasör Tarama', desc: 'Masaüstü, Belgeler ve İndirilenler dizinlerini uzantı ve türe göre hızlıca indeksler.' },
          { title: 'Otomatik Kategorizasyon', desc: 'Görseller, belgeler, arşivler, kurulum dosyaları ve medya için akıllı gruplama.' },
          { title: 'Anlık Arama & Filtre', desc: 'Binlerce dosya arasında milisaniyeler içinde isim/uzantı bazlı filtreleme.' },
          { title: 'Tek Tıkla Aksiyonlar', desc: 'Dosyayı klasöründe açma, taşıma, temizleme veya toplu düzenleme işlemleri.' }
        ],
        architecture: [
          { layer: 'Uygulama', detail: 'C# & .NET Framework WinForms masaüstü arayüzü' },
          { layer: 'Dosya Sistemi', detail: 'System.IO ile güvenli dizin tarama ve hata toleranslı taşıma' },
          { layer: 'Arama Motoru', detail: 'Bellek içi hızlı filtreleme ve uzantı eşleştirme kuralları' },
          { layer: 'Kullanıcı Deneyimi', detail: 'Sade, düşük kaynak tüketimli yerel Windows uygulaması' }
        ],
        learnings: 'Kilitli veya sistem izinli dosyalarda güvenli hata yönetimi kurmak ve büyük klasörlerde UI donmasını önlemek masaüstü geliştirme disiplinimi geliştirdi.'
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
        ],
        role: 'Windows Desktop Developer',
        features: [
          { title: 'Smart Folder Scanning', desc: 'Indexes Desktop, Documents, and Downloads by file extension and type.' },
          { title: 'Auto Categorization', desc: 'Groups images, documents, archives, installers, and media automatically.' },
          { title: 'Instant Search & Filter', desc: 'Filters thousands of files in milliseconds by name or extension.' },
          { title: 'One-Click Actions', desc: 'Open in explorer, move, clean up, or batch-organize with a single click.' }
        ],
        architecture: [
          { layer: 'Application', detail: 'C# & .NET Framework WinForms desktop interface' },
          { layer: 'File System', detail: 'Safe directory traversal and exception-resilient moves via System.IO' },
          { layer: 'Search Engine', detail: 'In-memory instant filtering and extension rule mapping' },
          { layer: 'UX', detail: 'Lightweight native Windows utility with minimal memory footprint' }
        ],
        learnings: 'Handling locked/protected system files gracefully and keeping the WinForms UI responsive during large directory scans taught me solid desktop engineering habits.'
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
