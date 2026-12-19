export function fmtKD(n) {
  return Number(n).toLocaleString("en-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}
