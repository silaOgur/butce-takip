# Mimari ve ortak kurallar

Bu belge mevcut yapı ile sonraki fazların hedef mimarisini tanımlar. Faz 1, Faz 2 ve Faz 3 tamamlandı: SQLite şeması, migration, başlangıç verisi, banka hesabı formu ve kuruş/yerel tarih kuralları uygulandı. Açılış, kayıt ve yeniden açılışta kalıcılık iPhone 16 / iOS 18.3.1 simülatöründe doğrulandı. Elle işlem girişi ve ortak kayıt servisi uygulandı. Aylık özetler, kategoriye göre detaylar ve karşılaştırma tabloları sonraki fazlardır. Android cihaz kontrolü yapılmadı.

## Ekranlar ve navigasyon

Kök navigasyonda Ana Sayfa, Gelir ve Gider Detayları ve Aylık Karşılaştırma bulunan bir çekmece yer alır. Her ana sayfada sol üstte erişilebilir adı “Menüyü aç” olan üç çizgili simge bulunur. Hesap ve işlem formları yardımcı modal akışlarıdır; çekmecede dördüncü sayfa oluşturmazlar.

Uygulama açıldığında seçili ay cihazın yerel takviminden `YYYY-MM` olarak başlatılır. Ortak seçili ay durumu üç ekranda paylaşılır; ay seçicisi aynı durumu günceller. Uygulama yeniden açılınca seçili ayın bugünkü aya dönmesi planlanır; mali veriler SQLite'ta kalır.

Ana Sayfa kategori satırı, detay ekranına `{ month: '2026-12', type: 'expense', categoryId: 7 }` gibi tipli parametreler gönderir. Detay sayfası gelen ayı ortak durumla eşler, doğru sekmeyi ve kategori filtresini seçer. Parametreler kimlik taşır; görünen kategori adından filtre türetilmez. Manuel menü açılışında kategori filtresi temizlenir, ortak ay korunur. Sekme değişince önceki türe ait kategori filtresi temizlenir. Kullanıcı ayı veya filtreyi değiştirebilir ve filtreyi kaldırabilir. Yeni yönlendirme her seferinde parametreleri yeniden uygular; eski ekran durumunun kalmasına güvenilmez.

Gelir sekmesinin normal görünümü gelir kategorilerini ve ayrı “Kredi girişleri” bölümünü sunar. `type: 'credit'` filtresi yalnız kredi hareketlerini gösterir. Kredi bölümü kendi toplamını açıkça etiketler; gelir toplamına eklemez.

## Sorumluluklar

| Katman | Sorumluluk |
| --- | --- |
| screens / components | Formu ve durumu gösterir, kullanıcı eylemini servise iletir; mali hesap veya doğrudan SQL içermez. |
| state / navigation | Seçili ay, filtre parametreleri, yükleniyor/hata/başarı ve veri yenileme sürümünü yönetir. Mali verinin kaynağı SQLite'tır. |
| domain | Para ayrıştırma/biçimleme, yerel tarih, ay aralığı, türün bakiye etkisi, kredi dışlama, yüzde ve fark kurallarını tek yerde tanımlar. |
| services | Doğrulama, kategori bulma/oluşturma ve işlem yazımını transaction içinde koordine eder. Commit sonrası yenileme bildirir. |
| db / repositories | Parametreli SQL ve ortak sorgular; bakiye/aylık gruplama sorguları domain kurallarını izler. Aynı hesap farklı ekranlarda yeniden tanımlanmaz. |
| db / migrations | Şemayı ve başlangıç verisini sürümlü, mevcut kayıtları koruyan adımlarla oluşturur/değiştirir. |

Başlangıçta ek bir sunucu, küresel durum kütüphanesi veya ayrı bakiye önbelleği gerekmez. Hesaplamalar ortak domain işlevleri ve repository sorguları üzerinden sunulur.

## SQLite tablo taslağı

Kimlikler `INTEGER PRIMARY KEY`, adlar ve tarihler `TEXT` olarak planlanır. Bağlantıda `PRAGMA foreign_keys = ON` etkinleştirilir. Para alanlarında SQLite INTEGER ve tam sayı türü denetimi kullanılır; uygulama girişleri JavaScript güvenli tam sayı aralığında doğrulanır. Toplamların da bu aralıkta kalması kontrol edilir.

