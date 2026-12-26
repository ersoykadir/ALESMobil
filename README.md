# ALESMobil

Mobil tarayıcıda kullanılabilen, bağımsız bir ALES kendi kendine çalışma prototipi. Başlangıç koleksiyonu **6 Sayısal + 6 Sözel özgün örnek** içerir. ÖSYM ile bağlantılı değildir.

## Çalıştırma

Node.js 20 veya üzeri gerekir. Harici paket kurulumu ve derleme gerekmez.

```sh
npm run dev
```

Tarayıcıda `http://127.0.0.1:4173` adresini açın. Statik barındırma için `dist/` klasörünü kullanın. ES modülleri nedeniyle dosyaları `file://` ile açmayın.

```sh
npm test
npm run check
```

## GitHub Pages ile geliştirme önizlemesi

Branch iş akışı: `feat/*` → `develop` → **GitHub Pages önizlemesi** → kullanıcı onayı → `main`.

`.github/workflows/deploy-pages.yml` yalnızca `develop` dalına gelen `push` olayında çalışır (PR merge dahil). Önce `npm test` ve `npm run check` doğrulamalarını yapar; başarılı olursa `dist/` içeriğini GitHub Pages üzerinde yayınlar. `main` dalına merge etmek GitHub Pages'i yeniden yayınlamaz; `main` onaylanmış sürümü temsil eder.

İlk kurulum (depo sahibi tarafından bir kez):

