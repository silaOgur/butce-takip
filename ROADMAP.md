# Geliştirme yol haritası

Durum: **Faz 1 / G01 tamamlandı.** iPhone 16 simülatöründe üç ekran, menü ve Ana Sayfa’ya dönüş doğrulandı. Android cihaz testi yapılmadı. **Faz 2 / G02a ve G02b tamamlandı. Faz 3 / G03 tamamlandı; Faz 4 başlatılmadı.**

## Nasıl takip edeceğim?

- `[ ]`: Bekliyor veya henüz doğrulanmadı.
- `[X]`: Tamamlandı ve doğrulandı.
- Bir adımı bitirince kutusuna `X` koy. Görevin tüm adımları ve tamamlanma ölçütü sağlandığında görev kutusunu da işaretle.
- Fazdaki tüm görevler tamamlanınca fazın kutusunu işaretle. Bir fazı yalnızca kodu yazıldığı için tamamlandı sayma.
- Her faz sonunda dur ve sonraki faza geçmeden kullanıcı onayını al. Faz içindeki görevleri bağımlılık sırasıyla tamamla.
- Her turda yalnız istenen görevi uygula. Öğrenme alıştırmaları için [SKILLS.md](SKILLS.md), ortak kurallar için [ARCHITECTURE.md](ARCHITECTURE.md) dosyasını kullan.
- Doğrulama sonucunu ve sıradaki görevi [HANDOFF.md](HANDOFF.md) dosyasına kaydet. Başarısız veya çalıştırılmamış kontrollerin kutusu boş kalsın.

## [X] Faz 0 — Planlama ve belgeler

- [X] Çalışma klasörünü incele ve mevcut dosyaları koru.
- [X] Uygulamanın amacını, ilk sürüm kapsamını ve üç sayfanın akışını README.md içinde tanımla.
- [X] Veri modelini, navigasyonu, ortak hesaplamaları ve para/tarih kurallarını ARCHITECTURE.md içinde planla.
- [X] Geliştirme görevlerini ve kabul senaryolarını ROADMAP.md içinde oluştur.
- [X] Öğrenme konularını ve küçük uygulamaları SKILLS.md içinde listele.
- [X] Kod asistanı talimatlarını AGENTS.md ve proje durumunu HANDOFF.md içinde kaydet.
- [X] Belge bağlantılarını ve hesaplama örneklerini kontrol et.
- [X] Yol haritasını fazlara ve işaretlenebilir adımlara ayır.

**Tamamlanma ölçütü:** Altı Türkçe belge mevcut ve birbiriyle tutarlı. Bu fazın tamamlanması uygulamanın kurulduğu veya test edildiği anlamına gelmez.

## [X] Faz 1 — Proje iskeleti ve menü

### [X] G01 — Proje iskeleti ve menü

**Hedef:** Mevcut belgeleri koruyarak Expo + TypeScript projesi; sol üst menü ve üç başlıklı boş sayfa. Uyumlu sürümleri resmî kaynaklardan belirle ve kaydet.

**Bağımlılık:** Planlama belgeleri

**Öğreneceğin konu:** React Native bileşenleri, Expo çalıştırma, TypeScript props, çekmece navigasyonu.

- [X] Expo ve TypeScript iskeletinin kaynak ve yapılandırma dosyalarını mevcut belgeleri koruyarak oluştur.
- [X] Bağımlılık kurulumunu tamamla ve package-lock.json dosyasını oluştur.
- [X] Paket sürümlerini resmî SDK listesi ve proje kaynaklarından seç; sürümleri ve çalıştırma komutlarını kaydet.
- [X] Kurulumdan sonra Expo paket uyumluluğu kontrolünü çalıştır (son kontrol: Dependencies are up to date).
- [X] Üç boş ekranın ve sol üstteki üç çizgili çekmece menünün kaynak kodunu oluştur.
- [X] TypeScript kontrolünü çalıştır.
- [X] Android ve iOS JavaScript/Hermes paketlerini Metro ile üret (cihaz testi değildir).
- [X] iOS Simulator ortamını kur (11 Aralık: doğrulanmış Apple arşivi aa patch ile açıldı; iOS 18.3.1 ortamı simctl ile kuruldu).
- [X] Menü geçişlerini ve geri dönüşü en az bir cihaz veya simülatörde dene (iPhone 16, iOS 18.3.1; üç ekran, menüyü kapatma ve Ana Sayfa’ya dönüş geçti).
- [X] Gerçek doğrulama sonuçlarını, kurulum/cihaz engellerini ve sonraki adımı HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Uygulama en az bir Android/iOS cihaz veya simülatörde açılır; menüyle üç sayfaya gidilir, geri dönüş çalışır. TypeScript kontrolü geçer. Diğer platform denenmediyse açıkça kaydedilir.

