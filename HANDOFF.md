# Proje devir notu

## Git hazırlığı — 14 Aralık 2026

**Güncel sonuç:** GitHub girişi silaOgur hesabıyla tamamlandı. Kullanıcının açık talebiyle https://github.com/silaOgur/butce-takip herkese açık deposu oluşturuldu. origin bu depoya bağlandı; main dalı gönderildi ve origin/main takibi ayarlandı. Aşağıdaki bağlantı bekleme notları hazırlık aşamasının geçmiş kaydıdır. Uygulama veritabanları ve yerel ortam dosyaları gönderilmedi. Bu görevde uygulama testleri yeniden çalıştırılmadı; Faz 4 başlatılmadı.

Yerel Git deposu main dalıyla oluşturuldu. İlk commit için mevcut kaynaklar, testler, kilit dosyası ve proje belgeleri hazırlandı. .gitignore; cihaz veritabanlarını, ortam değişkenlerini, imzalama dosyalarını, node_modules ve Expo önbelleğini dışlar. GitHub hesabı bağlantısı ve uzak depoya gönderim henüz doğrulanmadı. Bu işte uygulama kodu değişmedi; uygulama testleri tekrar çalıştırılmadı. Sonraki geliştirme görevi kullanıcı onayıyla Faz 4 / G04 olarak kalır.

İlk yerel commit: 9b555ad (42 dosya). GitHub CLI kuruldu; gh auth status oturum bulunmadığını doğruladı. Tarayıcı üzerinden cihaz koduyla giriş başlatıldı; kullanıcının GitHub yetkilendirmesi bekleniyor. Uzak depo henüz eklenmedi, push yapılmadı. Commit dosya listesi ve yaygın gizli anahtar kalıpları kontrol edildi; eşleşme yoktu. git diff --cached --check mevcut iki dosyada dosya sonu boş satır uyarısı verdi; bu Git işi kapsamında uygulama kaynakları değiştirilmedi.

## Güncel durum — 14 Aralık 2026

**Faz 1, Faz 2 ve Faz 3 (G01, G02a, G02b, G03) tamamlandı.** Expo/TypeScript iskeleti, üç boş ekran ve çekmece menü hazır. Uygulama iPhone 16 / iOS 18.3.1 simülatöründe açıldı; menüyle üç sayfaya geçiş, menüyü kapatma ve Ana Sayfa'ya dönüş gözle doğrulandı. Android cihaz/emülatör testi yapılmadı.

**Kullanıcının isteğiyle Faz 3 sonunda duruldu. Faz 4 başlatılmadı.** Kullanıcı faz faz onay alınarak ilerlenmesini istedi. Kod düzenleyici tercihi VS Code; bilgisayarda 1.150.0 kurulu.

## Tamamlanan kapsam

- Altı Türkçe proje belgesi ve faz/görev/adım takip kutuları hazır; mevcut .DS_Store ve kullanıcı dosyaları korundu.
- package.json, package-lock.json, app.json, tsconfig.json, .gitignore ve index.ts hazır; bağımlılıklar kurulu.
- App.tsx: GestureHandlerRootView, SafeAreaProvider ve NavigationContainer.
- src/navigation/: tipli ekran adları, üç sayfalı çekmece ve history geri davranışı.
- src/screens/: Ana Sayfa, Gelir ve Gider Detayları, Aylık Karşılaştırma boş ekranları.
- src/components/: ortak ScreenPlaceholder ve “Menüyü aç” erişilebilir adlı üç çizgili MenuButton.
- Faz 2: SQLite bağlantısı ve sürüm 1 migration; başlangıç kategorileri; banka hesabı formu; ortak para, ad ve yerel tarih yardımcıları; üretim migration ve servislerini kullanan 5 test grubu uygulandı. İşlem formu Faz 3’te eklendi; aylık ekranlar ve hiyerarşik detaylar sonraki fazların kapsamıdır.

## Gerçek doğrulama sonuçları

