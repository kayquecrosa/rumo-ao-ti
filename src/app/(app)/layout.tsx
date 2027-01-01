import { ActivityTracker } from "@/components/activity-tracker";
import { AppNav } from "@/components/app-nav";

/** Layout for the private pages: adds the main navigation on top and counts study time. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ActivityTracker />
      <AppNav />
      {children}
    </>
  );
}