## [X] Faz 2 — Veritabanı ve banka hesapları

### [X] G02a — Veritabanı ve başlangıç verisi

**Hedef:** expo-sqlite bağlantısı, sürümlü migration, tablo/ilişki/kısıtlar ve başlangıç kategorileri; para, ad ve yerel tarih yardımcıları

**Bağımlılık:** G01

**Öğreneceğin konu:** SQLite foreign key, migration, kuruş ve takvim günü.

- [X] expo-sqlite bağlantısını ve sürümlü migration akışını oluştur.
- [X] Banka, hesap, kategori, alt kategori ve işlem tablolarını ilişki ve kısıtlarıyla oluştur.
- [X] Başlangıç kategorilerini ve alt kategorileri tekrar oluşmayacak şekilde ekle.
- [X] Ortak kuruş, Türkçe tutar, ad normalleştirme ve yerel tarih yardımcılarını oluştur.
- [X] Kalıcılığı, geçersiz ilişkileri, sıfır tutarı ve Ocak/Aralık ay sınırını kontrol et.
- [X] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Veritabanını kapatıp açınca tablolar/başlangıç kayıtları korunur, çoğalmaz; yanlış tür-alt kategori ilişkisi ve sıfır tutar reddedilir. Türkçe tutar ve Ocak ay sınırı kontrolleri geçer.

### [X] G02b — Banka hesabı ekleme

**Hedef:** Banka adı, hesap adı, açılış bakiyesi formu; Ana Sayfa'da hesap ekleme girişi ve hesap yok yönlendirmesi

**Bağımlılık:** G02a

**Öğreneceğin konu:** Form durumu, doğrulama, repository.

- [X] Banka adı, hesap adı ve açılış bakiyesi formunu oluştur.
- [X] Ana Sayfa’dan hesap eklemeyi ve hesap yoksa ilk işlem öncesi yönlendirmeyi bağla.
- [X] Aynı bankaya iki hesap ekle; sıfır/negatif açılışı kabul et, boş ad ve tutarı reddet.
- [X] Yeniden açılışta hesapların korunduğunu ve açılışın aylık gelir/gider sayılmadığını kontrol et.
- [X] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Aynı bankaya iki hesap eklenir; sıfır ve negatif açılış kabul edilir, boş ad/tutar reddedilir. Yeniden açılınca korunur. Açılış aylık gelir/gider sorgusuna girmez.

## [X] Faz 3 — İşlem kaydı

### [X] G03 — İşlem ekleme

**Hedef:** Karşılaştırma sayfasında + İşlem Ekle; üç tür, kategori, alt kategori/açıklama, tutar, tarih, hesap; formdan yeni kategori; atomik kayıt ve başarı bildirimi

**Bağımlılık:** G02b

**Öğreneceğin konu:** Servis, transaction, asenkron form.

