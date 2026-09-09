"use client";

import { useEffect, useState } from "react";

import { fetchHistory, formatWhen, type HistoryPayload } from "./save-actions";

/**
 * Bảng "bản trước" — 5 bản đã xuất bản gần nhất của trang, kèm vài commit gần nhất của
 * `categories.json`.
 *
 * Hai danh sách chứ không phải một, vì chúng trả lời hai câu hỏi khác nhau. Danh sách phiên bản trả
 * lời "quay lại được tới đâu"; danh sách commit trả lời "lần lưu vừa rồi có thật sự vào git không"
 * — thứ mà nếu không hiện ở đây thì phải mở terminal trên máy chủ mới biết, và cũng là thứ hay hỏng
 * âm thầm nhất (máy chủ chưa đặt danh tính git, thư mục không phải kho git).
 *
 * Danh sách được nạp khi mở bảng, không phải khi mở trang: nó gọi `git log`, và không có lý do gì
 * chạy một tiến trình con cho mỗi lần mở trình sửa.
 */
export default function HistoryPanel({
  apiBase,
  onRestore,
  onClose,
  busy,
}: {
  /** Tiền tố endpoint của thứ đang sửa — xem `save-actions.ts`. */
  apiBase: string;
  onRestore: (index: number) => void;
  onClose: () => void;
  busy: boolean;
}) {
  const [data, setData] = useState<HistoryPayload | null>(null);

  useEffect(() => {
    let alive = true;
    fetchHistory(apiBase).then((payload) => {
      if (alive) setData(payload);
    });
    return () => {
      alive = false;
    };
  }, [apiBase]);

  return (
    <div className="adm-modal" role="dialog" aria-modal="true">
      <div className="adm-modal__box adm-modal__box--wide">
        <div className="adm-modal__head">
          <strong>Bản trước của trang này</strong>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Đóng
          </button>
        </div>

        {!data ? (
          <p className="adm-dim">Đang đọc lịch sử…</p>
        ) : data.versions.length === 0 ? (
          <p className="adm-dim">
            Chưa có bản nào được lưu lại. Mỗi lần xuất bản, nội dung đang công khai được cất vào đây
            trước khi bị ghi đè.
          </p>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Lưu lúc</th>
                <th>Người lưu</th>
                <th>Lý do</th>
                <th className="adm-num">Số khối</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.versions.map((version) => (
                <tr key={version.index}>
                  <td>{formatWhen(version.savedAt)}</td>
                  <td>{version.by}</td>
                  <td>{version.note}</td>
                  <td className="adm-num">{version.blocks}</td>
                  <td>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost"
                      disabled={busy}
                      onClick={() => onRestore(version.index)}
                    >
                      Khôi phục
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="adm-note" style={{ marginTop: 16 }}>
          Khôi phục đưa nội dung cũ vào <strong>bản nháp</strong>, không đăng thẳng lên trang. Xem
          lại trong khung xem trước rồi bấm Xuất bản nếu đúng ý.
        </div>

        {data && data.commits.length > 0 ? (
          <>
            <div className="adm-editor__colhead" style={{ marginTop: 18 }}>
              Commit gần nhất chạm vào dữ liệu trang
            </div>
            <ul className="adm-stack">
              {data.commits.map((commit) => (
                <li key={commit.hash}>
                  <code className="adm-code">{commit.hash}</code> · {formatWhen(commit.at)} ·{" "}
                  {commit.subject}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
