# Ceyling — Papercraft İngilizce Oyunlar

İlkokul 2–4. sınıf (7–10 yaş) öğrencileri için **Three.js + Papercraft** açılır masal kitabı (*pop-up book*) tarzında keşfederek İngilizce öğrenme oyunları.

## Oyunlar

### 1. `ceyling-paper-village/` — Milo's Paper Village (The Missing Picnic)
- **Konular:** Kelime keşfi (14 sözcük/kalıp), yer edatları (*under*, *behind*, *next to*), kibar isteme kalıbı (*"Can I have ..., please?"*), sayılar & renkler (*three red apples*).
- **Özellikler:** Tıklayarak/dokunarak yürüme, WASD/Ok tuşları, sesli İngilizce telaffuz, sakin piyano müziği, açılıp kapanabilen 3D kağıt köy, 14 parçalık sesli çıkartma defteri ve final piknik kutlaması.

## Bilgisayarında Nasıl Çalıştırırsın?

1. Sağ üstteki **Code → Download ZIP** butonundan projeyi indir ve bilgisayarındaki `papercraft oyunlar` klasörüne çıkar.
2. Klasör içinde terminal açıp basit bir yerel sunucu başlat:

```bash
# Python ile:
python3 -m http.server 8000

# veya Node.js ile:
npx serve .
```

3. Tarayıcında şu adresi aç:
   `http://localhost:8000/ceyling-paper-village/`