- [X] Aylık Karşılaştırma sayfasına + İşlem Ekle butonunu ekle.
- [X] Tür, kategori, alt kategori/açıklama, tutar, tarih ve banka hesabı alanlarını oluştur.
- [X] Formdan yeni kategori oluşturmayı ve aynı türde aynı ad varsa mevcut kategoriyi kullanmayı ekle.
- [X] Kategori ve işlem kaydını tek transaction içinde yaz; kaydetme sırasında tekrar gönderimi engelle.
- [X] Commit sonrası formu kapat, başarı bildirimi göster ve ortak veri yenilemeyi tetikle.
- [X] Türlerin bakiye etkisini, Türkçe tutarı, geçmiş tarihi, hatalı girişleri ve rollback davranışını kontrol et.
- [X] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** 1.234,56 girişi 123456 kuruş olur; boş/sıfır/geçersiz tarih reddedilir. Aynı türde yinelenen kategori yeniden kullanılır. Hesap yoksa önce hesap formu açılır. Başarılı kayıt sonrası form kapanır, bildirim görünür; hata yarım kayıt bırakmaz. Gelir/gider/kredinin bakiye etkisi sorguyla doğrulanır.

**14 Aralık doğrulaması:** 350 TL SQLite’a INTEGER 35000 kuruş olarak yazıldı; 2026-11-15 tarihli kayıt Kasım ayına ait. Uygulama tamamen kapatılıp açılınca korundu. 12 test ve TypeScript kontrolü geçti. Form, UI’dan bağımsız createTransaction servisi ve repository ayrıldı. Banka API’si, senkronizasyon ve dış işlem kimliği test bankası fazına bırakıldı.

## [ ] Faz 4 — Ana Sayfa ve işlem detayları

### [ ] G04 — Ana Sayfa

**Hedef:** Dikey kaydırma, üç daire kart, banka bazında hesap toplamları, ay seçimi, gelir/gider dağılımları

**Bağımlılık:** G03

**Öğreneceğin konu:** Ortak sorgular, türetilmiş veri, liste ve responsive yerleşim.

- [ ] Dikey kaydırılabilir sayfayı ve üç daire biçimindeki özet kartını oluştur.
- [ ] Güncel hesap bakiyelerini türet; aynı bankanın hesaplarını tek banka satırında topla.
- [ ] Ortak ay seçimini gelir/gider kartlarına ve dağılımlara bağla.
- [ ] Kategori adı, tutarı ve yüzdesini veriden üret; yeni kategorileri otomatik göster.
- [ ] Krediyi gelir hesabından çıkar; sıfır toplam ve boş durumları kontrol et.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Yeni kategoriyle işlem eklenince kategori dağılımda görünür. 10.000 TL gider / 2.000 TL Eğitim = %20. Ay değişince aylık alanlar değişir, güncel bakiye sabit kalır. Kredi gelir kartı ve dağılım dışında kalır. Boş toplamda hata oluşmaz.

### [ ] G05 — Kategoriye bağlı detay

**Hedef:** Sekmeler, kategori/alt kategori/işlem hiyerarşisi, kredi bölümü, ay/tür/kategori filtresi ve boş durum

**Bağımlılık:** G04

**Öğreneceğin konu:** Tipli navigasyon parametreleri ve filtreli SQL.

- [ ] Gelir/Gider sekmelerini ve kategori → alt kategori → işlem hiyerarşisini oluştur.
- [ ] İşlem kartında açıklama, tutar, tarih ve hesabı; kategori başlığında aylık toplamı göster.
- [ ] Gelir sekmesine ayrı kredi girişleri bölümü ve filtresi ekle.
- [ ] Kategori satırından ay, tür ve kategori kimliğini detay ekranına taşı.
- [ ] Yeni ve başlangıç kategorilerinde doğru filtreyi, eski filtrenin temizlenmesini ve boş durumları kontrol et.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Başlangıç ve yeni gelir/gider kategorilerinin her birine dokununca doğru ay, tür ve kategori açılır. Menüden açınca eski kategori filtresi temizlenir. Kartta açıklama, tarih, hesap, tutar; başlıkta doğru aylık toplam görünür. Kredi ayrı incelenir.

## [ ] Faz 5 — Aylık karşılaştırma

### [ ] G06 — Aylık karşılaştırma

**Hedef:** Gelir ve gider tabloları; iki ayın kategori birleşimi, fark ve durum metinleri

**Bağımlılık:** G05

