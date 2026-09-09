/**
 * Giới hạn số lần đăng nhập sai của `/admin`.
 *
 * Chỉ có **một** tài khoản vận hành, nên tên đăng nhập coi như đã biết và toàn bộ sức chống đỡ nằm
 * ở mật khẩu. `scrypt` đã làm mỗi lần thử tốn khoảng một phần mười giây, nhưng đó là hàng rào cho
 * người đoán bằng tay; một script chạy song song vẫn thử được vài nghìn mật khẩu mỗi giờ, và không
 * để lại dấu vết nào ngoài mấy dòng log của Render.
 *
 * **Đếm trong bộ nhớ, có chủ ý.** Site chạy một tiến trình trên Render; thêm Redis chỉ để đếm số
 * lần gõ sai của một người là đổi một phụ thuộc hạ tầng lấy một thứ mà khởi động lại tiến trình sẽ
 * xoá. Cái giá phải trả được ghi rõ ở đây để người sau không tưởng nhầm là nó mạnh hơn thực tế: một
 * lần deploy đặt lại toàn bộ bộ đếm.
 *
 * **Khoá theo IP, không có bộ đếm toàn cục.** Một bộ đếm chung sẽ chặn được cả kẻ tấn công đổi IP
 * liên tục, nhưng nó cũng biến "gõ sai mật khẩu 30 lần từ bất kỳ đâu" thành "người biên tập không
 * đăng nhập được nữa" — bất kỳ ai trên Internet cũng khoá được cửa nhà mình. Với một tài khoản duy
 * nhất và một mật khẩu đủ mạnh thì đổi như vậy là lỗ, nên ở đây chọn: chặn theo IP, và ghi một
 * dòng nhật ký mỗi lần có IP bị khoá để chuyện "có người đang dò mật khẩu" là thứ đọc được chứ
 * không phải đoán.
 */

/** Số lần sai liên tiếp trước khi khoá. Đủ rộng cho người gõ nhầm, đủ chặt cho script dò. */
export const MAX_FAILURES = 5;

/** Sai rời rạc trong khoảng này mới được cộng dồn; im lặng lâu hơn thì bộ đếm về 0. */
export const WINDOW_MS = 15 * 60 * 1000;

/** Khoá bao lâu sau lần sai thứ `MAX_FAILURES`. */
export const LOCK_MS = 15 * 60 * 1000;

/**
 * Trần số IP nhớ cùng lúc. Không phải để tiết kiệm bộ nhớ mà để phép đếm này không tự trở thành
 * cách làm cạn bộ nhớ máy chủ: kẻ tấn công đổi IP mỗi yêu cầu sẽ tạo một khoá mới mỗi lần.
 */
const MAX_TRACKED = 4096;

type Attempt = { failures: number; firstAt: number; lockedUntil: number };

const attempts = new Map<string, Attempt>();

/** Lần sai này còn thuộc cùng một chuỗi với lần sai trước không. */
function isFresh(attempt: Attempt, now: number): boolean {
  return now - attempt.firstAt <= WINDOW_MS;
}

/**
 * IP của người gọi, lấy từ `x-forwarded-for`.
 *
 * Lấy phần tử **cuối**, không phải phần tử đầu. Proxy nối thêm vào cuối, nên phần tử cuối là địa
 * chỉ mà biên của Render thật sự nhận kết nối; phần tử đầu là thứ chính người gọi gửi lên và bịa
 * được — dùng nó thì kẻ tấn công chỉ cần đổi một header là thoát khỏi mọi giới hạn.
 */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/** Bỏ các bản ghi đã hết hạn, và cắt bớt nếu bảng phình quá trần. */
function prune(now: number): void {
  for (const [key, attempt] of attempts) {
    if (attempt.lockedUntil <= now && now - attempt.firstAt > WINDOW_MS) attempts.delete(key);
  }
  if (attempts.size <= MAX_TRACKED) return;
  // `Map` giữ thứ tự chèn, nên phần tử đầu là bản ghi cũ nhất.
  const excess = attempts.size - MAX_TRACKED;
  let removed = 0;
  for (const key of attempts.keys()) {
    if (removed >= excess) break;
    attempts.delete(key);
    removed += 1;
  }
}

export type RateVerdict = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/** Người này còn được thử không. Gọi **trước** khi kiểm mật khẩu, để không tốn một lần `scrypt`. */
export function checkLoginAllowed(key: string, now = Date.now()): RateVerdict {
  prune(now);
  const attempt = attempts.get(key);
  if (!attempt || attempt.lockedUntil <= now) return { allowed: true };
  return { allowed: false, retryAfterSeconds: Math.ceil((attempt.lockedUntil - now) / 1000) };
}

/**
 * Ghi nhận một lần sai. Trả về `true` **đúng một lần**, ở lần sai làm khoá cửa — nơi gọi dùng đúng
 * dấu hiệu đó để ghi một dòng nhật ký, chứ không ghi mỗi lần gõ sai: nhật ký nằm trong `src/data`
 * và được commit, nên một dòng cho mỗi lần thử là một cách để người lạ làm phình repo.
 */
export function recordLoginFailure(key: string, now = Date.now()): boolean {
  prune(now);
  const existing = attempts.get(key);

  // Hết cửa sổ (hoặc vừa hết hạn khoá) thì đếm lại từ đầu.
  const attempt =
    existing && isFresh(existing, now)
      ? existing
      : { failures: 0, firstAt: now, lockedUntil: 0 };

  attempt.failures += 1;
  attempts.set(key, attempt);

  if (attempt.failures < MAX_FAILURES || attempt.lockedUntil > now) return false;

  attempt.lockedUntil = now + LOCK_MS;
  // Bộ đếm về 0 cùng lúc với khoá: hết hạn khoá là được thử lại đủ `MAX_FAILURES` lần, chứ không
  // phải mỗi lần sai tiếp theo lại bị khoá thêm 15 phút.
  attempt.failures = 0;
  attempt.firstAt = now;
  return true;
}

/** Đăng nhập được thì xoá sạch dấu vết của IP đó. */
export function recordLoginSuccess(key: string): void {
  attempts.delete(key);
}

/** Chỉ dùng cho phép thử: đặt lại toàn bộ bộ đếm. */
export function resetLoginRateLimit(): void {
  attempts.clear();
}
