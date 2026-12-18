export const roles = {
  ADMIN: "Quản trị viên",
  STAFF: "Nhân viên",
  STUDENT: "Sinh viên",
};
export const users = [
  ["Nguyễn Minh Anh", "24110318", "Công nghệ thông tin", "A1 · 302"],
  ["Trần Gia Huy", "24110286", "Kỹ thuật cơ khí", "B2 · 405"],
  ["Lê Ngọc Linh", "24110231", "Kinh tế", "A2 · 201"],
  ["Phạm Đức Minh", "24110912", "Điện – Điện tử", "B1 · 105"],
  ["Hoàng Thảo Vy", "24110402", "Ngoại ngữ", ""],
  ["Võ Thanh Phong", "24110036", "Công nghệ thông tin", "A2 · 204"],
  ["Đặng Nhật Nam", "24110955", "Kinh tế", "B2 · 203"],
  ["Bùi Hà My", "24110295", "Công nghệ thực phẩm", ""],
  ["Đỗ Quang Khải", "24110810", "Kỹ thuật cơ khí", "B1 · 401"],
  ["Trần Hoàng Duy", "", "", "", "ADMIN"],
  ["Võ Thanh Bình", "", "", "", "STAFF"],
].map(([name, code, faculty, room, role = "STUDENT"], i) => ({
  id: i + 1,
  name,
  code,
  faculty,
  room,
  role,
  email: (code || role.toLowerCase()) + "@sdms.test",
  phone: "09000000" + String(i + 1).padStart(2, "0"),
  locked: i === 7,
}));
