import AccountView from "@/frontend/pages/AccountView";

export default async function OrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <AccountView locale={locale} />;
}
