import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "About AS-SAFI" : "AS-SAFI সম্পর্কে"}
      subtitle={
        en
          ? "Premium Islamic & Traditional Lifestyle Brand in Bangladesh"
          : "বাংলাদেশের প্রিমিয়াম ইসলামিক ও ঐতিহ্যবাহী লাইফস্টাইল ব্র্যান্ড"
      }
      sections={[
        {
          heading: en ? "Our Story" : "আমাদের গল্প",
          body: en
            ? "AS-SAFI brings finely embroidered Islamic Caps and our signature Afghan Star Collection directly to customers across Bangladesh with uncompromising fabric quality."
            : "AS-SAFI সারাদেশের ক্রেতাদের জন্য নিয়ে এসেছে সেরা মানের এমব্রয়ডারি করা ইসলামিক টুপি ও এক্সক্লুসিভ আফগান স্টার কালেকশন।",
        },
        {
          heading: en ? "Quality Promise" : "মানের নিশ্চয়তা",
          body: en
            ? "Every cap is inspected for stitching, comfort, and finish before dispatch via Steadfast Courier."
            : "প্রতিটি পণ্য Steadfast কুরিয়ারে পাঠানোর আগে সেলাই ও মান হাতে যাচাই করা হয়।",
        },
      ]}
    />
  );
}