| Tablo | Alanlar ve ilişkiler | Kurallar |
| --- | --- | --- |
| banks | `id`, `name`, `normalized_name` | Boş olmayan ad; normalize ad UNIQUE. Aynı bankanın hesapları aynı bank_id kullanır. |
| accounts | `id`, `bank_id → banks.id`, `name`, `normalized_name`, `opening_balance_cents`, `currency` | Banka ve hesap adı zorunlu; UNIQUE(bank_id, normalized_name); currency yalnız TRY. Açılış bakiyesi işaretli tam sayı olabilir, sıfır geçerlidir. Güncel bakiye alanı saklanmaz. |
| categories | `id`, `kind`, `name`, `normalized_name`, `seed_key` (opsiyonel) | kind: income/expense/credit. UNIQUE(kind, normalized_name); seed_key doluysa UNIQUE ve sabit. Boş ad reddedilir. `(id, kind)` birleşimi de UNIQUE olur. |
| subcategories | `id`, `category_id → categories.id`, `name`, `normalized_name`, `seed_key` (opsiyonel) | UNIQUE(category_id, normalized_name); `(id, category_id)` UNIQUE; seed_key doluysa UNIQUE. |
| transactions | `id`, `account_id → accounts.id`, `kind`, `category_id`, `subcategory_id` (opsiyonel), `description` (opsiyonel), `amount_cents`, `transaction_date`, `created_at`, `updated_at` | amount_cents pozitif tam sayı; kind income/expense/credit. `(category_id, kind) → categories(id, kind)` ve `(subcategory_id, category_id) → subcategories(id, category_id)` ile tür ve ebeveyn tutarlılığı korunur. Tarih geçerli yerel YYYY-MM-DD; alt kategori veya kırpılmış açıklamadan en az biri gerekir. |

Yabancı anahtarlarda bağlı veriyi yanlışlıkla silmemek için `ON DELETE RESTRICT` kullanılır. Alt kategori NULL olabilir; kategori her zaman zorunludur. İndeksler: transactions(transaction_date, kind, category_id), transactions(account_id), transactions(subcategory_id). `created_at`/`updated_at` teknik zaman damgasıdır; aylık hesaplamanın girdisi değildir.

Ad eşleştirme ortak fonksiyonda baş/son boşlukları siler, tekrarlanan boşlukları birleştirir, Unicode NFC ve Türkçe küçük harfe dönüşüm uygular. SQLite NOCASE'in Türkçe harf davranışına güvenilmez. “ Eğitim ” ve “eğitim” aynı türde tek kayda gider. Farklı türlerde aynı görünen ad ayrı kategoridir. UNIQUE kısıtı yarış durumlarına karşı son denetimdir; çakışmada mevcut kayıt okunur. Banka ve hesap adları da aynı yöntemle normalize edilir.

Gerçek takvim doğrulaması domain katmanında yapılır; yalnız tarih metninin biçimini kontrol etmek 31 Şubat gibi günleri engellemez. Veritabanı CHECK kısıtları biçim, tür ve pozitif tutar gibi ikinci savunmayı sağlar. Sorgular parametreli yazılır.

### Migration ve başlangıç verisi

Şema sürümü `PRAGMA user_version` ile izlenir. Her migration ve sürüm yükseltmesi tek transaction'da uygulanır; hata olursa rollback yapılır ve ekranlar eksik şemayla açılmaz. İlk migration tabloları ve başlangıç verisini kurar. Uygulama açılışında tablolar silinip yeniden oluşturulmaz. Sonraki değişiklikler veri kopyalamayı gerektiriyorsa eski kayıt ve ilişkiler korunarak açık migration yazılır.

Başlangıç kategorileri sabit seed_key ile bir kez eklenir; tekrar açılışta çoğalmaz, kullanıcı kategorileri korunur:

| Tür | Kategori | Alt kategoriler |
| --- | --- | --- |
| expense | Eğitim | Okul ödemesi, online kurs, kitap |
| expense | Fatura | Su, elektrik, doğalgaz, telefon, internet |
| expense | Kira | Ev kirası, dükkân kirası |
| expense | Alışveriş | Çocuk alışverişi, mutfak, giyim |
| expense | Diğer | Yok |
| income | Maaş | Yok |
| income | Kira geliri | Yok |
| income | Harçlık | Yok |
| income | İkramiye | Yok |
| income | Diğer | Yok |
| credit | Kredi girişi | Yok |

