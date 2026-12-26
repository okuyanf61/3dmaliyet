# 3D Baskı Maliyet Hesaplayıcı

Bir 3D baskının kaça mal olduğunu ve kaça satılması gerektiğini hesaplar. Kendi siparişlerim için yazdım.

**[3dmaliyet.mehmetfatih.com](https://3dmaliyet.mehmetfatih.com)**

## Neleri hesaba katıyor?

- Malzeme: filamentin kilo fiyatı, parçanın ağırlığı ve fire payı
- Makine: yazıcının yıpranması, bakımı ve elektriği
- İşçilik, ek parça ve paketleme
- Kâr oranı ve KDV

Sonuçtan müşteriye gönderilecek bir teklif çıkarılabilir. İstenirse teklife IBAN da eklenir.

## Çalıştırmak

Kurulum gerekmez, `index.html` dosyasını tarayıcıda açmak yeter. Hazır yazıcı ve filament fiyatları `script.js` dosyasının başındaki `PRINTER_RATES` ve `MATERIAL_PRICES` listelerinde.
