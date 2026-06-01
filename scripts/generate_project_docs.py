# -*- coding: utf-8 -*-
"""Şablonlardan eBilet poster ve proje raporu üretir (görsel eklemez)."""
import shutil
from pathlib import Path

from docx import Document
from docx.shared import Pt
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pptx.enum.text import MSO_AUTO_SIZE, PP_ALIGN
from pptx.util import Pt as PptPt

ROOT = Path(__file__).resolve().parent.parent
DOCX_TEMPLATE = ROOT / "internet_ve_web_programlama_i_proje.docx"
PPTX_TEMPLATE = ROOT / "poster_taslagi__1_.pptx"
DOCX_OUT = ROOT / "eBilet_proje_raporu.docx"
PPTX_OUT = ROOT / "eBilet_poster.pptx"
INSTRUCTOR = "Seda Kılıçer"

STUDENTS = [
    ("Emir Bilal Keskin", "2303013017", "2303013017@student.beykent.edu.tr"),
    ("Oruç Samet Cansız", "2303013091", "2303013091@student.beykent.edu.tr"),
]
DEPARTMENT = "Yazılım Mühendisliği Bölümü"


def set_paragraph_text(paragraph, text):
    if paragraph.runs:
        paragraph.runs[0].text = text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        paragraph.text = text


def set_shape_text(shape, text, font_pt=10):
    """Metni kutuya sığdır; kutu boyutunu değiştirme (kaymayı önler)."""
    if not getattr(shape, "has_text_frame", False) or not shape.has_text_frame:
        return
    tf = shape.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    lines = [ln.strip() for ln in text.split("\n") if ln.strip()] or [""]
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line
        p.alignment = PP_ALIGN.LEFT
        p.space_after = PptPt(0)
        for run in p.runs:
            run.font.size = PptPt(font_pt)


def fill_poster():
    shutil.copy(PPTX_TEMPLATE, PPTX_OUT)
    prs = Presentation(str(PPTX_OUT))
    slide = prs.slides[0]

    authors = (
        "Emir Bilal Keskin, 2303013017\n"
        "2303013017@student.beykent.edu.tr\n"
        "Oruç Samet Cansız, 2303013091\n"
        "2303013091@student.beykent.edu.tr"
    )

    # Kutular: 53–57 yalnızca bölüm başlığı; gövde metinleri 58, 59, 49, 60
    replacements = {
        "TextBox 50": ("eBilet: Online Etkinlik Bileti Satış Platformu", 14),
        "TextBox 51": (DEPARTMENT, 11),
        "TextBox 52": (authors, 9),
        "TextBox 58": (
            "eBilet; konser, spor ve festival biletlerini tek platformda sunar. "
            "Dağınık bilgi ve güvensiz satış sorununa arama, sepet ve ödeme akışı "
            "ile çözüm getirir. Hedef kitle: bilet alan kullanıcılar ve organizatörler.",
            10,
        ),
        "TextBox 59": (
            "• HTML/CSS/JS ile arayüz, modüler js/ dosyaları\n"
            "• Node.js + Express REST API\n"
            "• Supabase (PostgreSQL) veri katmanı\n"
            "• Rol panelleri: kullanıcı, organizatör, admin\n"
            "• Mekân blokları, onay akışı, arama API",
            10,
        ),
        "TextBox 49": (
            "Kullanıcı: arama, etkinlik detayı, sepet, ödeme (prototip), profil.\n"
            "Organizatör: mekân ve etkinlik yönetimi, onay takibi.\n"
            "Admin: organizatör hesabı ve etkinlik onayı.\n"
            "Sayfalar: index, arama, etkinlik, odeme, profil, organizator, admin.",
            10,
        ),
        "TextBox 60": (
            "Katmanlı mimari ile çalışan prototip tamamlandı. UI/UX, dinamik veri "
            "ve backend entegrasyonu hedefleri karşılandı.",
            10,
        ),
        "TextBox 67": ("HTML, CSS, JavaScript", 10),
        "TextBox 68": ("Node.js, Express, Supabase", 10),
        "TextBox 73": (f"Dersin Öğretim Elemanı: {INSTRUCTOR}", 10),
        "TextBox 75": (
            "MDN Web Docs\nExpress.js\nSupabase Docs",
            9,
        ),
        "TextBox 61": ("", 9),
        "TextBox 71": ("", 9),
        "TextBox 72": ("", 9),
        "TextBox 66": ("", 9),
    }

    table_data = [
        ["Modül", "İşlev", "Kullanıcı"],
        ["Ana sayfa", "Arama, liste", "Ziyaretçi"],
        ["Etkinlik", "Bilet, sepet", "Kullanıcı"],
        ["Panel", "Mekân, onay", "Organizatör"],
    ]

    for shape in slide.shapes:
        name = shape.name
        if name in replacements:
            text, size = replacements[name]
            set_shape_text(shape, text, size)
        if name == "Table 47" and shape.shape_type == MSO_SHAPE_TYPE.TABLE:
            tbl = shape.table
            for r, row in enumerate(table_data):
                for c, val in enumerate(row):
                    cell = tbl.cell(r, c)
                    cell.text = val
                    for para in cell.text_frame.paragraphs:
                        for run in para.runs:
                            run.font.size = PptPt(9)

    prs.save(str(PPTX_OUT))
    print(f"Poster: {PPTX_OUT}")


