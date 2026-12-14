# Kişisel Bütçe Takibi

Durum: **Faz 1, Faz 2 ve Faz 3 tamamlandı.** SQLite şeması, başlangıç kategorileri, banka hesabı formu ve kalıcılık iPhone 16 simülatöründe (iOS 18.3.1) doğrulandı. Android cihaz testi henüz yapılmadı. Faz 3 sonunda duruldu; Faz 4 başlatılmadı.

Tek kullanıcılı, Türkçe ve çevrimdışı çalışan bir Android/iOS uygulaması planlanıyor. Para birimi TRY; banka hesaplarını, açılış bakiyelerini ve hareketleri kullanıcı elle girer. İlk sürüm banka entegrasyonu, sunucu veya kullanıcı hesabı gerektirmez. Kayıtlar cihazdaki SQLite veritabanında tutulur; cihazlar arası eşitleme ve yedekleme bu kapsamın dışındadır.

## Üç sayfanın kullanıcı akışı

Sol üstteki üç çizgili menü simgesi, yalnızca şu üç sayfayı içeren çekmece menüyü açar:

1. **Ana Sayfa:** Dikey kaydırılır. Üst bölümde daire biçiminde Bankalardaki Net Para, Gelir ve Gider kartları bulunur. Dar ekranlarda kartlar okunabilir bir düzende yerleşir. Net para kartının altında her bankanın adı ve o bankadaki tüm hesapların güncel bakiye toplamı ayrı satırlarda gösterilir. Gelir ve gider kartlarında seçili ay görünür. Ay değişince aylık tutarlar ve dağılımlar değişir; güncel banka bakiyeleri aynı kalır. Aşağıda Gelir Dağılımı ve Gider Dağılımı, kategori adı, tutarı ve kendi toplamı içindeki yüzdesiyle listelenir. Her kategori satırına dokunmak, detay sayfasını aynı ay, tür ve kategoriyle açar; sonradan oluşturulan kategoriler de bu akışa katılır.
2. **Gelir ve Gider Detayları:** Gelir ve Gider sekmelerinde kategori → alt kategori → işlem kartı hiyerarşisi gösterilir. Kartlar açıklama, tutar, tarih ve banka hesabını içerir. Kategori başlığı seçili ay toplamını gösterir. Alt kategorisi olmayan işlemler “Alt kategorisiz” grubunda listelenir. Gelir sekmesinde ayrıca ayrı bir “Kredi girişleri” bölümü ve filtresi vardır. Kredi tutarı gelir toplamı başlığına katılmaz. İşlem olmayan filtreler anlaşılır bir boş durum gösterir.
3. **Aylık Karşılaştırma:** Seçili ay önceki takvim ayıyla karşılaştırılır. Gelir ve gider için ayrı tablolar; kategori, önceki ay, seçili ay, TL farkı ve yüzde/durum alanlarını gösterir. İki aydan en az birinde hareketi olan kategoriler dahil edilir. Sağ üstte **+ İşlem Ekle** yer alır.

İlk işlemden önce, hesap yoksa kullanıcı banka adı, hesap adı ve açılış bakiyesi formuna yönlendirilir. Hesap ekleme ve işlem ekleme, menüye yeni sayfa eklemeyen yardımcı formlar olarak açılır. Ana Sayfa'dan ek hesap da eklenebilir.

İşlem formunda tür (gelir/gider/kredi girişi), kategori, isteğe bağlı alt kategori, kısa açıklama veya kaynak, tutar, yerel işlem tarihi ve banka hesabı bulunur. Alt kategori veya kısa açıklamadan en az biri gerekir. Yeni kategori form içinden oluşturulabilir; aynı türde aynı ad varsa mevcut kayıt seçilir. Başarılı kayıt sonrası form kapanır ve görünür başarı bildirimi gösterilir. İlgili ekranlar SQLite'tan yeniden okunur. Geçmiş tarihli kayıt, kaydedildiği güne değil işlem tarihinin ayına girer.

## Teknoloji ve gerekçesi

