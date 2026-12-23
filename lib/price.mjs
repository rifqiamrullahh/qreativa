export function quote(p, n) {
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n < Number(p.moq || 1) ||
    p.mode === "Hubungi kami"
  )
    return null;
  const tiers = (p.tiers || "")
    .split("\n")
    .map((t) => t.split(":").map(Number))
    .filter(([q, v]) => q > 0 && v > 0 && q <= n)
    .sort((a, b) => b[0] - a[0]);
  return tiers[0]?.[1] || Number(p.price) || null;
}
