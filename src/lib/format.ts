const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const count = new Intl.NumberFormat("en-US");

export function money(value: number) {
  return value > 0 && value < 0.01 ? "<$0.01" : cents.format(value);
}
export function headlineMoney(value: number) {
  return value < 100 ? money(value) : whole.format(value);
}
export function number(value: number) {
  return count.format(value);
}
