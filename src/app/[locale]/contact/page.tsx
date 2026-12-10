import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Contact Us" : "যোগাযোগ করুন"}
      subtitle={en ? "We are here to help you" : "যেকোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন"}
      sections={[
        {
          heading: en ? "Phone & WhatsApp" : "ফোন ও হোয়াটসঅ্যাপ",
          body: "+8801614485883 (সকাল ১০টা - রাত ১০টা)",
        },
        {
          heading: en ? "Email" : "ইমেইল",
          body: "jubojubayer34@gmail.com",
        },
        {
          heading: en ? "Location" : "ঠিকানা",
          body: en ? "Dhaka, Bangladesh" : "ঢাকা, বাংলাদেশ",
        },
      ]}
    />
  );
}
