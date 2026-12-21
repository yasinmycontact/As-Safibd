import { asc, eq } from "drizzle-orm";
import { db } from "@/database/index";
import { faqs } from "@/database/schema/index";
import BrandPageView from "@/frontend/pages/BrandPageView";

export const dynamic = "force-dynamic";

const DEFAULT_FAQS = [
  {
    questionBn: "ডেলিভারি হতে কতদিন সময় লাগে?",
    questionEn: "How long does delivery take?",
    answerBn:
      "ঢাকার ভেতরে ১-২ দিন এবং ঢাকার বাইরে সারা বাংলাদেশে ২-৪ কর্মদিবসের মধ্যে Steadfast কুরিয়ারে ডেলিভারি করা হয়।",
    answerEn:
      "1-2 days inside Dhaka and 2-4 business days across Bangladesh via Steadfast Courier.",
  },
  {
    questionBn: "ক্যাশ অন ডেলিভারি (COD) সুবিধা কি আছে?",
    questionEn: "Is Cash on Delivery available?",
    answerBn:
      "জ্বি, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। পণ্য হাতে পেয়ে ডেলিভারিম্যানের কাছে মূল্য পরিশোধ করতে পারবেন।",
    answerEn:
      "Yes! Cash on Delivery is available nationwide across Bangladesh.",
  },
  {
    questionBn: "২টি ক্যাপ বান্ডেল অফারটি কীভাবে কাজ করে?",
    questionEn: "How does the 2-Cap Bundle offer work?",
    answerBn:
      "যেকোনো ২টি ক্যাপ একসাথে অর্ডার করলে নিয়মিত ৳৪০০-এর বদলে মাত্র ৳৩০০ পড়বে, এবং অতিরিক্ত প্রতিটি ক্যাপ ৳১৫০।",
    answerEn:
      "Any 2 caps cost ৳300 instead of ৳400, and each additional cap is only ৳150.",
  },
];

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";

  let rows = DEFAULT_FAQS;
  try {
    const dbRows = await db
      .select()
      .from(faqs)
      .where(eq(faqs.isActive, true))
      .orderBy(asc(faqs.sortOrder));
    if (dbRows.length > 0) {
      rows = dbRows;
    }
  } catch {
    // Fallback when DB is not yet provisioned
  }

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
