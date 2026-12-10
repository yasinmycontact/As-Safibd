import { useTranslations } from "next-intl";

export function AnnouncementBar({ customText }: { customText?: string }) {
  const t = useTranslations("announcement");

  return (
    <div className="bg-primary px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
      {customText || t("text")}
    </div>
  );
}
