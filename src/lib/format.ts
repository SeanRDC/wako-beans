const whole = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 });

export const formatPeso = (amount: number) => `₱${whole.format(amount)}`;

export const formatNumber = (n: number) => whole.format(Math.round(n));
