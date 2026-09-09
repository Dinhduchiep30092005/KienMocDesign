import type { BodyBlock } from "@/lib/types";

import BannerImageBase from "./sections/BannerImageBase";
import BannerOverlay from "./sections/BannerOverlay";
import BaseCoverflowShowcase from "./sections/BaseCoverflowShowcase";
import BaseImageSwiper from "./sections/BaseImageSwiper";
import ContactMapSection from "./sections/ContactMapSection";
import ContactSection from "./sections/ContactSection";
import GallerySlider from "./sections/GallerySlider";
import ImageContentSection from "./sections/ImageContentSection";
import IntroSection from "./sections/IntroSection";
import ListProject from "./sections/ListProject";
import MapSection from "./sections/MapSection";
import NewsFeature from "./sections/NewsFeature";
import NewsList from "./sections/NewsList";
import ProjectDetailSection from "./sections/ProjectDetailSection";
import ProjectFilter from "./sections/ProjectFilter";
import ProjectSearch from "./sections/ProjectSearch";
import SpaceSection from "./sections/SpaceSection";
import StrengthsSection from "./sections/StrengthsSection";
import TeamArchitect from "./sections/TeamArchitect";
import VideoFeatureSlider from "./sections/VideoFeatureSlider";
import VideoList from "./sections/VideoList";

/**
 * Port of DynamicPage: every page on nutdesign.vn is an ordered list of CMS "body" blocks, each a
 * `{ name, props }` pair naming one section component. This registry is the same mapping the
 * original does with Vue's dynamic `<component :is>`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGISTRY: Record<string, React.ComponentType<any>> = {
  BannerImageBase,
  BannerOverlay,
  BaseCoverflowShowcase,
  BaseImageSwiper,
  ContactMapSection,
  ContactSection,
  GallerySlider,
  ImageContentSection,
  IntroSection,
  ListProject,
  MapSection,
  NewsFeature,
  NewsList,
  ProjectDetailSection,
  ProjectFilter,
  ProjectSearch,
  SpaceSection,
  StrengthsSection,
  TeamArchitect,
  VideoFeatureSlider,
  VideoList,
};

export default function DynamicRenderer({ body }: { body: BodyBlock[] }) {
  return (
    <div className="content-page relative overflow-hidden">
      {body.map((block, index) => {
        const Component = REGISTRY[block.name];
        if (!Component) return null;
        // Khối bị ẩn từ admin: còn trong file, không ra trang. Dữ liệu CMS gốc không có khoá này,
        // nên với nội dung hiện tại nhánh này không bao giờ chạy và HTML không đổi.
        if (block.hidden) return null;
        return <Component key={block.name + "-" + index} {...block.props} />;
      })}
    </div>
  );
}
