import LoginForm from "./LoginForm";

/**
 * Outside the `(shell)` group, so it renders bare — no sidebar, nothing that assumes a session.
 * `proxy.ts` sends an authenticated visitor straight to `/admin` instead of showing this.
 */
export default function AdminLoginPage() {
  return (
    <div className="adm-login">
      <div className="adm-login__box">
        {/*
          Logo dùng thẳng thẻ `img` chứ không qua `next/image`: ảnh cố định, kích thước cố định, và
          màn hình này là thứ đầu tiên người dùng thấy khi chưa có phiên — thêm một lớp tối ưu ở đây
          chỉ đổi lấy độ trễ, không đổi lấy gì cả.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="adm-login__logo" src="/assets/ui/logo-kienmoc.webp" alt="Kiến Mộc Design" />
        <h1 className="adm-login__brand">Kiến Mộc Design</h1>
        <p className="adm-login__sub">Đăng nhập để quản trị nội dung</p>
        <LoginForm />
      </div>
    </div>
  );
}
