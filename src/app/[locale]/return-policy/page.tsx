import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function ReturnPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Return & Refund Policy" : "রিটার্ন ও রিফান্ড পলিসি"}
      sections={[
        {
          heading: en ? "Delivery-Time Check" : "ডেলিভারির সময় চেক",
          body: en
            ? "Customers are encouraged to check the product in front of the delivery rider. If any defect is found, contact +8801614485883 immediately."
            : "ডেলিভারিম্যানের সামনে পণ্য চেক করে নেওয়ার অনুরোধ করা হচ্ছে। কোনো সমস্যা পেলে সাথে সাথে +8801614485883 নম্বরে যোগাযোগ করুন।",
        },
      ]}
    />
  );
}
