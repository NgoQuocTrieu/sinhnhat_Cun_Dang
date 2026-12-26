# Trang sinh nhật của Cục Dàng

Xem tại https://ngoquoctrieu.github.io/sinhnhat_Cun_Dang/

| File | Để làm gì |
|---|---|
| `index.html` | Khung trang và phần trình bày |
| `trang.js` | Các cảnh mở quà, thổi nến, lá thư, nhạc nền. Sửa lá thư ở `LETTER`, bốn điều ước ở `WISHES`, băng ảnh ở `REEL` |
| `canh-3d.js` | Hộp quà, bánh kem, đèn trời, trái tim ảnh, pháo hoa 3D |
| `album.js`, `album.css` | Album, dòng thời gian, video, phiếu quà. Thêm mốc ở `LINE`, thêm ảnh ở `PICS`, sửa phiếu ở `GIFTS` |
| `nhac.mp3`, `nhip.js` | Bản nhạc nền ghép từ 5 bài, và nhịp của nó để hình chạy theo |
| `trai-tim.jpg` | 20 ảnh nhỏ ghép lại cho trái tim 3D |
| `three.module.min.js` | Thư viện three.js 0.170 (giấy phép MIT, xem `three-LICENSE.txt`) |

Muốn thêm ảnh: đặt file `.jpg` cạnh `index.html` rồi thêm một dòng trong `album.js`.

Mở thử trên máy tính thì cần chạy qua máy chủ, mở thẳng file sẽ không có 3D:

```
python3 -m http.server
```