**Öğreneceğin konu:** Takvim ayı aritmetiği, gruplama, yüzde durumları.

- [ ] Seçili ayın önceki takvim ayını ortak tarih fonksiyonuyla hesapla.
- [ ] Gelir ve gider için ayrı tablolar oluştur; iki aydaki kategori kimliklerinin birleşimini kullan.
- [ ] Önceki/seçili tutarları, TL farkını, yüzdeyi ve artış/azalış durumunu göster.
- [ ] Bu ay başladı, %100 azaldı ve değişmedi durumlarını doğrula.
- [ ] Ocak/Aralık geçişini, tek ayda hareketi olan kategorileri ve kredinin hariç tutulmasını kontrol et.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** 1.200 → 1.500 için 300 TL arttı · %25; 0 → 500 için Bu ay başladı; 500 → 0 için %100 azaldı. Tek ayda hareketi olan kategori görünür. Ocak önceki Aralık ile karşılaşır. Kredi gelir tablosuna girmez.

## [ ] Faz 6 — Düzenleme, silme ve transfer

### [ ] G07 — İşlem düzenleme ve silme

**Hedef:** Detay kartından düzenleme ve onaylı silme; ortak form/servis kullanımı

**Bağımlılık:** G06

**Öğreneceğin konu:** UPDATE/DELETE, bağlı sorguları yenileme.

- [ ] Detay kartından mevcut verilerle düzenleme formunu aç.
- [ ] Tutar, tür, hesap, kategori ve tarih değişikliklerini ortak servis üzerinden kaydet.
- [ ] Kullanıcı onayından sonra işlem silmeyi ekle; iptalde kaydı koru.
- [ ] Eski ve yeni hesap/ay sonuçlarını, tüm ekranların yenilenmesini ve yeniden açılışı kontrol et.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Tutar, tür, hesap, kategori ve ay değişince eski/yeni hesaplar ve aylar doğru güncellenir. Silme ardından tüm ekranlar ve yeniden açılış doğru sonucu verir.

### [ ] G08 — Kendi hesapları arasında transfer

**Hedef:** Veriyi koruyan yeni migration, transfer formu ve hesap hareketinde görünüm

**Bağımlılık:** G07

**Öğreneceğin konu:** Atomik transfer, migration ile şema genişletme.

- [ ] Mevcut veriyi koruyan migration ile transfer tablosunu ekle.
- [ ] Kaynak hesap, hedef hesap, tutar ve tarih içeren yardımcı transfer formunu oluştur.
- [ ] Transferi tek transaction ile kaydet; hesap hareketi görünümüne ekle.
- [ ] Aynı hesap seçimini ve geçersiz tutarı reddet.
- [ ] Kaynak/hedef bakiyelerini, toplam ve gelir/giderin değişmediğini, hata durumunda atomikliği ve eski verinin korunmasını kontrol et.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** 1.000 TL aktarımda kaynak −1.000, hedef +1.000; bankalardaki toplam ve gelir/gider değişmez. Aynı hesap veya geçersiz tutar reddedilir. Hata durumunda iki hesapta da kısmi etki oluşmaz; eski veriler korunur.

## [ ] Faz 7 — Cihazda son kontrol

### [ ] G09 — Android ve iOS cihaz kontrolü

**Hedef:** İki platformda bütünleşik akış; çevrimdışı kullanım, yeniden açılış, klavye, kaydırma ve okunabilirlik

**Bağımlılık:** G08

**Öğreneceğin konu:** Mobil yaşam döngüsü, platform farkları ve erişilebilirlik.

- [ ] Android üzerinde uçtan uca kabul senaryolarını çalıştır.
- [ ] iOS üzerinde uçtan uca kabul senaryolarını çalıştır.
- [ ] Çevrimdışı kayıt, tamamen kapatıp açma ve veri kalıcılığını kontrol et.
- [ ] Klavye, kaydırma, dar ekran, büyük yazı ve erişilebilirlik kontrollerini yap.
- [ ] Kullanılan cihaz/simülatörleri, sonuçları ve denenemeyen durumları kaydet.
- [ ] Gerçek doğrulama sonuçlarını ve sonraki görevi HANDOFF.md dosyasına kaydet.

