import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/diagrams";
import { VisualDiagram } from "@/components/diagrams/visual";
import { MissionPlayer } from "@/components/mission/mission-player";
import { TermDetails } from "@/components/mission/term-details";
import { getAllMissions, getMission, getNextMission, type Mission } from "@/lib/content";
import { getPosition } from "@/lib/progress";
import { getUser } from "@/lib/session";
import { maxXpBeforeBoss } from "@/lib/xp";

// The mission is static and generated at build time. Only the saved position is streamed in.
export function generateStaticParams() {
  return getAllMissions().map((mission) => ({ slug: mission.slug }));
}

export async function generateMetadata({ params }: PageProps<"/missoes/[slug]">): Promise<Metadata> {
  const mission = getMission((await params).slug);
  return { title: mission ? `${mission.term.term} | Rumo ao TI` : "Missão | Rumo ao TI" };
}

async function loadPosition(mission: Mission) {
  const user = await getUser();
  return user ? getPosition(user.id, mission.slug, maxXpBeforeBoss(mission.quiz.items.length)) : null;
}

export default async function MissionPage({ params }: PageProps<"/missoes/[slug]">) {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) notFound();
  const next = getNextMission(slug);

  return (
    <MissionPlayer
      key={slug}
      mission={mission}
      slug={slug}
      saved={loadPosition(mission)}
      nextHref={next ? `/missoes/${next.slug}` : null}
      diagram={
        mission.term.diagram ? (
          <Diagram id={mission.term.diagram} />
        ) : mission.term.visual ? (
          <VisualDiagram visual={mission.term.visual} />
        ) : null
      }
      details={<TermDetails term={mission.term} />}
    />
  );
}
