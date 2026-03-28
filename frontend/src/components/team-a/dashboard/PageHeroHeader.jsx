/**
 * Full-width hero strip: breadcrumb, icon + title + subtitle, optional right slot.
 * Decorative soft blobs top-right; bottom border separates from content.
 */
export default function PageHeroHeader({
  breadcrumb,
  title,
  subtitle,
  icon: Icon,
  rightSlot,
  maxWidthClass = "max-w-7xl",
}) {
  return (
    <div className="relative overflow-hidden border-b border-gray-100 bg-white px-6 py-8 sm:px-8">
      <div
        className="pointer-events-none absolute -right-24 -top-32 h-[22rem] w-[22rem] rounded-full bg-indigo-100/50 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-8 top-4 h-40 w-40 rounded-full bg-violet-200/35"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-40 top-24 h-16 w-16 rounded-full bg-primary-100/60"
        aria-hidden
      />

      <div className={`relative z-10 mx-auto ${maxWidthClass}`}>
        {breadcrumb ? (
          <div className="mb-4 text-xs font-medium">{breadcrumb}</div>
        ) : null}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 shadow-md shadow-indigo-500/20">
              {Icon ? (
                <Icon
                  className="h-6 w-6 text-white"
                  strokeWidth={1.75}
                  aria-hidden
                />
              ) : null}
            </div>
            <div className="min-w-0 pt-0.5">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-sm text-gray-400">{subtitle}</p>
              ) : null}
            </div>
          </div>

          {rightSlot ? (
            <div className="shrink-0 sm:ml-4 sm:self-center">{rightSlot}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