| Kontrol | Sonuç |
| --- | --- |
| npm kurulumu / npm ls --depth=0 | Başarılı; package-lock.json mevcut ve kök bağımlılıkları package.json ile eşleşiyor. |
| EXPO_NO_TELEMETRY=1 npx --no-install expo install --check | Son denemede çıkış 0; “Dependencies are up to date”. Önceki çevrimdışı kontrol sınırlaması bu son kontrolün sonucu olarak kullanılmadı. |
| npm run typecheck | 11 Aralık son denemede çıkış 0; hata yok. |
| Android/iOS Metro-Hermes dışa aktarımı | Önceki turda her iki platform için başarılı. Bu işlem yerel uygulama derlemesi veya Android cihaz testi değildir. |
| iOS açılışı | iPhone 16, iOS 18.3.1 (22D8075), Expo Go / SDK 58 ile Ana Sayfa görüldü. |
| Sol üst menü | Üç çizgili butonla açıldı; yalnız Ana Sayfa, Gelir ve Gider Detayları, Aylık Karşılaştırma seçenekleri gözlendi. |
| Üç ekran / dönüş | Ana Sayfa → Detaylar → Aylık Karşılaştırma → Ana Sayfa akışı doğrulandı. Her ekranın başlığı ve açıklaması görüldü; seçim sonrası menü kapandı. |
| Menü dışına dokunma | Aylık Karşılaştırma üzerinde menü açılıp sağdaki karartılmış alana dokunuldu; menü kapandı, aynı sayfada kalındı. |
| Android geri düğmesi | Android emülatörü/adb mevcut olmadığı için denenmedi; iOS'ta menüden Ana Sayfa'ya dönüş denendi. |

Computer Use başlangıçta erişim reddi, zaman aşımı ve bazı erişilebilirlik tıklamalarında durum değişikliği bildirdi. Son kontrolde güncel ekran görüntülerine dayanan koordinat tıklamalarıyla akış tamamlandı; her adım sonrasında erişilebilirlik ağacı yeniden okundu. Başarısız ilk denemeler başarılı kullanıcı akışı sayılmadı.

## Simülatör kurulum sorunu nasıl çözüldü?

Xcode 16.2 yüklüydü ancak runtime listesi boştu. `xcodebuild -downloadPlatform iOS`, 8,72 GB indirmeyi %100'e getirdikten sonra MobileAssetError.Download 16 / “not having an extractor” hatası verdi. `xcodebuild -checkFirstLaunchStatus` geçti; ilk kurulum eksikliği doğrulanmadı. Bu hata npm veya uygulama koduna ait değildi.

Kullanıcının arşivi açıp çalıştırma isteğiyle:

1. Açılabilir arşiv erişilebilir eski önbelleklerde bulunamadı. Logda kayıtlı resmî Apple CDN adresinden ayrı klasöre tekrar indirildi.
2. Boyut 8724152320 bayt; SHA-256 `453f705bfd2ad13c42de502cafebbd462340d7a9614cf5a2e6a6475f31a1a100` Apple CDN başlığıyla eşleşti.
3. Apple `aa list -v` ile arşiv içeriği incelendi. AssetData/044-77235-048.dmg ve plist dosyaları vardı; göreli yollar kontrol edildi.
4. `aa extract` çıkış 0 verse de dosya üretmedi. Apple asset biçimi için `aa patch -dst` kullanıldı; çıkış 0 ve disk görüntüsü oluştu. Arşiv anahtarı Apple'ın indirme metaverisinden geldi; uygulama koduna eklenmedi.
5. `xcrun simctl runtime add /private/tmp/butce-simulator-archive/extracted/AssetData/044-77235-048.dmg` çıkış 0; runtime Ready oldu. İmza denetimleri ve sistem korumaları kapatılmadı.
6. Ayrı test cihazı oluşturulup bootstatus tamamlandı; Expo CLI üzerinden Expo Go kurulup proje açıldı.

Runtime: iOS 18.3.1 / 22D8075; listede iOS 18.3 adıyla görünür. Runtime görüntü kimliği: `403BD0FC-6BFC-41CA-BD72-D8FB8CE3414F`.
Test cihazı: **Butce Takip Test iPhone**, iPhone 16, UUID `6A8BB731-49F5-4DDB-A7C7-2BF74D373F33`. Mevcut cihazlar silinmedi.

Arşiv, indirme parçaları, çıkarılmış disk görüntüsü ve günlükler `/private/tmp/butce-simulator-archive/` içinde bırakıldı. download.py tamamlandı; aynı indirmeyi yeniden başlatma. Geçici dosyalar uygulamanın çalışma bağımlılığı değildir ve sistem sonradan temizleyebilir. Kullanıcı dosyaları silinmedi.

## Çalıştırma

Proje klasöründe `npm start` veya `npm run ios`. Son kullanılan sunucu: `EXPO_NO_TELEMETRY=1 npx --no-install expo start --localhost --port 8081`; iOS açmak için Expo terminalinde `i` kullanıldı. Test sonunda Metro ve sanal iPhone kullanıcı inceleyebilsin diye çalışır bırakıldı. Aynı porta ikinci sunucu açmadan önce mevcut işlemi kontrol et. Son görünen ekran Ana Sayfa.

