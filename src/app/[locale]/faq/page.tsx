import { asc, eq } from "drizzle-orm";
import { db } from "@/database/index";
import { faqs } from "@/database/schema/index";
import BrandPageView from "@/frontend/pages/BrandPageView";

export const dynamic = "force-dynamic";

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  const rows = await db
    .select()
    .from(faqs)
    .where(eq(faqs.isActive, true))
    .orderBy(asc(faqs.sortOrder));

  return (
    <BrandPageView
      title={en ? "Frequently Asked Questions" : "সাধারণ জিজ্ঞাসা (FAQ)"}
      sections={rows.map((f) => ({
        heading: en ? f.questionEn : f.questionBn,
        body: en ? f.answerEn : f.answerBn,
      }))}
    />
  );
}
