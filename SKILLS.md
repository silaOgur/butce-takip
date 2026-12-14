# Görevlere göre öğrenme planı

JavaScript, React, Node.js ve temel SQL bilgisi başlangıç kabul edilir. Her konuyu ilgili roadmap görevi sırasında küçük bir uygulamayla öğren; bu dosya bir paket kurulum listesi değildir. G01, G02 ve G03 alıştırmalarının uygulama kodu ve asistan doğrulaması mevcut. Kullanıcının öğrenme ölçütlerini kendi başına denemesi ayrıca gerekir; sonraki görevlerin alıştırmaları bekliyor.

| Roadmap | Konu ve mevcut bilginle bağlantısı | Uygulama içindeki küçük alıştırma | “Bunu yapabiliyorsam öğrendim” ölçütü |
| --- | --- | --- | --- |
| G01 | Expo ve mobil geliştirme döngüsü; Node.js burada araçları çalıştırır | Projeyi hedef cihaz/simülatörde aç, bir başlık değiştir | Değişikliği cihazda görür, geliştirme sunucusu ile mobil uygulama arasındaki ilişkiyi açıklayabilirim. |
| G01 | React Native: View, Text, Pressable, StyleSheet, güvenli ekran alanı; JSX bilgisi aktarılır | Bir başlık ve menü butonu oluştur | HTML etiketi kullanmadan okunabilir, dokunulabilir ve güvenli alana uyan arayüz kurabilirim. |
| G01 | TypeScript: props, union türleri, null kontrolü | Üç ekranın adlarını ve navigasyon parametrelerini tiple | Yanlış ekran/parametre kullanımını tip kontrolünde yakalayabilirim; gereksiz any kullanmam. |
| G01 | Navigasyon: çekmece ile yardımcı form ayrımı | Menüden üç sayfaya geç | Menüyü açabilir, sayfalar arasında dolaşabilir ve geri davranışını açıklayabilirim. |
| G02a | SQLite: bağlantı, foreign key, parametreli SQL; bildiğin SQL'i cihazda kullanma | İlk migration ve başlangıç kategorilerini ekle | Yeniden açılışta kayıtlar çoğalmaz; yanlış yabancı anahtar reddedilir; sorguya kullanıcı metnini birleştirmem. |
| G02a | Migration ve transaction | Şema sürümünü oku; hata durumunda rollback kontrol et | Migration'ın neden tabloyu her açılışta silmekten farklı olduğunu ve veriyi nasıl koruduğunu açıklayabilirim. |
| G02a | TypeScript domain tipleri, para ve yerel tarih | `1.234,56` girdisini kuruşa çevir; Ocak için önceki ayı bul | Kuruşu tam sayı tutabilir, geçersiz tutarı/tarihi reddedebilir ve UTC gün kaymasını önleyebilirim. |
| G02b | TextInput, kontrollü form, klavye ve asenkron kayıt; React state bilgisi aktarılır | Banka/hesap formunu doldur ve hatayı alanda göster | Geçerli hesap kalıcı olur, boş ad engellenir, klavye formun altını erişilemez bırakmaz. |
| G03 | Servis/repository ayrımı ve async/await | Yeni kategori ile işlemi tek transaction içinde kaydet | Hata olduğunda yarım veri kalmaz, başarı yalnız commit sonrası görünür, çift dokunma çift kayıt üretmez. |
| G04 | Context, hook ve türetilmiş veri; bildiğin React veri akışı | Ortak ay seçimi ve commit sonrası yenileme bildirimi | Ay değişince üç ekran aynı ayı kullanır; güncel bakiye ay seçiminden bağımsızdır. |
| G04 | ScrollView, liste yerleşimi, ortak biçimlendirme ve yüzde | Daire kartlar, banka satırları ve kategori yüzdeleri oluştur | Küçük ekranda kaydırabilir, 2.000/10.000 için %20 ve sıfır toplamda güvenli durum gösterebilirim. |
| G05 | Tipli route parametreleri ve SQL filtreleri | Yeni bir kategori satırından detay ekranına git | Ay, tür ve kimliği birlikte taşıyabilir; eski filtreyi temizleyebilir ve yeni kategoriye özel kod yazmadan yönlendirebilirim. |
| G05 | Hiyerarşik liste ve boş durum | Kategori/alt kategori/işlem kartlarını aç-kapat | Alt kategorisiz işlemi de kaybetmeden gösterebilir; kredi bölümünü gelirden ayrı tutabilirim. |
| G06 | Gruplama sorguları, kategori birleşimi ve saf hesap fonksiyonları | İki ayın kategori tablosunu oluştur | Tek ayda bulunan kategori kaybolmaz; 0 tabanlı değişimde yanlış yüzde hesaplamam. |
| G07 | Veri değişikliği sonrası yenileme ve formun yeniden kullanımı | İşlemi farklı hesap/aya taşı; onaylayıp sil | Eski ve yeni hesap/ay sonuçlarını SQL verisinden doğru üretebilirim. |
| G08 | Şema evrimi ve transfer modeli | Eski veriyi koruyarak transfer tablosu ekle | Kaynak ve hedefi atomik etkileyebilir, transferi gelir/giderden hariç tutabilirim. |
| G09 | Android/iOS farkları, uygulama yaşam döngüsü, çevrimdışı ve erişilebilirlik | Ağ kapalıyken kayıt ekle; tamamen kapat/aç; büyük yazı ve klavyeyle dolaş | Hangi platform/cihazda neyi doğruladığımı kaydedebilir; veri kalıcılığı ile arayüz durumunu ayırabilirim. |

Öğrenme sırasında mali kuralları ekran içinde denemek yerine domain fonksiyonlarına ve ortak sorgulara yerleştir. Böylece React'te bildiğin bileşen yapısı görünümden sorumlu kalır; aynı tutar üç ekranda farklı hesaplanmaz.
