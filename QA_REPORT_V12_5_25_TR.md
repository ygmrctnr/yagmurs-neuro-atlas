# NeuroAtlas v12.5.25 — Yan yana MRI karşılaştırması

## Değişiklikler
- MRI rehberi yan yana iki panele döndürüldü: solda gri MNI152 referans ortalaması, sağda seçilen evreye göre daha görünür yaklaşık öğretim bölgeleri. Aynı MNI152 dilimine evreye göre yumuşak yapay gölgeleme ve sonraki evrelerde genişleyen sıvı alanı vurgusu uygulanıyor. Anatomik şekil değiştirilmiyor; bu ölçülmüş atrofi modeli veya hasta taraması değil.
- İki panel yön ve kesit konumunu paylaşır. Her panelin parlaklık ve kontrast ayarları bağımsızdır.
- Erken/hafif, orta/orta düzey ve geç/ağır evre seçimi; sağdaki haritayı, beyin açıklamasını ve günlük yaşamda görülebilecek olası değişiklikleri günceller.
- Bölge düğmeleri ilgili yaklaşık konuma götürür. Şema olduğu ve hasta taraması olmadığı hem kartta hem açıklamalarda belirtilir.
- Katılımcı MRI dosyaları, yerel tarama seçimi ve doğrulanmamış grup karşılaştırması yoktur. 3D atlas ve Clinic progression dosyaları değiştirilmemiştir.

## Yapılan kontroller
- JavaScript sözdizimi ve HTML eleman bağlantıları kontrol edildi.
- MNI152 NIfTI verisi başarıyla ayrıştırıldı: 193 × 229 × 193 voxel, milimetre birimi.
- Üretim koduyla etkileşim testi: iki MRI paneli çizildi; evreler arasında sol referans değişmeden kaldı; erken ve geç evre sağ simülasyonları farklı çıktı; kesit sliderları senkronize çalıştı; iki panelin parlaklığı bağımsız değişti; bölge seçimi, evre metinleri ve sıfırlama çalıştı.
- Yeniden paketlenen ZIP için bütünlük kontrolü başarılı.

Etkileşim testi gerçek uygulama koduyla, taklit edilmiş canvas/DOM kullanılarak yapıldı; yerel Safari’de görsel inceleme değildir. Renklendirmeler yaklaşık öğretim alanlarıdır; doğrulanmış segmentasyon veya atrofi ölçümü değildir.

## 3D Brain Atlas — cortex ve görünürlük düzeltmeleri
- Natural görünümde parlak pembe doku ve girus/sulkus gölgelendirmesi korundu. Lobes modu artık sol paneldeki aynı parlak paleti doğrudan 3D kortekse uygular; Gyri gerçek atlas parsel renklerini, Sulci gerçek sulkus paletini kullanır. Renk karışımından kaynaklanan soluk pembe görünüm kaldırıldı. Deep modunda ve derin yapı seçiliyken kameraya bakan korteks katmanı daha belirgin, arka katman daha saydam tutulur; renkli iç yapıların okunabilirliği korunur. Derin yapı renkleri de tek kanonik atlas paletinden üretilir.
- Gömülü atlasın 75 kortikal bölgesinde lobe paleti ile 3D renk eşleşmesi, Gyri RGB değerlerinin korunması, sulkusların gerçek renkleri ve beş moddaki sonlu renk çıktıları denetlendi. Deep anatomi materyal rengi ile panel renk eşlemesi ve seçili derin yapı/see-through opaklıkları kaynak düzeyinde kontrol edildi.
- Üretim kontrol fonksiyonlarıyla beş mod, üç yarımküre ve beş kamera görünümü sırayla çalıştırıldı; mod geçişlerinde cortex/deep yeniden boyaması doğrulandı.
- 84 inline JavaScript bloğu ayrıştırıldı; 36 yerel dosya bağlantısının tamamı mevcut. Beş renk modu, beş kamera görünümü ve üç yarımküre seçeneğinin arayüzde bulunduğu doğrulandı.
- Yerel atlas yüzeylerindeki 838.590 üçgen tarandı: geçersiz/tekrarlı yüz, açık kenar, manifold dışı kenar veya tutarsız üçgen yönü bulunmadı.
- Bu çalışma ortamında kullanılabilir Chromium olmadığı ve tarayıcı yerel proje sunucusuna erişemediği için son düzenlemelerin canlı WebGL görünümünde görsel kontrolü yapılamadı. Kaynak kod, gerçek bölge verileri, materyal geçişleri ve geometri otomatik test edildi; Safari’de son görsel kontrol henüz yapılmadı.

