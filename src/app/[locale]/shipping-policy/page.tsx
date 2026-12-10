import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function ShippingPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Shipping Policy" : "শিপিং ও ডেলিভারি পলিসি"}
      sections={[
        {
          heading: en ? "Courier & Charges" : "কুরিয়ার ও ডেলিভারি চার্জ",
          body: en
            ? "We deliver nationwide via Steadfast Courier. Standard delivery charge: Inside Dhaka ৳70, Outside Dhaka ৳130."
            : "Steadfast কুরিয়ারের মাধ্যমে সারা বাংলাদেশে ডেলিভারি করা হয়। ঢাকার ভেতরে ৳৭০ এবং ঢাকার বাইরে ৳১৩০।",
        },
      ]}
    />
  );
}
