/** The bag, large, as a sharp still. */
export function Spin({ slug, name }: { slug: string; name: string }) {
  return (
    <div className="spin">
      <img src={`/images/bags/${slug}.webp`} alt={`The ${name} bag`} width={1000} height={1500} fetchPriority="high" />
    </div>
  );
}
