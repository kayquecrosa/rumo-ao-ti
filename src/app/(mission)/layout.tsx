import { ActivityTracker } from "@/components/activity-tracker";

/** Missions use the full screen, without the main navigation. */
export default function MissionLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ActivityTracker />
      {children}
    </>
  );
}
