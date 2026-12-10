import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Privacy Policy" : "প্রাইভেসি পলিসি"}
      sections={[
        {
          heading: en ? "Data Protection" : "তথ্য সুরক্ষা",
          body: en
            ? "Your name, phone number, and delivery address are used strictly to process orders and coordinate delivery with Steadfast Courier."
            : "আপনার নাম, মোবাইল নম্বর এবং ঠিকানা শুধুমাত্র অর্ডার প্রক্রিয়াকরণ ও Steadfast কুরিয়ারের মাধ্যমে ডেলিভারির কাজে ব্যবহৃত হয়।",
        },
      ]}
    />
  );
}
