import Image from "next/image";

export function BrandLogo({
  sizeClass = "h-10 w-10",
  showWordmark = false,
}: {
  sizeClass?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-accent/60 bg-background shadow-sm ring-1 ring-primary/20 transition-all hover:shadow-md hover:ring-accent dark:bg-surface ${sizeClass}`}
      >
        <Image
          src="/logos/logo-light.png"
          alt="AS-SAFI"
          width={40}
          height={40}
          className="block h-full w-full object-cover dark:hidden"
          priority
        />
        <Image
          src="/logos/logo-dark.png"
          alt="AS-SAFI"
          width={40}
          height={40}
          className="hidden h-full w-full object-cover dark:block"
          priority
        />
      </span>
      {showWordmark && (
        <span className="hidden flex-col leading-none sm:flex">
          <span className="text-base font-bold tracking-[0.18em] text-foreground">
            AS-SAFI
          </span>
          <span className="mt-0.5 text-[9px] font-semibold tracking-[0.22em] text-accent uppercase">
            Premium Collection
          </span>
        </span>
      )}
    </span>
  );
}
