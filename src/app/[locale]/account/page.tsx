import AccountView from "@/frontend/pages/AccountView";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <AccountView locale={locale} />;
}
