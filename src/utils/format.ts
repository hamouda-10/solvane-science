export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}

export function generateOrderNumber(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `SLV-${num}`;
}

export function generateFawryReference(): string {
  const part1 = Math.floor(700 + Math.random() * 299);
  const part2 = Math.floor(1000 + Math.random() * 8999);
  const part3 = Math.floor(100 + Math.random() * 899);
  return `${part1}${part2}${part3}`;
}
