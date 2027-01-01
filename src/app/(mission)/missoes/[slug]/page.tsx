import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Diagram } from "@/components/diagrams";
import { VisualDiagram } from "@/components/diagrams/visual";
import { MissionPlayer } from "@/components/mission/mission-player";
import { TermDetails } from "@/components/mission/term-details";
import { getAllMissions, getMission, getNextMission } from "@/lib/content";

// Missions are static content: every mission page is generated at build time.
export function generateStaticParams() {
  return getAllMissions().map((mission) => ({ slug: mission.slug }));
}

export async function generateMetadata({ params }: PageProps<"/missoes/[slug]">): Promise<Metadata> {
  const mission = getMission((await params).slug);
  return { title: mission ? `${mission.term.term} | Rumo ao TI` : "Missão | Rumo ao TI" };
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
