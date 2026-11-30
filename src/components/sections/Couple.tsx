"use client";

import { FlipReveal } from "@/components/motion/FlipReveal";
import { OrnateFrame } from "@/components/motion/OrnateFrame";
import { BungaTanjungIcon, InstagramIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { useWedding } from "@/context/WeddingContext";
import type { SocialLink } from "@/config/wedding.config";

function Person({
  role,
  photo,
  video,
  nickname,
  fullName,
  parents,
  social,
  caseClass,
  align,
}: {
  role: string;
  photo: string;
  video: string;
  nickname: string;
  fullName: string;
  parents: string;
  social: SocialLink;
  caseClass: string;
  align: "left" | "right";
}) {
  return (
    <div className="flex flex-col items-center text-center">
      {/* Potret di bingkai oval emas bermahkota; buket bunga di kiri (pria) / kanan (wanita).
          Mula-mula terlihat sisi belakangnya (beludru merah berinisial emas), lalu berbalik ke kanan. */}
      <FlipReveal
        className="mt-2 w-[68%] max-w-[16.5rem]"
        back={
          <OrnateFrame frame="ovalFloral" mirror={align === "right"} fill="bg-[radial-gradient(ellipse_at_50%_40%,#8a3a36_0%,#5a1d1a_70%)]" className="w-full">
            <div className="flex size-full flex-col items-center justify-center gap-[2cqw]">
              <span className="t-script leading-none text-gold" style={{ fontSize: "46cqw" }}>{nickname.charAt(0)}</span>
              <BungaTanjungIcon className="size-[12cqw] opacity-80" />
            </div>
          </OrnateFrame>
        }
      >
        <OrnateFrame frame="ovalFloral" photo={photo} video={video} alt={fullName} mirror={align === "right"} className="w-full" />
      </FlipReveal>
      <Reveal className="mt-6">
        <p className="t-eyebrow text-gold">{role}</p>
      </Reveal>
      <h3 className={`t-h1 mt-2 text-ink ${caseClass}`}>
        <Reveal mask>{nickname}</Reveal>
      </h3>
      <Reveal delay={0.1}>
        <p className="t-h3 mt-1 font-medium text-ink">{fullName}</p>
        <p className="t-body mx-auto mt-2 max-w-[17rem] text-ink2">{parents}</p>
        {social.handle && (
        <a
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost mt-4 !px-4 !py-2 normal-case tracking-normal"
        >
          <InstagramIcon className="size-4" />
          <span className="t-small font-medium normal-case tracking-normal">{social.handle}</span>
        </a>
        )}
      </Reveal>
    </div>
  );
}

export function Couple() {
  const { config } = useWedding();
  return (
    <section id="couple" className="relative px-6 py-24">
      <div className="text-center">
        <Reveal>
          <p className="t-serif-italic text-xl text-gold">{config.greeting}</p>
        </Reveal>
        <h2 className="t-h1 mx-auto mt-4 max-w-xs text-ink">
          <Reveal mask>{config.coupleHeadline}</Reveal>
        </h2>
        <Reveal delay={0.1}>
          <p className="t-body mx-auto mt-4 max-w-sm text-ink2">{config.introText}</p>
        </Reveal>
      </div>

      <div className="mt-16 space-y-16">
        <Person
          role="The Groom"
          photo={config.photos.groom}
          video={config.coupleVideos.groom}
          nickname={config.groomNickname}
          fullName={config.groomFullName}
          parents={config.groomParents}
          social={config.groomSocial}
          caseClass="case-groom"
          align="left"
        />
        <div className="flex items-center justify-center gap-3" aria-hidden>
          <span className="hairline w-14" />
          <BungaTanjungIcon className="size-4 opacity-80" />
          <span className="t-script px-1 text-[calc(2.8rem*var(--heading-scale))] text-gold">&amp;</span>
          <BungaTanjungIcon className="size-4 opacity-80" />
          <span className="hairline w-14" />
        </div>
        <Person
          role="The Bride"
          photo={config.photos.bride}
          video={config.coupleVideos.bride}
          nickname={config.brideNickname}
          fullName={config.brideFullName}
          parents={config.brideParents}
          social={config.brideSocial}
          caseClass="case-bride"
          align="right"
        />
      </div>
    </section>
  );
}
