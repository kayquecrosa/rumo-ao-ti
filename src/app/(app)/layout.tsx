import { AppNav } from "@/components/app-nav";

/** Layout for the private pages: adds the main navigation on top. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppNav />
      {children}
    </>
  );
}