“Gelir ve para girişleri” kullanıcı grubu teknik olarak income ve credit türlerine ayrılır. Kredi kategorileri normal gelir kategorileri arasından seçilmez. Yeni kategori de seçili işlem türünde oluşturulur.

## Para ve tarih sözleşmesi

- Kullanıcı `1234,56` veya Türkçe gruplanmış `1.234,56` girebilir; sonuç 123456 kuruştur. Gruplama varsa binlik gruplar doğrulanır. `1234` de geçerlidir. Nokta ondalık ayracı olarak yorumlanmaz; biçim hatasında örnek gösterilir.
- Ayrıştırma rakam dizileriyle yapılır; kayan noktalı `parseFloat(tutar) * 100` sonucu temel alınmaz. İkiden çok ondalık basamak, boş, sıfır ve negatif işlem tutarı reddedilir. Açılış bakiyesi ayrı ayrıştırma kuralıyla sıfır ve negatif değeri destekler; boş giriş reddedilir.
- SQLite ve domain para değerleri kuruştur. TRY biçimlendirmesi yalnız gösterim sınırında yapılır. Yüzdeler örneğin bir ondalık basamağa yuvarlanabilir; para hesabı gösterimdeki yüzdeye dayanmaz.
- İşlem tarihi cihazın yerel takviminde `YYYY-MM-DD` tutulur; tarih alanı UTC'ye çevrilmez. ISO zaman damgasını keserek gün çıkarılmaz. İleri tarihli gerçekleşmemiş hareket ilk sürümde reddedilir; tarihi bugün veya geçmiş gün olabilir.
- Ay aralığı `[ayın ilk günü, sonraki ayın ilk günü)` olarak hesaplanır; son günün saatine ihtiyaç duyulmaz. 2027-01 karşılaştırmasının önceki ayı 2026-12'dir. Geçmiş kayıtlar `created_at` değil `transaction_date` ile gruplanır.
- Açılış bakiyesi, kullanıcının takibe başlarken belirlediği baz tutardır. Tarihsel banka bakiyesi raporu planlanmaz. Sonradan girilen eski hareketlerin bu baz tutarda zaten sayılmamış olması gerektiği hesap formunda açıklanır.

## Ortak hesaplamalar ve örnekler

**Güncel hesap bakiyesi:** açılış + gelir + kredi − gider; transfer adımından sonra gelen transfer − giden transfer de eklenir. Tüm kayıtlı hareketler kullanılır; seçili aya göre filtrelenmez. Örnek: 10.000 TL açılış + 30.000 TL maaş + 5.000 TL kredi − 8.000 TL gider = 37.000 TL. Aynı bankadaki ikinci hesap 3.000 TL ise banka satırı 40.000 TL'dir. Başka bankada 2.000 TL varsa Bankalardaki Net Para 42.000 TL'dir. Bu kart kredi borcunu düşen bir varlık/borç hesabı değildir; istenen biçimde hesap bakiyelerinin toplamıdır.

**Aylık toplam:** yalnız seçili ayın income kayıtları gelir, expense kayıtları giderdir. Örnekte hareketler Aralık'taysa gelir 30.000 TL, gider 8.000 TL olur. Kredi girişi 5.000 TL bankayı artırır ve detayda ayrı görünür; gelir kartına, gelir dağılımının payına/paydasına ve gelir karşılaştırmasına girmez.

**Kategori yüzdesi:** aynı ay ve türde kategori toplamı / genel toplam × 100. 10.000 TL giderin 2.000 TL'si Eğitim ise %20'dir. Toplam sıfırsa yüzde 0 gösterilir, bölme yapılmaz. Ayrı ayrı yuvarlanan yüzdelerin toplamı küçük bir farkla %100'den sapabilir. Dağılım satırları veriden üretilir; kategori adlarına göre sabitlenmez. Hareketi olmayan dağılımda boş durum gösterilir.

**Aylık fark:** seçili ay − önceki ay. Yüzde değişimi, önceki ay pozitifse fark / önceki ay × 100; metinde mutlak yüzde ile artış/azalış gösterilir.

