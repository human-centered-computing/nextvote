[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — Toplu Bilgi Toplama ve Karar Alma


> Bu özel depo Framework tanımından başlatılmıştır. Geliştirme, sürüm ve işletim hazırlığı ayrı inceleme gerektirir. Asıl Framework malzemesi ve geçmişi korunur.
>
> [Kaynak tanım](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.tr.md) · [Planlama ve analiz](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> **Yerelleştirme standardı:** İngilizce esas, varsayılan ve yedek dildir; Almanca, Türkçe ve Arapça zorunlu seçilebilir çevirilerdir. Mevcut ek diller korunabilir. Bkz. [HCC politikası](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## Depo ve modül bağımlılıkları

- **Bağımsız ürün deposu:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [Framework depo kataloğu](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.tr.md)

**İlgili modüller ve depolar (tasarım bağlantılarıdır; çalışan entegrasyon kanıtı değildir):**

- [NextID](https://github.com/human-centered-computing/nextid) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.tr.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.tr.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.tr.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [Framework tanımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.tr.md)

## Amaç

NextVote, **belirlenen bir kişi veya gruptan toplu bilgi almak** ve gerektiğinde **uygun usul ve yetkiyle karar veya oy toplamak** için planlanan NextLife uygulamasıdır. Birbirinden ayrılması gereken iki kullanım biçimi vardır:

1. **Toplu bilgi / danışma modu:** Belirli bir grubun ortak sorulara verdiği cevaplar, anketler, ihtiyaç tespitleri, deneyimleri, memnuniyet ve insan merkezli etki ölçümleri. Anket sonucu kendiliğinden bağlayıcı karar değildir.
2. **Oylama / karar modu:** Katılım hakkı olan kişi veya gruplardan önceden belirlenmiş soru ve seçenekler için hukuken yetkili bir süreç kapsamında tercih veya karar alınması. Katılımcı seçimi, yetki, oylamanın bağlayıcılığı, çoğunluk/yeter sayı, oy gizliliği, doğrulama ve itiraz kuralları baştan tanımlanır.

## NextVoice ve NextResult ile iş bölümü

| Amaç | Modül |
| --- | --- |
| Tek bir bireyden sorun, öneri veya kişisel etki ölçümü | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.tr.md) |
| Bir hedef gruptan eş zamanlı/toplu bilgi ve ortak göstergeler | **NextVote — toplu bilgi modu** |
| Katılım hakkı olan grup veya kişilerden oy ve karar | **NextVote — karar modu** |
| Bireysel, toplu ve kurumsal kanıtları insan yaşamındaki sonuçlar açısından değerlendirme | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.tr.md) |

NextVote toplu bilgi toplarken müdahale **öncesi ve sonrası** anketler de uygulayabilir. Grup tanımı, seçim yöntemi, cevaplamama oranı, soru seti sürümü, veri toplama zamanı ve yanlılık riskini kaydetmek gerekir. Rastgele olmayan bir örneklemi kendiliğinden bütün toplumu temsil ediyor kabul etmeyiz.

## Hukuk, güvenlik ve insan–yapay zekâ ortaklığı

Anket verileri ve gizli oylar **aynı veri güvenliği kurallarıyla değerlendirilemez**. Yetki ve gizlilik koşullarına göre anonim/gizli/korunan kayıtlar ayrılır. Gizli oy tercihleri tanımlanabilir NextVoice başvuruları ile eşleştirilemez. Küçük grupların yayımlanacak sonuçları da yeniden kimliklendirme bakımından incelenir.

Önerilen olay kaydı: `event_id`, `mode`, soru ve seçenek sürümü, hedef grup, katılım/yetki tanımı, işlem ve cevap dönemi, veri koruma ve hukuki dayanak, sonuç, yöntem, itirazlar, yayım kısıtları ve NextResult bağlantısı.

Yapay zekâ soru anlaşılabilirliği, dil desteği, toplu özetleme ve tutarlılık incelemesini destekleyebilir. **Soruları, kimlerin karar yetkisine sahip olacağını, usulü ve sonuç onayını insanlar ve yetkili kurum belirler.** Yapay zekâ tek başına oy kullanamaz veya bağlayıcı karar alamaz.

## Mimari ve mevcut durum

Uygulamaya özel arayüz ve bileşenler bu alanda geliştirilecektir. Ortak bileşenler [Core](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.tr.md) üzerinden sürümlenerek kullanılacaktır.

Kişisel NextLife deposunda [NextVote için önceki bir çalışma alanı](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote) bulunmaktadır. **Buraya henüz kod taşınmamıştır; toplu bilgi ve karar modlarının çalıştığı doğrulanmamıştır.** Bağımlılık, gizlilik ve lisans denetimi gereklidir.

[NextResult algoritma tasarımı](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.tr.md) · [Katılımcı Yönetişim](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.tr.md)
