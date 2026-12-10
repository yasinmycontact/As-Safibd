import BrandPageView from "@/frontend/pages/BrandPageView";

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const en = locale === "en";
  return (
    <BrandPageView
      title={en ? "Terms & Conditions" : "শর্তাবলি"}
      sections={[
        {
          heading: en ? "Order Confirmation" : "অর্ডার কনফার্মেশন",
          body: en
            ? "All Cash on Delivery orders are verified by our team before courier dispatch."
            : "সবগুলো ক্যাশ অন ডেলিভারি অর্ডার কুরিয়ারে পাঠানোর আগে আমাদের টিম কর্তৃক যাচাই করা হয়।",
        },
      ]}
    />
  );
}