| Önceki | Seçili | Gösterim |
| --- | --- | --- |
| 1.200 TL | 1.500 TL | 300 TL arttı · %25 |
| 1.500 TL | 1.200 TL | 300 TL azaldı · %20 |
| 0 TL | 500 TL | 500 TL arttı · Bu ay başladı |
| 500 TL | 0 TL | 500 TL fark · %100 azaldı |
| 500 TL | 500 TL | 0 TL · Değişmedi · %0 |
| 0 TL | 0 TL | İki ayda da hareket yoksa satır gösterilmez. |

Karşılaştırmada kategori kümesi iki aydaki kategori kimliklerinin birleşimidir; eksik ay tutarı 0 kabul edilir. Gelir tablosu yalnız income, gider tablosu yalnız expense kullanır. Her tablo genişliği yetmezse yatay kaydırılır; tutar ve durum yazıları kesilmez.

| Hareket | İlgili hesap bakiyesi | Bankalardaki toplam | Aylık gelir / dağılım / gelir karşılaştırması | Aylık gider / dağılım / gider karşılaştırması |
| --- | --- | --- | --- | --- |
| Açılış bakiyesi | Baz tutarı belirler | Etkiler | Etkilemez | Etkilemez |
| Gelir | Artırır | Artırır | İşlem ayını artırır | Etkilemez |
| Gider | Azaltır | Azaltır | Etkilemez | İşlem ayını artırır |
| Kredi girişi | Artırır | Artırır | Etkilemez | Etkilemez |
| Kendi hesapları arasında transfer (G08) | Kaynak azalır, hedef artar | Değişmez | Etkilemez | Etkilemez |

## İşlem kaydı ve ekranların yenilenmesi

```mermaid
flowchart TD
  A[İşlem formu] --> B[Domain: tutar, yerel tarih, tür ve alan doğrulama]
  B --> C[Servis: SQLite transaction başlat]
  C --> D[Kategoriyi bul veya oluştur; hesap ve alt kategori ilişkisini doğrula]
  D --> E[İşlem kaydını ekle]
  E --> F[Commit]
  F --> G[Veri sürümünü artır; ilgili sorguları yeniden oku]
  G --> H[Güncel hesap ve banka toplamları]
  G --> I[Seçili ay özeti ve dağılımlar]
  G --> J[Filtreli detay ve aylık karşılaştırma]
  G --> K[Formu kapat; başarı bildirimi göster]
  C --> L[Hata durumunda rollback]
  D --> L
  E --> L
  F --> L
  L --> M[Formu koru ve anlaşılır hata göster]
```

Kategori oluşturma ve işlem ekleme aynı kayıt akışında tek transaction'dır; iptal veya hata yarım kayıt bırakmaz. Başarı bildirimi commit sonrasında çıkar. Yeniden okuma başarısızsa kaydın gerçekleştiği belirtilir ve yeniden yükleme sunulur; kullanıcı ikinci kez kaydetmeye yöneltilmez. Kaydetme sürerken buton devre dışı olur. Görünmeyen ekranlar sonraki odakta yeni veri sürümünü okuyarak güncellenir. Geçmiş kayıt o ayı etkiler; görünür seçili ay başka ise aylık kartların değişmemesi beklenir, güncel banka bakiyesi yine değişir.

## Sonraki veri akışları

G07'de düzenleme/silme, aynı kalıcı kaynak üzerinden yürür. Kayıt öncesi eski hesap/ay ve kayıt sonrası yeni hesap/ay belirlenir; commit sonrası tüm bağlı sorgular geçersiz sayılır. Bakiye elle artırılıp azaltılmaz, kayıtlardan yeniden türetilir. Silme onayı kullanıcı akışına eklenir.

G08'de yeni migration ile `transfers(id, from_account_id, to_account_id, amount_cents, transaction_date, description)` tablosu planlanır. Kaynak ve hedef farklı, tutar pozitif, iki hesap TRY ve mevcut olmalıdır. Tek transfer kaydı iki hesabın hesaplama sorgusuna ters işaretle katılır; bağımsız iki gelir/gider kaydı oluşturulmaz. Yazım tek transaction'dır. Transfer formu ve hesap hareketi görünümü yardımcı akışlarda sunulur; çekmecedeki üç sayfa korunur. Ücret/komisyon gerekirse ayrı giderdir; bu adımın otomatik parçası değildir.


