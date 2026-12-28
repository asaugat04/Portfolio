/** A drawing of the mountain. It holds the place, blurred, until the 3D one is ready, and turns sharp if that never happens. */
export function MountainMark() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true" className="size-full">
      <circle cx="282" cy="78" r="24" className="fill-brand dark:hidden" />
      <circle cx="132" cy="70" r="18" className="hidden fill-[#f4f4f4] dark:block" />
      <path d="M52 236 132 126l34 40 34-86 62 78 20-22 66 100Z" className="fill-[#5c5c5c]" />
      <path d="m200 80-24 60 16 10 12-9 16 14 13-19Z" className="fill-[#dcdcdc]" />
      <ellipse cx="200" cy="236" rx="152" ry="30" className="fill-[#474747]" />
      <path d="M106 232c50 14 120 10 132-12s-68-20-62-40 44-8 40-32-10-30-16-66" fill="none" stroke="var(--brand)" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 9" />
    </svg>
  );
}