## Teknik kararlar

- React Native, Expo, TypeScript; Android ve iOS; cihazda SQLite ve yalnız TRY.
- Tek kullanıcı, çevrimdışı çalışma, elle veri girişi; ilk sürümde sunucu/hesap/banka entegrasyonu yok.
- React Navigation ile üç sayfalı çekmece; hesap ve işlem formları yardımcı modal akışları.
- Ortak seçili ay; detay geçişinde ay, tür ve kategori kimliği. Yeniden açılışta güncel ay seçilir.
- Banka ve hesap ayrımı; güncel bakiyeler açılış + hareketlerden türetilir. Seçili ay banka bakiyelerini sınırlamaz.
- Kredi ayrı işlem türüdür; bakiyeyi artırır, gelir kartı/dağılımı/karşılaştırmasını etkilemez. Gelir detayında ayrı bölümden izlenir.
- Türkçe tutar ayrıştırma, pozitif işlem kuruşu; açılış bakiyesi sıfır veya negatif olabilir. Tarih yerel YYYY-MM-DD; ilk sürüm ileri tarihli hareket kabul etmez.
- Yeni kategori aynı tür ve normalize adda varsa tekrar kullanılır. Kategori ve işlem tek transaction'da kaydedilir.
- Düzenleme/silme G07, transfer ayrı tablo ve migration ile G08 kapsamındadır.

## Faz 2 doğrulaması — 11 Aralık 2026

`expo-sqlite 58.0.18` kuruldu; Expo uyumlu sürüm aralığı `~58.0.18`, kilit dosyası ve app.json config plugin güncellendi. Uygulama `butce.db` dosyasını açar; migration sürüm 1'dir.

Yeni dosyalar: src/domain/money.ts, names.ts, dates.ts; src/db/types.ts, connection.ts, BudgetDatabaseProvider.tsx, migrations/index.ts, migrations/seed.ts, repositories/accounts.ts; src/services/accounts.ts; src/components/AccountForm.tsx; tests/domain.test.mts ve tests/database.test.mts. Ana Sayfa hesap listesi/form girişine dönüştü. Diğer iki sayfa şimdilik yer tutucu.

| Kontrol | Gerçek sonuç |
| --- | --- |
| npm run typecheck | Son kaynak düzenlemesi sonrası çıkış 0. |
| npm test | 5 test grubu geçti. Para/tarih/ad, migration/seed tekrarsızlığı, dosyayı kapatıp açma, kendi kategorisini koruma, gelecekteki şema sürümünü reddetme, foreign key ve tutar/tarih kısıtları, banka/hesap ve migration rollback kontrol edildi. |
| Expo bağımlılık kontrolü | Dependencies are up to date; çıkış 0. |
| iOS/Android Metro-Hermes export | /private/tmp/butce-phase2-export altında iki platform paketleri oluşturuldu. Bu yerel uygulama derlemesi veya Android cihaz testi değildir. |
| iOS boş hesap akışı | Hesap yokken ilk hesap çağrısı göründü; form açıldı. Boş banka/hesap ve boş bakiye kaydı engellendi. |
| Türkçe tutar | Vadesiz hesabına 1.234,56 yazıldı; veritabanına 123456 kuruş girdi ve ekranda aynı tutar göründü. |
| Aynı banka / negatif / sıfır | Aynı bankaya Ek hesap (-123,45 TL) ve Sıfır hesap (0 TL) eklendi. Banka adı harf/boşluk farklarıyla tek banka olarak kaldı. |
| Yinelenen hesap | Aynı banka ve “ vadesiz ” adıyla yeniden kayıt reddedildi. Form iptal edildi; fazladan hesap oluşmadı. |
| Başarı bildirimi | Commit sonrası form kapandı; “Banka hesabı kaydedildi.” görüldü. |
| Kalıcılık | Expo Go simctl terminate ile tamamen kapatılıp exp://127.0.0.1:8081 ile açıldı; üç hesap korundu. Bu yalnız Fast Refresh testi değildi. |
| Native SQLite kontrolü | Yeniden açılış öncesi/sonrası sürüm 1; 1 banka, 3 hesap, 11 kategori, 13 alt kategori, 0 işlem. integrity_check=ok, foreign_key_check boş. Açılışlar transactions tablosuna yazılmadı. |
| Menü ve yerleşim | Menüden detay sayfasına ve Ana Sayfa'ya dönüş çalıştı. Formun çentikle çakışan üst boşluğu Modal içindeki SafeAreaProvider ile düzeltildi ve yeni görünüm kontrol edildi. |