def add_heading(doc, text, level=1):
    try:
        doc.add_heading(text, level=min(level, 3))
    except KeyError:
        p = doc.add_paragraph()
        run = p.add_run(text)
        run.bold = True
        run.font.size = Pt(14 if level <= 1 else 12)


def add_body(doc, text):
    p = doc.add_paragraph(text)
    p.paragraph_format.space_after = Pt(6)
    return p


def fill_report():
    shutil.copy(DOCX_TEMPLATE, DOCX_OUT)
    doc = Document(str(DOCX_OUT))

    names = ", ".join(s[0] for s in STUDENTS)
    numbers = ", ".join(s[1] for s in STUDENTS)
    emails_lines = "; ".join(s[2] for s in STUDENTS)

    set_paragraph_text(doc.paragraphs[3], f"Öğrenci Adı ve Soyadı\t: {names}")
    set_paragraph_text(doc.paragraphs[4], f"Öğrenci Numarası\t: {numbers}")
    doc.paragraphs[5].insert_paragraph_before(f"E-posta\t: {emails_lines}")
    set_paragraph_text(doc.paragraphs[10], f"Öğretim Elemanı Adı\t: {INSTRUCTOR}")

    idx = next(i for i, p in enumerate(doc.paragraphs) if "RAPOR BURADAN" in p.text)
    set_paragraph_text(doc.paragraphs[idx], "")

    add_heading(doc, "eBilet: Online Etkinlik Bileti Satış Platformu", 1)

    sections = [
        (
            "Problem Tanımı",
            "Etkinlik bileti satın almak isteyen kullanıcılar çoğu zaman farklı "
            "organizatör siteleri, fiziksel gişeler veya güvenilir olmayan aracılar "
            "üzerinden işlem yapmak zorunda kalır. Etkinlik bilgisi dağınık, mekân "
            "ve koltuk seçenekleri net değildir; organizatörler ise etkinlik ve salon "
            "yönetimini merkezi bir sistemde yapamaz. Bu proje, bilet satış sürecini "
            "tek platformda toplayarak hem son kullanıcı hem organizatör tarafındaki "
            "bu sorunları ele alır.",
        ),
        (
            "Projenin Amacı ve Hedef Kitlesi",
            "Amaç; HTML, CSS, JavaScript ve Node.js kullanarak katmanlı mimariye "
            "uygun, uçtan uca çalışan bir web uygulaması geliştirmektir. Birincil "
            "hedef kitle konser, spor ve kültür etkinliklerine bilet almak isteyen "
            "son kullanıcılardır. İkincil hedef kitle etkinlik oluşturan ve mekân "
            "tanımlayan organizatörler ile sistemi denetleyen süper admin kullanıcıdır.",
        ),
        (
            "Projenin Gerçek Hayattaki Kullanım Alanı",
            "Platform; stadyum maçları, konserler, tiyatro ve festival biletlerinin "
            "online listelenmesi, aranması ve satın alınması senaryolarına uygundur. "
            "Organizatörler kendi veya ortak mekânlarda koltuk blokları tanımlayabilir; "
            "başka organizatörün mekânında etkinlik için mekân sahibi ve süper admin "
            "onayı simüle edilir. Gerçek ödeme entegrasyonu yerine ödeme sayfası "
            "prototip olarak sunulmuştur.",
        ),
        (
            "Kullanılan Teknolojiler",
            "Ön yüz: HTML5, CSS3 (modüler stil dosyaları), vanilla JavaScript (ES6+). "
            "Sunucu: Node.js, Express.js, Multer (görsel yükleme), CORS. Veri: "
            "Supabase (PostgreSQL, REST/JS istemci). Ortam: dotenv, statik dosya "
            "servisi. Geliştirme araçları: tarayıcı geliştirici araçları, Supabase "
            "SQL migration dosyaları.",
        ),
        (
            "Teknolojilerin Projedeki Rolleri ve Kullanım Gerekçeleri",
            "HTML/CSS ile erişilebilir ve responsive arayüz; JavaScript ile DOM "
            "güncelleme, sepet ve oturum (localStorage) yönetimi. Express, API "
            "uç noktalarını tek merkezde toplar ve güvenlik kurallarını sunucuda "
            "uygular. Supabase, ilişkisel veriyi (kullanıcı, etkinlik, mekân, bilet "
            "türü, onay talepleri) hızlı kurulum ve migration ile sağlar; böylece "
            "özel veritabanı sunucusu kurulumu sadeleşir.",
        ),
        (
            "Sistem Genel Yapısı (Frontend – Backend – Veri Yapısı)",
            "İstemci katmanı view/ altındaki sayfalar ve js/ modüllerinden oluşur. "
            "İş mantığı katmanı server.js içindeki route handler’lar ve lib/mappers.js "
            "dönüşümleridir. Veri katmanı Supabase tablolarıdır: users, events, venues, "
            "ticket_types, booking_requests, user_follows vb. İstek akışı: tarayıcı → "
            "fetch(/api/...) → Express → Supabase → JSON yanıt → arayüz güncelleme.",
        ),
        (
            "Genel Sayfa Yapısı ve Sayfa İşlevleri",
            "index.html: vitrin, hero arama, etkinlik kartları. arama.html: Enter ile "
            "tam sayfa arama sonuçları (etkinlik + organizatör). etkinlik.html: detay, "
            "açıklama, bilet türleri, sepete ekleme. odeme.html: sepet özeti ve ödeme "
            "formu prototipi. profil.html: kayıt, giriş, sipariş geçmişi. "
            "organizator.html: etkinlik/mekân CRUD, onay bekleyen talepler. admin.html: "
            "organizatör oluşturma, etkinlik onayı. organizator-profil.html: herkese açık "
            "organizatör profili ve takip. 404.html: hata sayfası.",
        ),
        (
            "Sistem Mimarisi ve Veri Akışı",
            "UI katmanı yalnızca sunum ve kullanıcı girdisi; iş kuralları (rol kontrolü, "
            "onay zinciri, arama birleştirme) API’de. mapEvent/mapVenue fonksiyonları "
            "veritabanı satırlarını arayüz modeline çevirir. Organizatör etkinlik "
            "eklediğinde durum pending olur; admin onaylayınca listede yayınlanır. "
            "Başka organizatörün mekânı kullanılıyorsa önce mekân sahibi, sonra admin "
            "onayı gerekir.",
        ),
        (
            "Kullanıcı Senaryosu / Sistem Akışı",
            "Senaryo: Kullanıcı ana sayfada “konser” arar → arama.html’de etkinlikleri "
            "görür → etkinlik detayında bilet adedi seçer → sepete ekler → giriş yapar "
            "→ ödeme sayfasında bilgileri girer → sipariş tamamlanır (prototip). "
            "Organizatör panelinden yeni mekân (şehir, blok, koltuk sayısı) ve etkinlik "
            "tanımlanır; admin panelinden onaylanır.",
        ),
        (
            "Akış Diyagramı (Özet)",
            "[Başla] → Ana sayfa / Arama → Etkinlik seç → Sepete ekle → "
            "Giriş/Kayıt? → Ödeme → [Bitti]. "
            "Organizatör dalı: Giriş → Panel → Mekân/Etkinlik oluştur → "
            "Onay bekliyor → (Mekân sahibi?) → Admin onayı → Yayında.",
        ),
        (
            "Arayüz Tasarımı (UI/UX)",
            "Koyu temalı hero bölümü, turuncu vurgu rengi ve kart tabanlı etkinlik "
            "listesi kullanıldı. Ortak header (header.js) tüm sayfalarda tutarlı "
            "gezinme sağlar. Ana sayfada kategori filtreleri ve arama; etkinlik "
            "detayında bilet türü seçimi; organizatör ve admin panellerinde özet "
            "kartlar ve tablolar yer alır. Mobil uyum için esnek grid ve viewport "
            "meta etiketi uygulanmıştır. Ekran görüntüleri posterde sunulmuştur.",
        ),
        (
            "Veri Yapısı ve Dinamik İşlemler",
            "Etkinlikler: başlık, tarih, mekân, fiyat, icon, description, status. "
            "Mekânlar: konum, blok listesi (açık/kapalı, koltuk adedi). Sepet ve "
            "favoriler localStorage’da; oturum ebilet_user anahtarında. API’de kayıt "
            "ve girişte e-posta benzersizliği kontrol edilir; görsel yükleme MIME ve "
            "boyut ile sınırlanır. Arama uç noktası etkinlik ve organizatör tablolarında "
            "ILIKE sorgusu yapar.",
        ),
        (
            "Karşılaşılan Zorluklar ve Çözüm Yaklaşımları",
            "API_BASE çift tanımı js/config.js ile merkezileştirildi. events.icon "
            "alanının kısa VARCHAR olması uzun CSS sınıf adlarında 500 hatasına yol "
            "açtı; veritabanına emoji, arayüze ikon sınıfı yazıldı. Mekân onay "
            "zinciri için booking_requests tablosu ve ayrı panel fonksiyonları eklendi. "
            "Modüler JS dosyaları (events.js, venues.js, cart.js) bakımı kolaylaştırdı.",
        ),
        (
            "Test Süreçleri ve Senaryoları",
            "Manuel test: kayıt/giriş, etkinlik listeleme, arama (Enter → arama.html), "
            "sepete ekleme/çıkarma, organizatör etkinlik POST, admin onay, mekân blok "
            "düzenleme, organizatör profil takibi (misafir localStorage + API). "
            "Supabase bağlantısı sunucu açılışında kontrol edilir. Hatalı girişlerde "
            "API JSON hata mesajı döner.",
        ),
        (
            "Geliştirilebilecek Yönler (Future Work)",
            "Gerçek ödeme (iyzico/Stripe), e-posta bildirimleri, QR kodlu bilet, "
            "koltuk haritası görsel seçimi, çoklu dil, rate limiting ve JWT tabanlı "
            "oturum yönetimi, otomatik birim testler.",
        ),
        (
            "Sonuç ve Genel Değerlendirme",
            "eBilet projesi, internet ve web programlama dersinin beklenen HTML/CSS/JS "
            "ve backend çıktılarını bir arada sunar. Katmanlı yapı, rol bazlı paneller "
            "ve Supabase ile dinamik veri yönetimi uygulanmıştır. Ekip çalışmasıyla "
            "arayüz, API ve veritabanı migration’ları entegre edilmiş; poster ve bu "
            "rapor projenin teknik özetini tamamlamaktadır.",
        ),
    ]

    for title, body in sections:
        add_heading(doc, title, 1)
        add_body(doc, body)

    doc.save(str(DOCX_OUT))
    print(f"Rapor: {DOCX_OUT}")


if __name__ == "__main__":
    fill_poster()
    fill_report()
