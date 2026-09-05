import QBtn from "@/components/site/quasar/QBtn";
import QIcon from "@/components/site/quasar/QIcon";

/**
 * Port of the original ErrorNotFound view. It is reached by links the clone does not cover — the
 * project and news *detail* pages, which were outside the requested scope.
 */
export default function NotFound() {
  return (
    <div className="content-page relative overflow-hidden">
      <div className="bg-white text-center q-pa-md">
        <div>
          <div className="relative-position">
            <div style={{ fontSize: "20vh" }} className="text-grey-3">
              404
            </div>
            <h1 className="text-uppercase cl-family-title font-size-20 absolute-center">
              Xin lỗi! Trang bạn truy cập không đúng
            </h1>
          </div>
          <QBtn
            design="unelevated"
            internal
            href="/"
            className="q-mt-xl btn-dark bg-black text-white"
          >
            <QIcon name="keyboard_double_arrow_left" className="on-left" />
            <span className="block">Quay lại trang chủ</span>
          </QBtn>
        </div>
      </div>
    </div>
  );
}