**Tamamlanma ölçütü:** Aşağıdaki kabul senaryoları her platformda yürütülür. Gerçek cihaz/simülatör ayrımı ve denenemeyen durumlar kaydedilir. Hedeflenen Android ve iOS cihaz kontrolleri yapılmadan ilk sürüm cihaz doğrulaması tamamlandı denmez.

## Uçtan uca kabul senaryoları

Bu senaryolar bütün ürün için planlanmıştır; henüz bütünüyle çalıştırılmadı. Faz 2’de hesap ekleme ve kalıcılık kısmı doğrulandı; banka bazında toplam kartları Faz 4’e ait olduğu için birleşik senaryonun kutusu açık kaldı. İlgili ekran hazır olana kadar önce SQL/domain düzeyinde kontrol edilir, sonra kullanıcı akışıyla tekrarlanır.

- [ ] **İlk hesap ve kalıcılık:** İlk işlem öncesi hesap ekle; 10.000 TL açılış, aylık gelir/gider 0. Uygulamayı tamamen kapat/aç; hesap ve bakiye korunsun. Aynı bankaya 3.000 TL ikinci hesap ekle; banka satırı 13.000 TL olsun.
- [ ] **Tür ve kredi:** İlk hesaba aynı ay 30.000 TL maaş, 8.000 TL gider, 5.000 TL kredi ekle. İlk hesap 37.000 TL, iki hesap toplamı 40.000 TL; aylık gelir 30.000 TL, gider 8.000 TL olsun. Kredi detayda ayrı görünsün, gelir dağılımı/karşılaştırması dışında kalsın.
- [ ] **Yeni kategori ve yönlendirme:** Yeni gider kategorisi “Sağlık” ile işlem kaydet. Dağılımda görünsün. Satıra dokununca doğru ay + gider + Sağlık filtresi açılsın. Aynısını yeni gelir kategorisinde dene. Aynı türde “ sağlık ” girince ikinci kategori oluşmasın.
- [ ] **Geçmiş tarih:** Ocak 2027 seçiliyken 15 Aralık 2026 tarihli 500 TL gider ekle. Güncel hesap 500 TL azalsın; Ocak toplamı değişmesin; Aralık gideri ve Ocak karşılaştırmasının önceki ayı 500 TL artsın.
- [ ] **Sınırlar ve boş durum:** Ocak/Aralık geçişi, ayın ilk/son günü ve artık yıldaki 29 Şubat denensin. Hareket olmayan ay boş durum göstersin; sıfıra bölme olmasın. Geçersiz tarih ve ileri tarih reddedilsin.
- [ ] **Karşılaştırma:** Mimari belgedeki artış, azalış, başlangıç ve eşitlik örneklerini kontrol et; yalnız önceki ayda veya yalnız seçili ayda hareketi olan kategoriler görünsün.
- [ ] **Atomik kayıt ve kalıcılık:** Kaydetme sırasında hata simülasyonunda işlem/yeni kategori yarım kalmasın. Başarılı kayıttan sonra tüm ekranlar yenilensin. Ağ kapalıyken kayıt ekle, uygulamayı kapat/aç; veri korunsun ve başlangıç kategorileri çoğalmasın.
- [ ] **Düzenleme/silme:** Bir işlemi başka hesap ve aya taşı; iki hesabın ve iki ayın sonuçlarını kontrol et. Silince etkisi kalksın; iptal edilen silme veriyi değiştirmesin.
- [ ] **Transfer/migration:** Eski verili veritabanını yeni şemaya geçir; kayıtlar korunsun. Farklı bankalar arasında transferde banka satırları değişsin, genel toplam/gelir/gider değişmesin.

Her görev sonunda gerçekleşen kontroller, sonuçları ve bir sonraki görev [HANDOFF.md](HANDOFF.md) içinde güncellenir. Başarısız veya çalıştırılmamış kontrol açıkça belirtilir.