Native ortam iPhone 16 / iOS 18.3.1, Expo Go SDK 58. Android cihaz, yazılım klavyesi ve büyük yazı modunun kapsamlı kontrolü bu tur yapılmadı; G09'da ele alınacak. Node testleri geçici veritabanında çalışır ve kendi geçici dosyalarını temizler; simülatördeki kullanıcı veritabanına test fixture'ı enjekte etmez.

Simülatörde incelemek için bırakılan örnek kayıtlar: **Faz 2 Test Bankası** altında Vadesiz (123456 kuruş), Ek hesap (-12345 kuruş), Sıfır hesap (0 kuruş). Bunlar gerçek banka verisi değildir. Önceden mevcut dosya veya kullanıcı kaydı silinmedi. Yalnız test için oluşturulan ayrı Node veritabanları test bitince temizlendi.

Bağlantı kararı: foreign_keys her SQLite bağlantısına özel olduğu için transaction bağlantısı ayrıca açılır; BEGIN IMMEDIATE öncesinde foreign_keys=ON ve busy_timeout=5000 uygulanır. Çok adımlı yazmalar tek commit/rollback içindedir. Domain doğrulama ve servis orkestrasyonu ekrandan, SQL repository'den yönetilir. Açılış bakiyesi aylık gelir/gider değildir. Kayıttan sonra okuma hata verirse hesap yeniden kaydedilmez; ekranda yeniden yükleme sunulur.

Hesap yok yönlendirmesi bu fazda Ana Sayfa'nın ilk hesap çağrısıdır. İlk işlem öncesi aynı gereksinimin işlem formuna bağlanması G03'te yapılacak; işlem formu henüz oluşturulmadı. Yol haritasındaki bütünleşik kabul senaryoları (ör. banka bazında toplam) sonraki ekranları içerdiğinden henüz bütünüyle işaretlenmedi.

## Faz 3 / G03 — tamamlanan iş ve sonuçlar

Kullanıcının 14 Aralık isteği uygulandı: elle işlem ekleme; form/servis/repository ayrımı; ileride banka adapter’ının kullanabileceği ortak kayıt modeli. Banka API’si, senkronizasyon ve dış işlem kimliği eklenmedi. Yeni paket ve şema değişikliği gerekmedi; migration sürümü 1 ve eski hesaplar korundu.

Yeni dosyalar: src/domain/transactions.ts; src/services/transactions.ts; src/db/repositories/categories.ts ve transactions.ts; src/components/TransactionForm.tsx; src/state/BudgetDataProvider.tsx ve TransactionEntryProvider.tsx; tests/transactions.test.mts ve ortak tests/helpers/sqlite.mts. AccountForm gerektiğinde tek modal içine gömülebiliyor. App/navigasyon, hesap sorgusu, HomeScreen ve MonthlyComparisonScreen bu akışa bağlandı.

- Form SQL çalıştırmaz. Elle girilen tutar fromManualInput/parseMoney ile kuruşa çevrilir; createTransaction yalnız NewTransaction alır. React’e bağımlı değildir.
- Kayıt servisi alanları, mevcut hesabı, kategori türünü, alt kategori ebeveynini ve güvenli sayı sınırlarını doğrular. Repository kategori bulma/oluşturma ve işlem INSERT sorgularını yürütür. İki yazma tek transaction içindedir.
- Başarı yalnız commit sonrası bildirilir. Form kapanır; veri sürümü değişince mevcut ekranlar SQL’i yeniden okur. Okuma hatasında kullanıcı aynı işlemi tekrar eklemeye yönlendirilmez.
- Kayıt sürerken ref/disabled çift dokunmayı engeller. Hata form state’ini silmez. iOS’ta hesap modalından işlem modalına hızlı geçiş boş ekran verdi; içerikleri tek Modal’a alarak düzeltildi ve yeni boş cihazda yeniden doğrulandı.
- Aylık Karşılaştırma’nın sağ üstünde + İşlem Ekle bulunur. Altındaki son 10 kayıt listesi tüm ayları kapsar; aylık tabloları veya G05 detay ekranını tamamlanmış göstermez.

### Gerçek doğrulama

