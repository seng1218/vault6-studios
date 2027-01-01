/**
 * Who a try is counted against. One home or phone line owns a whole block of IPv6 addresses (the first four groups)
 * and can switch between them at will, so the block counts as one visitor.
 */
export function visitorOf(ip: string | null): string {
  if (!ip) return "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [], end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}