## Faz 2 uygulama notları

Kalıcı dosya `butce.db`, şema sürümü 1. `BudgetDatabaseProvider` migration bitmeden ekranları açmaz; hata durumunda kayıtları silmeden tekrar deneme sunar. Hesap formu çekmeceye sayfa eklemeyen React Native Modal’dır; kendi SafeAreaProvider’ı ve klavye için kaydırılabilir alanı vardır. Ana Sayfa şimdilik hesapları tek tek gösterir; banka bazında gruplama ve özet kartlar Faz 4 kapsamındadır.

`src/db/connection.ts`, transaction için ayrı Expo SQLite bağlantısı açar, bu bağlantıda `foreign_keys=ON` ve `busy_timeout=5000` ayarını BEGIN IMMEDIATE’den önce yapar. PRAGMA foreign_keys bağlantıya özeldir ve transaction içinde etkinleştirilemez; bu nedenle yalnız ana bağlantıda ayarlamak yeterli sayılmaz. Migration ve hesap ekleme, bu bağlantıda commit/rollback ile atomik yürür. Bakiye saklanmaz; repository açılış + kayıtlı hareketleri sorgular. Açılış için transactions kaydı oluşturulmaz.

G02b’nin hesap yok akışı Ana Sayfa’daki boş durum ve ilk hesap formudur. G03, hesap bulunmadığında aynı hesap formunu işlem girişine bağladı; hesap kaydından sonra işlem formuna geçiş ayrı boş test cihazında doğrulandı.


## Faz 3: ortak işlem kaydı

`src/domain/transactions.ts` içindeki NewTransaction, UI’dan ve sağlayıcıdan bağımsız modeldir: income/expense/credit türü, accountId, mevcut/yeni kategori seçimi, opsiyonel subcategoryId, açıklama, tam sayı amountCents ve yerel transactionDate. Elle giriş metnini fromManualInput mevcut parseMoney ile kuruşa dönüştürür. `src/services/transactions.ts` içindeki createTransaction modeli doğrular ve tek transaction içinde hesabı, kategori türünü ve alt kategori ilişkisini kontrol edip kaydı tamamlar. SQL yalnız db/repositories altında çalışır; formda SQL yoktur. Şema sürümü 1 korundu; yeni alan gerekmedi.

Yeni kategori aynı tür ve normalize adla zaten varsa mevcut kimlik kullanılır. Kategori ve işlem birlikte commit/rollback olur. Bakiye ve aylık toplam güvenli tam sayı sınırını aşarsa kayıt geri alınır. Aylık sorgu işlem gününü kullanır ve kredi girişini gelirden çıkarır. Toplamlar sürücünün sayıyı erken yuvarlamaması/reddetmemesi için SQL’den metin olarak alınır, ortak kuruş doğrulamasıyla sayıya çevrilir.

TransactionForm kontrollü girdileri toplar, onSave üzerinden kayıt akışını çağırır; hata durumunda kendi state’ini korur. Ref ve disabled durumu çift dokunmayı engeller. TransactionEntryProvider hesap yoksa önce AccountForm’u gösterir. iOS’ta modal değiştirme sırasında görülen boş ekran, yükleme/hesap/işlem adımlarının tek Modal içinde gösterilmesiyle giderildi. Commit sonrası BudgetDataProvider veri sürümünü artırır; mevcut hesap listesi ve son işlem listesi SQLite’ı yeniden okur. Okuma hatası yeni kayıt gönderilmesini gerektirmez; yeniden yükleme sunulur.

Aylık Karşılaştırma sayfasında sağ üstte + İşlem Ekle ve kayıt sonucunu izlemek için tüm aylardan son 10 işlem bulunur. Bu liste G05’in hiyerarşik detay ekranı veya G06’nın karşılaştırma tablosu değildir.

İleride banka adapter’ı gelen hareketi NewTransaction modeline dönüştürerek aynı createTransaction servisini çağırabilir. Bu fazda banka bağlantısı, senkronizasyon, dış işlem kimliği veya dış kayıt tekilleştirme uygulanmadı; bunlar test bankası fazının kapsamıdır. UI’daki çift dokunma engeli banka senkronizasyonu için idempotency sağlamaz.
