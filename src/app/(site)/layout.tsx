import "../globals.css";

import ContentProvider from "@/components/site/ContentProvider";
import MainLayout from "@/components/site/layout/MainLayout";
import { getClientContent } from "@/lib/content-store";

/**
 * The public clone's chrome. Sits in a route group so the URLs are unchanged (`(site)` contributes
 * no path segment) while `/admin`, which lives outside the group, gets neither the vendored
 * stylesheet nor the site header/footer.
 *
 * Reading the snapshot here is what feeds `ContentProvider`: the header menu, the footer contact
 * lines and the project filter are client components that used to import the JSON statically.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ContentProvider value={await getClientContent()}>
      <MainLayout>{children}</MainLayout>
    </ContentProvider>
  );
}
