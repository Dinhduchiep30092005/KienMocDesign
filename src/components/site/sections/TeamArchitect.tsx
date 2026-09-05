"use client";

import QImg from "@/components/site/quasar/QImg";
import { useIntersectAnimate } from "@/components/site/IntersectAnimate";

/**
 * Port of the original `TeamArchitect.vue` — scope id `data-v-81456526`, confirmed in the shipped
 * bundle as `dI = De(uI, [["__scopeId", "data-v-81456526"]])` right after `__name:"TeamArchitect"`.
 *
 * The two-column band on `/doi-ngu-kien-truc-su`: a title + rich-text column on the left
 * (`v-intersect-animate` `fadeInLeft`) and a 2-up grid of architect cards on the right
 * (`fadeInRight`). Both directives sit on the same elements as in the source.
 *
 * The card image is bound straight to `team.backgroundImg` in the original, with no fallback, even
 * though the component's own `teams` default uses `/assets/defaultNoImage_User-BrZyQq4C.png`. The
 * live CMS payload sends `backgroundImg: null`, which in Quasar's QImg renders an empty frame; the
 * clone substitutes that same declared default so the frame is not a broken `<img>`.
 *
 * All styling comes from the vendored `src/styles/site.css`; this file adds no CSS.
 */

const V = "data-v-81456526";

/** `xo` in the bundle — the component's own default avatar. */
const DEFAULT_NO_IMAGE_USER = "/assets/defaultNoImage_User-BrZyQq4C.png";

export type TeamArchitectMember = {
  backgroundImg?: string | null;
  name?: string;
  subName?: string;
  slug?: string | null;
};

export type TeamArchitectProps = {
  title?: string;
  content?: string | null;
  teams?: TeamArchitectMember[];
};

const DEFAULT_TEAMS: TeamArchitectMember[] = [
  { backgroundImg: DEFAULT_NO_IMAGE_USER, name: "KTS. Nguyễn Văn A ", subName: "Tổng giám đốc", slug: null },
  { backgroundImg: DEFAULT_NO_IMAGE_USER, name: "KTS. Nguyễn Văn B", subName: "Giám đốc thiết kế", slug: null },
  { backgroundImg: DEFAULT_NO_IMAGE_USER, name: "KTS. Nguyễn Văn C", subName: "Tổng giám đốc", slug: null },
  { backgroundImg: DEFAULT_NO_IMAGE_USER, name: "KTS. Nguyễn Văn D", subName: "Giám đốc thiết kế", slug: null },
];

export default function TeamArchitect({
  title = "Tiêu đề",
  content = null,
  teams = DEFAULT_TEAMS,
}: TeamArchitectProps) {
  const contentRef = useIntersectAnimate<HTMLDivElement>("fadeInLeft");
  const teamsRef = useIntersectAnimate<HTMLDivElement>("fadeInRight");

  return (
    <section {...{ [V]: "" }} className="team-architect overflow-hidden">
      <div {...{ [V]: "" }} className="container">
        <div {...{ [V]: "" }} className="layout">
          <div {...{ [V]: "" }} ref={contentRef} className="content">
            <h2 {...{ [V]: "" }} className="title text-weight-600 text-uppercase">
              {title}
            </h2>
            <div
              {...{ [V]: "" }}
              className="desc"
              dangerouslySetInnerHTML={{ __html: content ?? "" }}
            />
          </div>
          <div {...{ [V]: "" }} ref={teamsRef} className="teams">
            {teams.map((team, index) => (
              <a
                {...{ [V]: "" }}
                key={index}
                className="team-card text-underline-none text-black"
                href={team.slug ?? undefined}
              >
                <QImg
                  src={team.backgroundImg || DEFAULT_NO_IMAGE_USER}
                  alt={"Ảnh KTS " + team.name}
                  className="image"
                  data-v={V}
                />
                <div {...{ [V]: "" }} className="info text-weight-600">
                  <div {...{ [V]: "" }} className="name font-size-18 text-uppercase">
                    {team.name}
                  </div>
                  <div {...{ [V]: "" }} className="sub">
                    {team.subName}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
