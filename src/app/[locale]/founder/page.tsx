import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function FounderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Meet Our Founder" : "প্রতিষ্ঠাতা পরিচিতি"}
      subtitle={en ? "Founder & Entrepreneur — AS-SAFI" : "প্রতিষ্ঠাতা ও উদ্যোক্তা — AS-SAFI"}
      sections={[
        {
          heading: en ? "Vision Behind AS-SAFI" : "AS-SAFI গড়ার লক্ষ্য",
          body: en
            ? "Built to make authentic, dignified Islamic lifestyle products accessible nationwide with honest Cash on Delivery service."
            : "সারা বাংলাদেশের মানুষের কাছে সুলভ মূল্যে মানসম্মত ও রুচিশীল ইসলামিক লাইফস্টাইল পণ্য পৌঁছে দেওয়ার লক্ষ্য নিয়ে AS-SAFI-এর যাত্রা।",
        },
        {
          heading: en ? "Direct Contact" : "সরাসরি যোগাযোগ",
          body: "+8801614485883 • jubojubayer34@gmail.com",
        },
      ]}
    />
  );
}
