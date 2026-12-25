# Derleme ve doğrulama

Bu proje, özgün TV uygulamasının imzalı çekirdeğini korur. Linux bağlantı ve depolama kodu `uygulama/linux/` dizinindedir. İmzalı dosyaların satır sonlarını veya içeriklerini değiştirirseniz bütünlük kontrolü başarısız olur.

## Testler

Node.js 24 veya üstü, npm, Electron 43, Xvfb, xauth ve libx264 destekli FFmpeg gereklidir. Proje kökünde çalıştırın.

```sh
npm test
env -u ELECTRON_RUN_AS_NODE xvfb-run -a -s '-screen 0 1600x900x24' electron43 test/smoke.cjs --ozone-platform=x11 --disable-gpu
env -u ELECTRON_RUN_AS_NODE xvfb-run -a -s '-screen 0 1600x900x24' electron43 test/smoke.cjs --ozone-platform=x11 --disable-gpu --online
```

İlk komut çekirdeği, depo kimliklerini, ağ sınırlarını ve Linux güncellemesini sınar. İkinci komut erişilemeyen depoları ve yeniden denemeyi geçici profilde sınar. Çevrimiçi test GitHub denetimini, eklenti seçimini, örnek paket indirmeyi, sentetik MP4 ve HLS oynatmayı ve M3U kayıtlarını sınar. İndirilen eklentiler etkinleştirilmez. Test çıktısında geçici profilin ve ekran görüntülerinin yolu görünür.

## Paketler

Linux x86_64 üzerinde Bash, Node.js, curl, GNU coreutils, unzip, tar ve gzip kullanılır. `tools/download.sh` resmî paketleri indirir ve [sabitlenmiş SHA-256 değerlerini](../tools/dependencies.txt) kontrol eder. AppImage araçlarının continuous bağlantıları değişebilir. Özet uyuşmazsa yeni sürümün kaynağını doğrulamadan özeti değiştirmeyin.

```sh
./tools/build.sh
(cd dist && sha256sum -c SHA256SUMS.txt)
FILM_LAUNCHER=./dist/Film-Merkezi-Linux-x86_64.AppImage ./test/launcher.sh
```

Son test Xvfb, xdotool, xwininfo, xprop ve ImageMagick kullanır. Paketlerde kaynak ağacındaki çalışma profilleri, indirilen kataloglar ve önbellekler bulunmaz. Kaynak arşivinde çalıştırma izinleri korunur.

## Sürüm kanalı

Linux güncelleyicisi `ALiAvkaya/Film-Merkezi-Linux` deposundaki en son kararlı GitHub Release kaydını denetler. Sürüm etiketi `v1.0.0` biçiminde, paket adı `Film-Merkezi-Linux-x86_64.AppImage` olmalıdır. Paket sürümü `package.json` içinde tanımlanır. Yayın ve dosya yüklemesi ALiAvkaya hesabına ait olmalıdır. Bot hesapları ve ön sürümler güncelleyici tarafından kabul edilmez.

Uygulama dosya boyutunu ve GitHub API tarafından bildirilen SHA-256 değerini kontrol eder. Bu denetim GitHub hesabına ve HTTPS’e dayanır. AppImage için ayrı bir yayıncı imzası kullanılmaz. TV çekirdeği ve depo imzaları kendi güncelleme mekanizmalarında doğrulanır.

## Üçüncü taraflar

AppImage içinde Electron 43.8.9 ile gelen `LICENSE` ve `LICENSES.chromium.html` korunur. [Electron kaynağı](https://github.com/electron/electron/tree/v43.8.9) ve [AppImage çalışma zamanı kaynağı](https://github.com/AppImage/type2-runtime/tree/fedfad5) yayımlayan projelerde bulunur. [AppImage bildirimleri](AppImage-LICENSE.txt), [hls.js lisansı](../uygulama/vendor/HLS_APACHE_2_LICENSE.txt), [hls.js telif bildirimi](../uygulama/vendor/HLS_LICENSE.txt) ve [CryptoJS lisansı](../uygulama/vendor/CRYPTO_JS_LICENSE.txt) dağıtımla korunur. TV paketinin Native Client ve WebAssembly TLS ikilileri bu Linux dağıtımına dahil değildir.