1. `npm test`: mevcut 5 + yeni 7 = **12 test geçti**. Doğrudan servis çağrısıyla gelir/gider/kredi bakiye etkisi, kredi hariç aylık gelir, 350 TL → 35000 kuruş, önceki ay, dosyayı kapatıp açma, normalize kategori eşleştirme, yanlış ilişki/tutar/tarih, rollback ve sayı sınırları doğrulandı. Başlangıçta toplam taşması testi Node SQLite’ın sayıyı doğrulamadan önce reddetmesi nedeniyle başarısızdı; toplamlar metin olarak okunup doğrulanarak düzeltildi ve 12/12 geçti.
2. `npm run typecheck`: son modal düzenlemesi sonrası geçti. Kullanıcının gereksiz test tekrarından kaçınma isteğiyle ek geniş test/yeniden paketleme yapılmadı.
3. Ana test cihazı iPhone 16 / iOS 18.3.1 (`6A8BB731-49F5-4DDB-A7C7-2BF74D373F33`): Gider, yeni “Faz 3 Deneme” kategorisi, “G03 geçmiş ay kitap alımı”, 350 TL ve 2026-11-15 kaydedildi. Native SQLite kaydı `(amount_cents=35000, typeof=integer, transaction_date=2026-11-15, kind=expense)` olarak okundu. Kasım toplamı 35000 kuruş. Üç eski hesap korundu; Vadesiz bakiyesi 123456 → 88456 kuruş oldu; integrity_check=ok, foreign_key_check boş, user_version=1.
4. Aynı formda önce sıfır tutar denendi: anlaşılır hata çıktı; kategori, açıklama, tarih ve hesap seçimi korundu. Tutar 350’ye düzeltilince form kapandı ve “İşlem kaydedildi.” göründü. Son kayıt listesi ve Ana Sayfa bakiyesi yenilendi.
5. Expo Go simctl terminate ile tamamen kapatılıp openurl ile açıldı. 350 TL’lik Kasım kaydı listede ve 884,56 TL bakiye ekranda korundu; yalnız Fast Refresh testi yapılmadı.
6. Hesap yok akışı için mevcut veriyi silmeden ayrı boş test cihazı oluşturuldu: “Butce G03 Hesapsiz Dogrulama” (`84C68E72-E1B2-45DF-A04E-88EFF749DEB7`). + İşlem Ekle önce AccountForm’u açtı. “G03 Yeni Akış Test / Vadesiz / 0 TL” kaydedilince işlem formu seçili hesapla açıldı. Ardından 100 TL gelir / Maaş kaydı başarıyla oluşturuldu. Kredi UI denemesi kaydedilmeden kapatıldı; kredi hesap kuralları otomatik testte doğrulandı.
7. İlk modal hatasını gösteren ayrı test cihazı “Butce G03 Ilk Hesap Test” (`5D5F1A05-45CE-4FAB-949E-6B8B9FA5748E`) kapatıldı; verileri silinmedi. Ekran kontrolü zaman zaman timeout veya kullanıcı pencereyi değiştirdi bildirimi verdi; güncel ekran alınarak başarılı adımlar ayrı doğrulandı.

Sınırlar: Android cihaz, tüm klavye/erişilebilirlik senaryoları ve gerçek banka bağlantısı denenmedi. Bilerek oluşturulan test işlemleri/hesapları ve kullanıcı tarafından eklenen diğer kayıtlar silinmedi. Son açık cihaz Hesapsiz Dogrulama; Metro localhost:8081 üzerinde çalışır bırakıldı.

## Sonraki görev — bu tur uygulanmadı

Faz 4 / G04 — Ana Sayfa. Girdiler: mevcut kayıt servisi, getMonthTotals, hesap sorguları ve ortak veri yenileme. Seçili ay, üç daire özet, banka bazında toplamlar ve kategori dağılımları hazırlanacak; sonra G05 kategori filtreli detay akışı. Faz 4 için ayrı kullanıcı talimatı/onayı beklenir. Banka adapter’ı, senkronizasyon ve dış kimlik tekilleştirmesi test bankası fazına aittir.


## G03 düzeltmesi — kaydet düğmesinin görünürlüğü

İşlem formunun kaydet düğmesi uzun ScrollView içeriğinin sonunda kaldığı için gider girişinde görünmüyordu. TransactionForm’da düğme ve hata mesajı kaydırılan alanın dışındaki sabit alt bölüme taşındı. Düğme türe göre Gideri ekle / Geliri ekle / Kredi girişini ekle olarak adlandırıldı; kayıt servisi ve SQL kuralları değişmedi.

Simülatörde Gideri ekle düğmesinin kaydırmadan göründüğü ve açık formdaki mevcut girdilerin korunduğu gözle doğrulandı. Kullanıcının taslak işlemi kaydedilmedi veya değiştirilmedi. npm run typecheck geçti. İş kuralları değişmediği için test paketi tekrar çalıştırılmadı. Faz 4 başlatılmadı.