## 3D Brain Atlas — panel and deep-selection cleanup (v16)
- Sağ paneldeki eski `Read about it` açılır bölümü kaldırıldı; Overview / Read about it / Go deeper sekmeleri ve kendi sekme içerikleri korundu. Böylece makale/derinlemesine metin Overview altında ikinci kez görünmüyor.
- Derin anatomi seçildiğinde seçili yapı veya iki taraflı eş grubu görünür kalır; ilgisiz FreeSurfer ve Tian alt yapıları gizlenir. Yandan bakışta uzaktaki korteks yarımküresi çizilmez; öndeki korteks düşük ama okunabilir saydamlıkta kalır. Bu, üst üste binen yüzeylerin neden olduğu titreme/karışıklık izlenimini azaltır.
- Kontrol: 84 inline JS bloğu ayrıştırıldı. Odaklı seçim filtresi, uzaktaki korteksin gizlenmesi ve eski okuma akordiyonunun kaldırılması kaynak üzerinde doğrulandı; renk testleri (75 lobe, 41 gyri) yeniden geçti.
- Canlı WebGL ekranında bu sürümün görsel son kontrolü bu ortamda yapılamadı; Safari’de son görünümü kontrol etmek gerekir.

## 3D Brain Atlas — ventricular focus and single-tab inspector (v17)
- Bulunan kaynak: `atlas-overview-v08.js` Overview sekmesine ayrı “Read about it” ve “Go deeper” akordeonları ekleyerek sekme içeriğini kopyalıyordu. Genişletici artık mevcut üç sekmeli paneli değiştirmiyor; panelde kalan eski “Read about it / Go deeper” açılırları da temizleniyor.
- Ventrikül seçimi ana FreeSurfer yüzeylerini odaklıyor; seçilmeyen derin yapılar gizleniyor. Ayrı ventrikül alt-segmentasyonu sadece seçilen alt yapı gösterildiğinde açılıyor; ana sistem görünümüne ikinci bir alt-yüzey grubu eklenmiyor. Böylece aynı bölgede üst üste çizilen ventrikül yüzeyleri azaltılıyor.
- Kontroller: 84 inline JavaScript bloğu ve dış Overview scripti ayrıştırıldı. 75 lobe rengi, 41 Gyri parsel rengi, sulcus rengi ve diğer modların geçerliliği tekrar test edildi. Gerçek Overview eklentisi taklit DOM ile çalıştırıldı ve üç sekmeli panelin içeriğini değiştirmediği doğrulandı. Üretim ventrikül boya fonksiyonlarıyla seçili alt yüzey dışındakilerin gizlendiği; ana çift ventrikül seçiminde yalnız eşleşen iki yüzeyin kaldığı test edildi. ZIP bütünlük denetimi tamamlandı.
- Canlı Safari/WebGL görsel kontrolü bu çalışma ortamında yapılamadı; son görünümün kullanıcı tarayıcısında doğrulanması gerekir.

## 3D anatomy visibility regression fix (v18)
- Root cause: the final deep-structure focus pass hid unrelated meshes by setting `visible=false`, but did not restore their prior visibility when the selection changed or was cleared. Direct 3D picks could also lack the sidebar binding needed to isolate a structure.
- Fix: retain each mesh's pre-focus visibility and restore it on clear/reselection while preserving the non-deep mode's own visibility. When a panel binding is absent, resolve the focused mesh from the native atlas selection. Applied to both subject-specific aseg surfaces and the supplemental fine-atlas surfaces.
- Regression checks ran against the production focus function: a Caudate selection hid unrelated and fine-atlas meshes; clearing restored them; a direct native 3D selection isolated its structure; leaving Deep mode did not reveal hidden meshes.
- Package checks: ZIP integrity passed; all 26 subject-specific deep structures have both position and face data; only `index.html` and this QA report changed from the supplied archive.
- Live Safari/WebGL visual inspection was unavailable in this environment, so the regression was verified against the actual production visibility function with controlled mesh objects.