| Seçim | Bildiklerinle bağlantısı ve kullanım amacı |
| --- | --- |
| React Native | React bileşen, props ve hook bilgisini kullanırsın. HTML yerine View, Text ve Pressable gibi yerel arayüz bileşenlerini öğrenirsin. |
| Expo | Mobil proje araçlarını ve cihazda geliştirme sürecini ortak bir başlangıç altında toplar. Android ve iOS hedeflenir. |
| TypeScript | JavaScript'e hesap, işlem ve navigasyon parametreleri için tipler ekler; yanlış türde veriyi geliştirme sırasında yakalamaya yardım eder. |
| expo-sqlite / SQLite | Temel SQL bilginle ilişkiler, sorgular ve transaction kullanırsın. İnternet olmadan kalıcı veri sağlar. |
| React Navigation | Üç sayfalı çekmece menüyü ve yardımcı form akışını yönetmek için planlanan navigasyon çözümüdür. |
| React Context ve hook'lar | Seçili ayı ve veri yenileme durumunu paylaşmak için başlangıçta yeterli bir yaklaşım olarak planlanır. |

Node.js geliştirme araçlarını çalıştırır; sunucu planlanmaz. G01 için seçilen sürümler aşağıda ve package.json içinde kayıtlıdır. Kurulum tamamlandı; uygulama iOS simülatöründe çalıştırıldı. Android cihaz doğrulaması sonraki kontrolde yapılacak.

## Planlanan klasör yapısı

App.tsx, index.ts, src/navigation/, src/screens/, src/components/, src/domain/, src/services/, src/db/ ve tests/ oluşturuldu. state/ de Faz 3’te ortak veri yenileme ve işlem formu akışı için oluşturuldu:

```text
App.tsx
src/
  navigation/        # Çekmece, yardımcı formlar ve parametre tipleri
  screens/           # Üç ana sayfa ve hesap/işlem formları
  components/        # Kart, kategori satırı, boş durum gibi ortak arayüz
  state/             # Seçili ay ve commit sonrası veri yenileme bildirimi
  domain/            # Tipler, para/tarih doğrulama ve ortak hesaplama kuralları
  services/          # İşlem kaydı ve transfer gibi kullanım akışları
  db/
    migrations/      # Sıralı, veriyi koruyan şema değişiklikleri ve başlangıç verisi
    repositories/    # Parametreli SQL okumaları ve yazmaları
  tests/             # Para, tarih, sorgu ve kritik veri akışı kontrolleri
```

## Nereden başlamalı?

- [ROADMAP.md](ROADMAP.md): Küçük geliştirme görevleri, bağımlılıklar ve kabul senaryoları. G01, G02a, G02b ve G03 tamamlandı; sıradaki iş kullanıcı onayıyla **Faz 4 / G04**.
- [SKILLS.md](SKILLS.md): Her göreve eşlik eden öğrenme ve küçük uygulama.
- [ARCHITECTURE.md](ARCHITECTURE.md): Veri modeli, para/tarih kuralları, hesaplamalar ve ekranlar arası veri akışı.
- [HANDOFF.md](HANDOFF.md): Gerçekleşen durum, sıradaki görev, girdiler ve doğrulama.
- [AGENTS.md](AGENTS.md): Bu depoda çalışan kod asistanının çalışma kuralları.

## Faz 1: dosyalar ve çalıştırma

- `index.ts`: Expo uygulamasını kaydeder; başlangıç noktasıdır.
- `App.tsx`: Güvenli ekran alanını, dokunma altyapısını ve NavigationContainer bileşenini kurar.
- `src/navigation/AppNavigator.tsx`: Üç sayfayı çekmece menüye bağlar. `backBehavior="history"`, Android geri davranışında ziyaret geçmişini kullanmak üzere ayarlandı.
- `src/navigation/types.ts`: TypeScript ile izin verilen ekran adlarını sınırlar.
- `src/components/MenuButton.tsx`: Erişilebilir adı “Menüyü aç” olan üç çizgili buton.
- `src/screens/`: Ana Sayfa’da banka hesapları ve hesap ekleme girişi; Aylık Karşılaştırma’da işlem ekleme ve son kayıtlar bulunur; detay ekranı şimdilik yer tutucudur. Ortak ScreenPlaceholder bileşeni başlığı ve açıklamayı props ile alır.

### Seçilen bağımlılıklar

Expo `~58.1.2`, React `19.3.0`, React Native `0.88.2`, TypeScript `~6.0.3`, React tipleri `~19.3.0`; React Navigation native `^7.5.2` ve drawer `^7.14.4`. Yerel bağımlılıklar: gesture-handler `~3.3.0`, reanimated `4.7.1`, worklets `0.13.0`, screens `~4.31.0`, safe-area-context `~5.11.1`, expo-status-bar `~58.0.6`.

