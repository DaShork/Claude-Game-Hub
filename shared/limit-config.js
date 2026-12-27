/* Cô chỉ cần sửa các con số và chữ trong file này. */
window.LIMIT_CONFIG = {
  batGioiHan: true,      // false: tắt giới hạn (chỉ dùng khi chạy thử)
  phutMoiPhien: 10,
  phutNghi: 60,
  phienMoiNgay: 2,
  phutCanhBao: 2,        // nhắc "sắp nghỉ" khi còn chừng này phút
  choLuotDangDo: 30,     // hết giờ: chờ tối đa chừng này giây cho xong lượt
  games: {
    latTheConVat:      { ten: 'Lật Thẻ Bài Con Vật', icon: '🃏', luot: 5, buoc: ['👆 Bấm “Lật thẻ”', '🗣️ Gọi tên con vật', '🔊 Chạm thẻ để nghe lại'] },
    vongQuayNhanBiet:  { ten: 'Vòng Quay Nhận Biết', icon: '🎡', luot: 5, buoc: ['👆 Bấm “QUAY”', '⏳ Chờ vòng quay dừng', '🗣️ Gọi tên và màu'] },
    doVuiConVat:       { ten: 'Đố Vui Con Vật', icon: '🐶', luot: 5, buoc: ['👂 Nghe câu đố', '👆 Chọn con vật', '🎉 Nghe lời khen'] },
    nhanBietHinhDang:  { ten: 'Nhận Biết Hình Dạng', icon: '🔺', luot: 5, buoc: ['👂 Nghe tên hình', '🔍 Tìm món đồ chơi', '👆 Chạm để chọn'] },
    bePhanBietDungSai: { ten: 'Bé Phân Biệt Đúng Sai', icon: '👍', luot: 5, buoc: ['👀 Xem tranh', '🗣️ Nói đúng hay sai', '👆 Bấm nút'] },
    phanLoaiConVat:    { ten: 'Phân Loại Con Vật', icon: '🦆', luot: 8, buoc: ['👀 Nhìn con vật', '✋ Kéo vào đúng ô', '⭐ Nhận sao'] },
    hoaNoTrenCay:      { ten: 'Hoa Nở Trên Cây', icon: '🌸', luot: 1, choLuotDangDo: 180, buoc: ['👆 Chạm nụ hoa', '💧 Kéo nước, nắng, phân bón vào gốc', '🍎 Xem cây ra trái'] }
  }
};
