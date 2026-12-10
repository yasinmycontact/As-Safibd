import {
  getAnnouncementText,
  getLiveStorefrontProducts,
} from "@/backend/services/catalog";
import StorefrontIndex from "@/frontend/index";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [liveProducts, announcement] = await Promise.all([
    getLiveStorefrontProducts(),
    getAnnouncementText(),
  ]);

  const announcementText = announcement
    ? locale === "en"
      ? announcement.en
      : announcement.bn
    : undefined;

  return (
    <StorefrontIndex
      liveProducts={liveProducts}
      announcementText={announcementText}
    />
  );
}
