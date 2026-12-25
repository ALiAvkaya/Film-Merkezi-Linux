# Film Merkezi Linux

Televizyonumda kullandığım [Film Merkezi](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi) uygulamasını çok sevdim. Bilgisayarımda da kullanmak isteyince Linux’a uyarladım.

Film Merkezi’ni geliştirip kaynak kodunu paylaşan [@enesk4yh4n-lab](https://github.com/enesk4yh4n-lab) ve projeye katkıda bulunan herkese teşekkür ederim. [Geliştiriciye bir kahve ısmarlayabilirsiniz.](https://www.buymeacoffee.com/destekfilmmerkezi)

**[Linux için indir (AppImage, x86_64)](https://github.com/ALiAvkaya/Film-Merkezi-Linux/releases/latest/download/Film-Merkezi-Linux-x86_64.AppImage)** · [Tüm sürümler](https://github.com/ALiAvkaya/Film-Merkezi-Linux/releases)

> [!TIP]
> Fare de çalışıyor ama Film Merkezi aslında televizyon kumandası için tasarlanmış. Menülerde **yön tuşlarıyla** gezinmek daha rahat. Seçmek için **Enter**, geri dönmek için **Esc** tuşuna basın.

## Kurulum

İndirdiğiniz AppImage dosyasına sağ tıklayın. **Özellikler → İzinler** bölümünden çalıştırma izni verip dosyaya çift tıklayın. Electron paketin içinde geliyor.

<details>
<summary>Terminalden çalıştırmak için</summary>

Dosyayı indirdiğiniz klasörde şu iki komutu çalıştırın.

```sh
chmod +x Film-Merkezi-Linux-x86_64.AppImage
./Film-Merkezi-Linux-x86_64.AppImage
```

FUSE hatası alırsanız `./Film-Merkezi-Linux-x86_64.AppImage --appimage-extract-and-run` komutunu deneyin. Bazı dağıtımlarda kullanıcı ad alanlarına getirilen kısıtlamalar da uygulamanın açılmasını engelleyebilir.

</details>

<details>
<summary>Kaynak koddan çalıştırmak için</summary>

Sisteminizde `electron43` veya `electron` kuruluysa proje klasöründe `./film-merkezi` komutunu çalıştırın. npm ile ek paket kurmanız gerekmiyor.

Uygulamayı menüye eklemek için `desktop-file-utils` kurulu olmalı. Ardından `./menuye-ekle.sh` komutunu çalıştırın. Kısayol bu klasörü kullandığı için klasörü taşırsanız komutu yeni konumda tekrarlayın.

</details>

## İlk kullanım

İlk açılışta uygulama altı deponun eklenti listelerini indiriyor. Bu yüzden internet bağlantısı gerekiyor.

1. Dilinizi seçin ve kullanım açıklamasını okuyun.
2. **Hazır depolar** ekranından bir depo seçin. İlk sırada Film Merkezi’nin kendi eklenti deposu var.
3. Arama ayarlarından sonra **Kendim seçeyim** seçeneğiyle kullanmak istediğiniz siteleri işaretleyin. Kurulum bitince uygulamayı kapatıp yeniden açın.

![İlk kurulumda seçilebilen depolar](docs/repos.png)

**Ana sayfa boş mu?** Eklenti kurmadan devam ettiyseniz henüz listelenecek bir şey yok. **Seçenekler → Güncelleme Merkezi** bölümünden istediğiniz zaman eklenti kurabilir veya başka depo ekleyebilirsiniz.

![Depodaki sitelerin seçildiği ekran](docs/choose.png)

## Klavye kısayolları

| Tuş | Ne işe yarıyor? |
| --- | --- |
| ↑ ↓ ← → | Menülerde gezinme |
| Enter | Seçme |
| Esc | Geri dönme |
| Boşluk | Oynatma ve duraklatma |
| F11 | Tam ekrana geçme ve çıkma |
| Ctrl+Q | Uygulamayı kapatma |

Kendi IPTV listenizi kullanmak için IPTV ayarlarından **M3U / M3U8 listeleri → Bilgisayardan M3U dosyası seç** yolunu izleyin. En fazla 10 MiB boyutunda bir dosya seçebilirsiniz.

## Depolar

| Yayıncı | Depo |
| --- | --- |
| enesk4yh4n-lab | [Film Merkezi Eklentiler](https://github.com/enesk4yh4n-lab/Film-Merkezi-Eklentiler) |
| sabribeyaz-bot | [Ek Siteler](https://github.com/sabribeyaz-bot/Film-Merkezi-Ek-Siteler) |
| bekirakcagoz | [Seans Deposu](https://github.com/bekirakcagoz/Seans-Deposu) |
| sabribeyaz-bot | [Topluluk Eklentileri](https://github.com/sabribeyaz-bot/Film-Merkezi-Topluluk-Eklentiler) |
| sabribeyaz-bot | [Film Merkezi Eklentiler](https://github.com/sabribeyaz-bot/Film-Merkezi-Eklentiler) |
| ismailhtuncer | [TizenTV Film Merkezi](https://github.com/ismailhtuncer/TizenTV-Film-Merkezi) |

Paketin içinde eklenti yok. [Depo listesinde](uygulama/depolar/list.json) adresler ve yayıncıları doğrulamak için gereken bilgiler var. Bir depoya bağlanamazsanız **Yeniden dene** düğmesini kullanın. Sildiğiniz depolar bir sonraki açılışta geri gelmez.

**Yalnızca güvendiğiniz eklentileri kurun.** İmza kontrolünden geçen bir eklenti de uygulamadaki verilere erişebilir ve internet bağlantınızı kullanabilir.

## İçerik ve sorumluluk

Film Merkezi Linux video barındırmaz, yayın hizmeti sunmaz ve içeriklere erişim izni vermez. Bir deponun listede yer alması, içeriğinin onaylandığı anlamına gelmez. Yalnızca erişim hakkınız olan içerikleri kullanın ve geçerli mevzuata uyun.

Üçüncü taraf kaynakların güvenliğini, doğruluğunu veya kesintisiz çalışacağını garanti edemem. Hukukun izin verdiği ölçüde, bu kaynakların içeriğinden ve kullanımından doğan zararlardan sorumluluk kabul etmiyorum. Kanunen kaldırılamayan hak ve sorumluluklar saklıdır.

Ayrıntıları ilk kurulumda **Kullanım bilgilendirmesi → Ayrıntıları oku** bölümünde bulabilirsiniz.

## Güncellemeler

Film Merkezi açılışta hem kendi çekirdeği hem de kurulu eklentiler için güncelleme olup olmadığına bakar. **İncele** ile değişiklikleri görebilir, **Güncelle** ile yükleyebilirsiniz.

AppImage kullanıyorsanız yeni bir Linux sürümü çıktığında da bildirim alırsınız. **Güncelle** dediğinizde uygulama yeni dosyayı indirir, doğrular ve eskisinin yerine koyar. Kapatıp yeniden açtığınızda yeni sürüm çalışır. Kaynak koddan çalıştırıyorsanız Linux sürümünü kendiniz güncellemeniz gerekir.

## Sorun yaşarsanız

Linux sürümünü CachyOS x86_64 üzerinde KDE Plasma ve Electron 43 ile denedim. Oynatıcı HTML5 ve hls.js kullanıyor. Samsung’un AVPlay oynatıcısını gerektiren bazı videolar açılmayabilir. Uygulamanın ağ bağlantısı yerel sunucuları ve yalnızca IPv6 ile erişilebilen kaynakları desteklemiyor.

Linux’a özgü bir sorunla karşılaşırsanız [buradan bildirebilirsiniz](https://github.com/ALiAvkaya/Film-Merkezi-Linux/issues). Kullandığınız dağıtımı ve sorunun hangi adımda çıktığını yazmanız yardımcı olur. **Kişisel yayın adreslerinizi veya `~/.config/Film Merkezi/` klasörünü paylaşmayın.** Bu klasörde izleme geçmişiniz ve IPTV bilgileriniz bulunabilir.

## Lisanslar ve katkıda bulunanlar

Bu bağımsız uyarlamada [Film Merkezi TV’nin 3.0.0 sürümünü](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi/tree/c83c9c5964f3cd1dacdaf7b502a9288b3bfefe96) ve 2.4.0 imzalı çekirdeğini kullandım. Film Merkezi ve HDFilmCehennemi Nuvio katkıcılarının telif bildirimlerini korudum.

- **Linux uyarlaması** — [Ali Avkaya](https://github.com/ALiAvkaya)
- **Ortak yazar** — OpenAI Codex (yapay zekâ)

[MIT lisansı](LICENSE) · [Özgün telif bildirimleri](uygulama/LICENSE) · [Üçüncü taraflar](uygulama/THIRD_PARTY_NOTICES.md) · [AppImage bileşenleri](docs/AppImage-LICENSE.txt) · [Derleme ve test](docs/DERLEME.md)

<details>
<summary>Uygulamadaki katkı bilgileri</summary>

![Özgün Film Merkezi geliştiricisine teşekkür](docs/original.png)

![Linux uyarlamasına katkıda bulunanlar](docs/credits.png)

</details>
