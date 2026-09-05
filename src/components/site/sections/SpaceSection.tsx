export type SpaceSectionProps = {
  height?: string | number;
};

/**
 * Port of the original `SpaceSection.vue` — a bare vertical spacer. The SFC had no scoped
 * stylesheet and no scope id, so it renders a single unclassed `div` whose only styling is the
 * inline height, exactly as the compiled render function does.
 */
export default function SpaceSection({ height = 90 }: SpaceSectionProps) {
  return <div style={{ height: height + "px" }} />;
}