1. [Repository Settings → Pages](https://github.com/ersoykadir/ALESMobil/settings/pages) sayfasında **Build and deployment → Source → GitHub Actions** seçin.
2. Özelliği içeren PR'ı `develop` dalına merge edin.
3. [Actions](https://github.com/ersoykadir/ALESMobil/actions) sekmesinde **Deploy ALESMobil to GitHub Pages** çalışmasının başarılı olduğunu doğrulayın.
4. Önizleme: **https://ersoykadir.github.io/ALESMobil/**
5. Önizlemeyi telefon ve masaüstünde inceleyin. Onay verdiğinizde `develop` → `main` PR'ını merge edin. Onay vermediğiniz değişiklikleri `main` dalına taşımayın.

**Not:** GitHub Pages, bir depo için tek Pages sitesi yayınlar. Bu URL `develop` dalının güncel önizlemesini gösterir; bu projede `main` için ikinci bir üretim sitesi değildir. Hem sabit üretim URL'si hem ayrı bir geliştirme URL'si gerekiyorsa ikinci bir yayın ortamı kurmak gerekir.

Cevaplar tarayıcıdaki `localStorage` üzerinde saklanmaya devam eder. Soruların herkese açık yayın hakkı kontrol edilmeden resmî sınav içeriğini repoya eklemeyin.

## 2021 ALES/1 · kişisel PDF çalışma modu

[PDF ile çalış](dist/pdf-study.html): 50 Sayısal + 50 Sözel soruyu, kullanıcının **kendi cihazında seçtiği** PDF üzerinden sayfa/sütun odaklı görüntüler. Cevap anahtarı A–E seçeneklerini kontrol eder, yanlışları filtreler, soruları kaydeder, çözüm notlarını saklar. Bazı Sayısal sorular için adım adım hazırlanmış açıklamalar vardır (44. soru dahil); diğer sorularda açıklama bulunmadığı açıkça gösterilir.

PDF **GitHub reposuna, Pages sunucusuna veya diğer bir sunucuya yüklenmez**. Kullanıcı PDF'yi cihazından seçer; tarayıcı IndexedDB'de yerel kopya tutmayı dener. Soruların PDF görüntüsü tarayıcıda [PDF.js](https://mozilla.github.io/pdf.js/) ile oluşturulur. Görüntüleyici kodu pdfjs-dist 4.10.38 sürümünü CDN'den yüklediğinden ilk açılışta internet gerekir. Tarayıcı verilerinin temizlenmesi PDF kopyasını ve ilerlemeyi silebilir. Sınavın resmî metni/görselleri repo dağıtımının parçası değildir.

Bu ekranda kopyalanmış metin yerine orijinal PDF'den kesitler gösterilir. İçerik analizi ve konumlandırma otomatik OCR değildir; karmaşık ortak tablolar/pasajlar için kaynak sütun ayrıca gösterilir ve **Tam sayfa** düğmesi bulunur. Gerçek iPhone/Android cihazlarında kontrollerin sınanması gerekir.

## Sayısal 44 · Gerçek PDF üzerinde interaktif çözüm

1. [44. soru için doğrudan PDF çalışma ekranını](dist/pdf-study.html?section=sayisal&question=44) açıp kullanıcının kendi **2021 ALES/1** PDF dosyasını yükleyin.
2. **Sayısal → 44** sorusunu açın, bir şık seçin ve **Cevabımı kontrol et** düğmesine basın.
3. **✳ PDF şekli üzerinde çözümü göster** düğmesine basın. Dört adımı ileri/geri gezebilir, 1–4 sayılarına dokunarak doğrudan bir adıma atlayabilirsiniz.
4. Soru görselinin üzerinde ve açıklama panelindeki yakın plan orijinal şeklin üzerinde sırasıyla **48° ters açı, DFL üçgeninde 87°, EFB üçgeninde 33°, x = 147°** işaretlemeleri belirir. Her adımın gerekçesi ve formülü ayrı gösterilir. Doğru cevap **C**.
5. **Yakınlaştır** veya **Tam sayfa** kontrollerini kullanarak SVG işaretlemelerinin PDF ile birlikte ölçeklendiğini kontrol edin.

DFL üçgeninin açıları morun, EFB üçgeninin açıları mavinin farklı tonlarıyla gösterilir. Her açı yayı, küçük derece etiketi ve alttaki açı kodu aynı tonu taşır. İnce kesik çizgi yayın ortasından etikete uzanır. Örneğin `∠DFL = 87°` ifadesinde ortadaki F açının köşesidir. Önceki adımların yayları soluk görünür, yalnızca etkin adıma ait etiketler ve bağlantı çizgileri gösterilir.

PDF görüntüsü **kullanıcının cihazında açtığı dosyadan** üretilir. Repo yalnızca bağımsız açıklama ve anotasyon koordinatlarını içerir; sınav PDF'sini veya çizimini barındırmaz. Koordinatlar bu 36 sayfalık PDF'nin 15. sayfası için ayarlanmıştır. PDF'nin farklı dizilmiş sürümleri desteklenmeyebilir.

İlgili kaynak: `dist/pdf44-overlay.js`, yerleştirme: `dist/pdf-study.js`, doğrulama: `tests/pdf44.test.mjs`.

## Çalışma akışı

- Sayısal veya Sözel bölümünü seçin, bir şık işaretleyin ve **Cevabı kontrol et** düğmesine dokunun.
- Gönderimden sonra şıklar kilitlenir; kendi cevabınız ve doğru cevap metinle gösterilir.
- Yazılı çözümü isteğe bağlı açın. Geometri örneğinde ayrıca **Şekil üzerinde keşfet** ile başlangıç + dört çözüm adımını gezin.
- Soru haritası ve önceki/sonraki düğmeleriyle gezinin. Yanlışlar ve kaydedilenler filtrelerini kullanın.
- **Yeniden dene**, o sorunun cevabını temizler; yıldız işaretini korur. Sayaç, son gönderilen cevapları sayar; geçmiş deneme günlüğü değildir.
- Cevaplar, taslak seçimler, yıldızlar, aktif koleksiyon ve son soru aynı tarayıcıda `localStorage` ile saklanır. Çözüm panelinin açık/kapalı durumu ve filtre kalıcı değildir.
- Kayıt engelliyse veya kota doluysa uygulama oturum boyunca çalışır ve kayıt uyarısını gösterir.

## İçerik ve izinler

Bu depoda sınav PDF’si, taranmış sayfalar, orijinal sınav çizimleri veya tam telifli test bulunmaz. Verilen referans dosyaları yalnızca yerel inceleme amacıyla kullanılmıştır. Başlangıç soruları özgündür; PDF’den doğrulanmış sınav sorusu olarak sunulmaz. Referans geometri sorusunun yerine farklı şekil, kurgu ve değerlerle özgün bir ikizkenar üçgen örneği hazırlanmıştır.

10 sorunun yazılı açıklaması vardır; 2 soruda `explanation: null` durumu özellikle gösterilir. Bu soruların cevap anahtarı vardır, ayrıntılı çözümün henüz eklenmediği açıkça belirtilir.

## İzinli soru verisi ekleme

**İçerik ve ayarlar** bölümünden kullanım hakkı onayını vererek JSON dosyası seçin. Şablon: [`dist/licensed-bank.example.json`](dist/licensed-bank.example.json). Ayrıntılı alan sözleşmesi: [`docs/CONTENT.md`](docs/CONTENT.md).

Dosyalar yalnızca cihazda okunur; bir sunucuya yüklenmez. En çok 1 MB ve 200 soru kabul edilir. Bir içe aktarılmış koleksiyon saklanır; yeni paket bunun yerini alır. Özgün örneklere geri dönülebilir. Paket metni HTML olarak çalıştırılmaz; içe aktarılmış etkileşim veya çizim kabul edilmez.

İçe aktarma lisansın hukuki geçerliliğini veya cevapların kaynakla eşleşmesini doğrulamaz. Her içe aktarılmış soru **Kaynak kontrolü yapılmadı** etiketi alır; dosyada `verified` yazılması bu durumu değiştirmez. İçerik değişirse eski cevaplar yeni içerikle yanlış eşleşmemesi için sıfırlanır.

## Sınırlar

Bu bir örnek koleksiyonudur, tam 2021 ALES/1 testi değildir. Hesap, bulut eşitleme, deneme sınavı puanı veya çevrimdışı uygulama önbelleği yoktur. Tarayıcı verileri silinirse ilerleme de silinir. Geometri etkileşimi bu prototipte tek özgün örnekle sınırlıdır. Kaynak doğrulamalı bir soru bankası yayımlamak için izinli veri ve insan incelemesi gerekir.
