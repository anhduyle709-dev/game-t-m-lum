# MULTIVERSE — The Collapsed Dimensions

Game 3D voxel góc nhìn thứ ba chạy trên trình duyệt, sử dụng HTML, CSS, JavaScript và Three.js.

## Chạy thử trên máy tính

### Cách nhanh
1. Tải toàn bộ thư mục dự án.
2. Mở thư mục bằng VS Code.
3. Cài extension **Live Server**.
4. Nhấn chuột phải vào `index.html` → **Open with Live Server**.

Không nên mở `index.html` trực tiếp bằng `file://` vì trình duyệt có thể chặn JavaScript modules.

## Đưa lên GitHub Pages

1. Đăng nhập https://github.com
2. Nhấn **New repository**.
3. Đặt tên repository: `multiverse-game`.
4. Chọn Public và tạo repository.
5. Tải lên toàn bộ file trong thư mục dự án (giữ nguyên cấu trúc `src/`).
6. Vào **Settings → Pages**.
7. Ở **Build and deployment**, chọn **Deploy from a branch**.
8. Chọn branch `main`, folder `/ (root)`, rồi nhấn **Save**.
9. Chờ GitHub triển khai. Địa chỉ thường có dạng:
   `https://TEN-GITHUB-CUA-BAN.github.io/multiverse-game/`

## Điều khiển

- WASD: di chuyển
- Space: nhảy
- Shift: chạy
- Chuột: xoay camera (nhấp vào game để khóa chuột)
- Chuột trái: phá block / tấn công nếu không trỏ vào block
- Chuột phải: đặt block khi chọn ô số 3
- 1–5: chọn vật phẩm
- ESC: menu tạm dừng

## Những gì đã có trong bản prototype

- Thế giới voxel tạo ngẫu nhiên khi tải game
- Nhân vật 3D và camera góc nhìn thứ ba
- Di chuyển, chạy, nhảy
- Cây, đá, cổng đá và hồ nước
- Phá block và đặt block
- Quái vật đuổi theo và nhận sát thương
- Thanh máu, năng lượng, vàng, vật liệu
- Chu kỳ ánh sáng ngày/đêm
- Menu chọn chế độ thử nghiệm

## Những gì chưa được triển khai

Đây là **bản prototype chơi được**, chưa phải game thương mại hoàn chỉnh. Các chế độ Battle Royale và Arena 5v5 mới là lựa chọn giao diện. Chưa có:
- Multiplayer trực tuyến thật
- Tài khoản, lưu dữ liệu đám mây
- Bản đồ 100 người, vòng bo, matchmaking
- Hệ thống MOBA hoàn chỉnh, tướng, lính, trụ và cân bằng
- Âm thanh, hoạt ảnh nhân vật nâng cao, tối ưu di động chuyên sâu

GitHub Pages chỉ host frontend tĩnh. Để có multiplayer cần backend riêng (ví dụ Node.js + WebSocket/Socket.IO) và nơi triển khai server.

## Cấu trúc

```text
MULTIVERSE/
├── index.html
├── style.css
├── README.md
└── src/
    ├── main.js
    ├── world.js
    ├── player.js
    ├── enemies.js
    └── ui.js
```

## Ghi chú
Three.js được tải từ jsDelivr CDN. Cần kết nối Internet khi mở game.
