# Film Merkezi Linux

**Samsung Tizen TV’deki Film Merkezi’ni Linux masaüstünde kullanın.** Film ve dizi kataloglarında arama yapın, listenizi oluşturun ve izlemeye kaldığınız yerden devam edin. Kendi M3U veya M3U8 listelerinizi de ekleyebilirsiniz.

**Özgün proje · [Film Merkezi TV](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi)**<br>
TV arayüzünü, oynatıcıyı ve eklenti sistemini geliştirip kaynak kodunu paylaşan [@enesk4yh4n-lab](https://github.com/enesk4yh4n-lab) ve tüm katkıcılara teşekkür ederiz. Linux uyarlamasını onların emeği mümkün kıldı. [Özgün geliştiriciyi destekleyebilirsiniz.](https://www.buymeacoffee.com/destekfilmmerkezi)

Bu bağımsız Linux uyarlamasının bakımını Ali Avkaya üstleniyor. Linux’a özgü sorunları [bu depoda bildirin](https://github.com/ALiAvkaya/Film-Merkezi-Linux/issues).

[AppImage indir](https://github.com/ALiAvkaya/Film-Merkezi-Linux/releases/latest/download/Film-Merkezi-Linux-x86_64.AppImage) · [Kurulum](#kurulum) · [Depolar](#depolar) · [İçerik ve sorumluluk](#içerik-ve-sorumluluk) · [Lisanslar](#lisanslar-ve-katkıda-bulunanlar)

![İlk kurulumda kullanılabilen altı depo](docs/repos.png)

## Kurulum

**AppImage · Linux x86_64.** Sürümler sayfasından `Film-Merkezi-Linux-x86_64.AppImage` dosyasını indirin. Dosya yöneticisinde özelliklerini açın, çalıştırma izni verin ve çift tıklayın. Electron pakete dahildir. Terminal kullanıyorsanız dosyanın bulunduğu klasörde şu komutları çalıştırın.

```sh
chmod +x Film-Merkezi-Linux-x86_64.AppImage
./Film-Merkezi-Linux-x86_64.AppImage
```

FUSE kullanılamıyorsa aynı dosyayı `./Film-Merkezi-Linux-x86_64.AppImage --appimage-extract-and-run` ile deneyebilirsiniz. Chromium korumalı alanı etkin kalır. Bazı dağıtımlar ayrıcalıksız kullanıcı ad alanlarını kısıtlayabilir.

**Kaynak koddan çalıştırma.** Sisteminizde `electron43` veya `electron` kuruluysa proje klasöründen `./film-merkezi` çalıştırın. npm paketi yüklemek gerekmez. `desktop-file-utils` kuruluysa `./menuye-ekle.sh` ile mevcut klasöre işaret eden kullanıcı menüsü kısayolu oluşturabilirsiniz. Klasörü taşırsanız komutu yeni konumda tekrarlayın.

## İlk kullanım

1. İnternete bağlıyken uygulamayı açın. Hazır depoların katalogları ilk açılışta yayıncılarından indirilir. Dilinizi seçin ve kullanım bilgilendirmesini okuyun.
2. **Hazır depolar** ekranında kullanmak istediğiniz depoyu seçin. Özgün geliştiricinin deposu ilk sıradadır.
3. Arama tercihlerinizi belirledikten sonra **Kendim seçeyim** ile siteleri işaretleyin. Gerekli çözümleyiciler birlikte yüklenir. Kurulum tamamlanınca uygulamayı yeniden başlatın.
4. Diğer depolara ve güncellemelere **Seçenekler → Güncelleme Merkezi** üzerinden ulaşın. Eklenti yüklemeden devam ettiyseniz ana sayfanın boş olması normaldir.

![Seçilen depodaki site eklentilerinin listesi](docs/choose.png)

| İşlem | Kısayol |
| --- | --- |
| Gezinme ve seçim | Fare veya yön tuşları ve Enter |
| Geri dönme | Esc |
| Oynatma ve duraklatma | Boşluk |
| Tam ekran | F11 |
| Çıkış | Ctrl+Q |

IPTV ayarlarında **M3U / M3U8 listeleri → Bilgisayardan M3U dosyası seç** ile yerel bir listeyi içe aktarabilirsiniz. Dosya boyutu sınırı 10 MiB’dir.

## Depolar

| Yayıncı | Depo |
| --- | --- |
| enesk4yh4n-lab | [Film Merkezi Eklentiler](https://github.com/enesk4yh4n-lab/Film-Merkezi-Eklentiler) |
| sabribeyaz-bot | [Ek Siteler](https://github.com/sabribeyaz-bot/Film-Merkezi-Ek-Siteler) |
| bekirakcagoz | [Seans Deposu](https://github.com/bekirakcagoz/Seans-Deposu) |
| sabribeyaz-bot | [Topluluk Eklentileri](https://github.com/sabribeyaz-bot/Film-Merkezi-Topluluk-Eklentiler) |
| sabribeyaz-bot | [Film Merkezi Eklentiler](https://github.com/sabribeyaz-bot/Film-Merkezi-Eklentiler) |
| ismailhtuncer | [TizenTV Film Merkezi](https://github.com/ismailhtuncer/TizenTV-Film-Merkezi) |

[Hazır depo listesi](uygulama/depolar/list.json) adresleri, depo kimliklerini, asgari revizyonları ve yayıncı anahtarlarının parmak izlerini içerir. Katalog kopyaları ve eklenti kodu dağıtıma dahil edilmez. İlk bağlantı başarısız olursa **Yeniden dene** ile tekrar deneyin. Kaldırılan depolar sonraki açılışta geri eklenmez.

**Yalnızca güvendiğiniz yayıncıların eklentilerini kurun.** İmzası doğrulanan bir eklenti de uygulamadaki verilere ve ağ yetkilerine erişebilir.

## İçerik ve sorumluluk

Film Merkezi Linux video barındırmaz, yayın hizmeti sunmaz ve içeriklere erişim izni vermez. Hazır depo listesi, üçüncü taraf kaynakların veya içeriklerin onaylandığı anlamına gelmez. Hangi eklentileri kuracağınıza ve hangi yayınları açacağınıza siz karar verirsiniz. Yalnızca erişim hakkınız olan içerikleri kullanın ve geçerli mevzuata uyun.

Linux sürümünün geliştiricileri, hukukun izin verdiği ölçüde üçüncü taraf içeriklerden ve bu kaynakların kullanımından doğan zararlardan sorumluluk kabul etmez. Kaynakların güvenliği, doğruluğu ve kesintisiz çalışması garanti edilmez. Bu açıklama kanunen kaldırılamayan hakları ve sorumlulukları etkilemez.

Uygulamada ilk kurulumun **Kullanım bilgilendirmesi → Ayrıntıları oku** bölümünde hem Linux açıklamasını hem de özgün projenin kullanım koşullarını bulabilirsiniz.

## Güncellemeler ve yerel veriler

- **TV çekirdeği ve eklentiler** ilk kurulumdan sonra uygulama açıldığında denetlenir. **İncele → Güncelle** ile kurulu bileşenleri güncelleyebilirsiniz. Yeni siteleri ayrıca seçebilirsiniz.
- **AppImage** açılışta Linux sürümünün GitHub Releases sayfasını kontrol eder. Daha yeni kararlı sürüm bulunduğunda onay ister. İndirme ve doğrulama tamamlandıktan sonra değişiklik bir sonraki açılışta etkinleşir. Dosyanın adı aynı kalır. Kaynak koddan çalıştırılan sürüm kendi dosyalarını değiştirmez.
- **Profil** varsayılan olarak `~/.config/Film Merkezi/` altında tutulur. İzleme geçmişiniz, tercihleriniz ve IPTV bilgileriniz bu profilde bulunabilir. Destek isterken profilinizi veya kişisel yayın adreslerinizi paylaşmayın.

Linux sürümü HTML5 ve hls.js kullanır. Samsung AVPlay gerektiren biçimler desteklenmeyebilir. Ağ köprüsü genel IPv4 adreslerini kullanır. Yerel ağ sunucuları ve yalnız IPv6 üzerinden sunulan kaynaklar desteklenmez. Test ortamı CachyOS x86_64, KDE Plasma ve Electron 43’tür.

## Lisanslar ve katkıda bulunanlar

- **Özgün uygulama** — [enesk4yh4n-lab/TizenTV-Film-Merkezi](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi/tree/c83c9c5964f3cd1dacdaf7b502a9288b3bfefe96), Film Merkezi ve HDFilmCehennemi Nuvio katkıcıları. TV başlatıcısı 3.0.0 ve imzalı çekirdek 2.4.0 temel alınmıştır.
- **Linux uyarlaması** — [Ali Avkaya](https://github.com/ALiAvkaya)
- **Ortak yazar (Co-author)** — OpenAI Codex, yapay zekâ destekli kodlama, test ve belgeleme katkısı.

Linux uyarlaması özgün TV projesi adına yayımlanmamıştır.

[MIT lisansı](LICENSE) · [Özgün telif bildirimleri](uygulama/LICENSE) · [Üçüncü taraflar](uygulama/THIRD_PARTY_NOTICES.md) · [AppImage bileşenleri](docs/AppImage-LICENSE.txt) · [Derleme ve test](docs/DERLEME.md)

<details>
<summary>Uygulamadaki katkı bilgileri</summary>

![Özgün Film Merkezi geliştiricisine teşekkür](docs/original.png)

![Linux uyarlamasına katkıda bulunanlar](docs/credits.png)

</details>