Seçim kaynakları: [Expo SDK 58 uyumlu paket listesi](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json), [resmî TypeScript şablonu](https://github.com/expo/expo/blob/sdk-58/templates/expo-template-blank-typescript/package.json), [Expo paket kaydı](https://registry.npmjs.org/expo/latest), [React Navigation native 7.x](https://github.com/react-navigation/react-navigation/blob/7.x/packages/native/package.json) ve [drawer 7.x](https://github.com/react-navigation/react-navigation/blob/7.x/packages/drawer/package.json). Kurulum tamamlandı; kesin çözülmüş sürümler package-lock.json içinde korunur. React Navigation native 7.5.3, drawer 7.14.6, React tipleri 19.3.3; diğer doğrudan paketler yukarıdaki taban sürümlerle kuruldu.

Çekmece için gereken yerel bağımlılıklar [React Navigation kurulumuna](https://reactnavigation.org/docs/drawer-navigator/) göre listelendi. Expo'nun [Reanimated açıklamasına](https://docs.expo.dev/versions/v58.0.0/sdk/reanimated/) göre Babel eklentisi varsayılan Expo preset'iyle otomatik yapılandırılır; özel Babel dosyası eklenmedi.

### Kurulum ve kontrol komutları

Terminali bu proje klasöründe aç. Proje dosyaları hazır olduğundan tekrar create-expo-app çalıştırma. Paket deposuna erişilebilen ortamda sırayla:

```sh
npm install
npx expo install --check
npm run typecheck
npm start
```

Uyumluluk kontrolü farklı sürüm önerirse `npx expo install --fix` ile düzeltip kontrolü ve tip kontrolünü tekrarla. Çıkan değişiklikleri package.json ve package-lock.json ile kaydet. `npm start` sonrasında SDK 58 ile uyumlu Expo Go üzerinden QR kodunu aç. Bilgisayar ve telefon aynı yerel ağda olmalı. Kurulu/erişilebilir simülatör varsa `npm run ios`, Android emülatör varsa `npm run android` kullanılabilir. expo-sqlite Faz 2’de kuruldu.

Cihazda Ana Sayfa → menü → Gelir ve Gider Detayları → menü → Aylık Karşılaştırma → menü → Ana Sayfa akışını dene. Menü dışına dokunarak kapatmayı ve Android'de önce açık menüyü kapatma, sonra önceki ekrana dönme davranışını kontrol et. iOS'ta menüden sayfalara dönüşü dene. Kullandığın cihaz/platformu HANDOFF.md'ye kaydet.

Son doğrulamalar: `npm install` başarılı; `npm ls --depth=0` bağımlılıkları doğruladı. `EXPO_NO_TELEMETRY=1 npx --no-install expo install --check` sonucu “Dependencies are up to date”; `npm run typecheck` geçti. iPhone 16 / iOS 18.3.1 üzerinde Expo Go ile uygulama açıldı. Ana Sayfa → Gelir ve Gider Detayları → Aylık Karşılaştırma → Ana Sayfa geçişleri, üç çizgili menünün açılması, menü dışında dokunarak kapatma ve sayfa seçilince kapanma doğrulandı. Android cihaz testi henüz yapılmadı.

## Simülatör kurulumu ve test ortamı

Xcode 16.2 içindeki otomatik iOS indirmesi “not having an extractor” hatası vermişti. Resmî Apple arşivi ayrıca indirildi, SHA-256 özeti Apple CDN başlığıyla eşleşti. Bu dosya sıradan bir arşiv değil, Apple asset biçimindeydi; `aa extract` dosya üretmedi, `aa patch -dst` ile runtime disk görüntüsü çıkarıldı. `xcrun simctl runtime add` görüntüyü doğrulayarak iOS 18.3.1 (22D8075) ortamını Ready durumuna getirdi. İmza denetimleri veya sistem güvenlik korumaları kapatılmadı.

Test cihazı: **Butce Takip Test iPhone**, iPhone 16; UUID `6A8BB731-49F5-4DDB-A7C7-2BF74D373F33`. Bu cihaz oluşturuldu ve açıldı; mevcut cihazlar silinmedi. Kurulum arşivi ve günlükler `/private/tmp/butce-simulator-archive/` içinde tutuluyor; uygulama bunlara çalışma sırasında bağımlı değil. Geçici klasör daha sonra sistem tarafından temizlenebilir.

VS Code (1.150.0) kurulu; kod düzenlemek için kullanılabilir. Xcode Simulator ayrı iOS test ortamıdır. Kullanıcının isteğiyle her faz sonunda durulur ve sonraki faz için onay alınır. **Faz 3 tamamlandı; Faz 4 başlatılmadı.**


## Faz 2: SQLite ve banka hesapları

`expo-sqlite ~58.0.18` kuruldu. `butce.db` cihazda saklanır. İlk açılışta sürüm 1 migration’ı banka, hesap, kategori, alt kategori ve işlem tablolarını ve 11 kategori / 13 alt kategoriyi tek transaction içinde kurar. Sonraki açılışlarda mevcut tablolar silinmez veya başlangıç kayıtları tekrarlanmaz. İşlem ekleme arayüzü Faz 3’te eklendi.

Ana Sayfa’daki “İlk hesabını ekle” veya “+ Banka hesabı ekle” formunda banka adı, hesap adı ve açılış bakiyesi girilir. Aynı bankada farklı hesap adları kullanılabilir. Aynı banka/hesap adı Türkçe büyük-küçük harf ve boşluk farklarıyla tekrar oluşturulmaz. Boş bakiye reddedilir; `0` ve `-123,45` açılışı kabul edilir. Başarı commit sonrası gösterilir. Hesaplar yeniden açılışta korunur. Ana Sayfa’nın daire özetleri ve banka bazında toplamları Faz 4’te eklenecek.

React’ten bildiğin kontrollü form yaklaşımı AccountForm’da kullanılır. `src/domain/` para/tarih/ad kurallarını, `src/services/accounts.ts` kayıt akışını ve transaction’ı, `src/db/repositories/accounts.ts` SQL sorgularını yönetir. Ekran mali hesaplama yapmaz. Para ayrıştırma ondalıklı kayan nokta çarpımı yerine rakam dizileri ve tam sayı kuruşla yapılır.

Doğrulama komutları:

```sh
npm test
npm run typecheck
npx expo install --check
```

`npm test`, Node.js 24'ün SQLite modülüyle geçici veritabanında üretim migration/servis/sorgularını ve ortak domain fonksiyonlarını sınar. Bu testler cihaz testinden ayrıdır. 5 test grubu geçti: Türkçe para, ad normalleştirme, yerel takvim, migration/ilişkiler/kalıcılık/hesap rollback ve migration rollback. Node’un MODULE_TYPELESS_PACKAGE_JSON bildirimi testi durdurmayan modül türü uyarısıdır.

Cihaz kontrolü: aynı bankada Vadesiz (1.234,56 TL), Ek hesap (-123,45 TL), Sıfır hesap (0 TL) eklendi; boş alan ve yinelenen hesap reddedildi. Expo Go tamamen kapatılıp açıldı; üç kayıt korundu. Yerel veritabanında sürüm 1, 1 banka, 3 hesap, 11 kategori, 13 alt kategori, 0 işlem ve temiz integrity/foreign-key kontrolleri doğrulandı. Simülatörde “Faz 2 Test Bankası” adındaki bu örnek kayıtlar incelemek için bırakıldı.


## Faz 3: elle işlem ekleme

Menüden Aylık Karşılaştırma’ya git ve sağ üstteki + İşlem Ekle’ye dokun. Gelir/gider/kredi girişi, kategori, alt kategori veya açıklama, tutar, yerel tarih ve hesap seç. Yeni kategori aynı türde zaten varsa mevcut kayıt kullanılır. Hesap yoksa önce hesap formu açılır; hesap kaydedilince işlem formuna geçilir. Hatalı kayıtta girdiler korunur; başarılı commit sonrası form kapanır ve kayıt bildirimi görünür. Hesap bakiyesi ve son işlem listesi SQLite’tan yeniden okunur.

Form → fromManualInput → createTransaction → repositories → SQLite akışı kullanılır. createTransaction React’e bağımlı değildir; ileride banka adapter’ının dönüştürdüğü ortak modeli de alabilir. Banka bağlantısı, senkronizasyon ve dış işlem kimliği bu fazda eklenmedi.

14 Aralık kontrolü: simülatörde 350 TL, INTEGER 35000 kuruş ve 2026-11-15 olarak kaydedildi; Kasım ayına girdi. Hesap 1.234,56 TL’den 884,56 TL’ye indi ve uygulama tamamen kapatılıp açılınca kayıt korundu. Sıfır tutar hatasında girdilerin korunması ve boş kurulumda önce hesap formuna yönlenme doğrulandı. Otomatik testlerin güncel sonucu 12/12; TypeScript kontrolü geçti. Android cihaz testi yapılmadı. Karşılaştırma tabloları ve kategoriye göre detaylar henüz uygulanmadı.
