# NeuroAtlas — Mac üzerinde gerçek tarayıcı testi

1. ZIP dosyasını Finder'da çift tıklayarak aç. Çıkan klasörü örneğin Masaüstü'ne koy.
2. **Terminal**'i aç, `cd ` yazıp klasörü Terminal penceresine sürükle ve Enter'a bas.
3. Python 3 kurulu mu kontrol et: `python3 --version`. Kurulu değilse python.org'dan yükle.
4. Aşağıdaki komutları sırayla çalıştır:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install playwright beautifulsoup4
python -m playwright install chromium
python qa/run_all_checks.py
```

JS sözdizimi kontrolünü de dahil etmek için Node.js kurabilirsin: https://nodejs.org/ (sonrasında `node --version`). Node kurulu değilse ilgili tek kontrol SKIP olur, bu tam test başarısı değildir.

## Sonucu nasıl yorumlayacaksın?
- `PASS`: test geçti.
- `FAIL`: uygulama veya test betiğinde sorun var; konsol çıktısını paylaş.
- `BLOCKED`: tarayıcı / WebGL ortamı testi gerçekleştirmeye izin vermedi. Başarılı sayılmaz.

Test çıktısı: `qa/final_results/results.json`.
Ekran görüntüleri (testler başarılıysa): `qa/final_results/3d_real_browser.png`, `mri_real_browser.png`, `overview_real_browser.png`.

Bunları ve Terminal'in son 30 satırını paylaşırsan başarısız testleri inceleyebilirim.

Not: Gerçek tarayıcı testinin tamamını geçmesi, atlasın MNI2009b–MNI2009c anatomik kayıt hatasını çözmez. Site eğitim amaçlıdır.
