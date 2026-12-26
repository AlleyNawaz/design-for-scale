export function runCheckoutJourney(stock, qty) { return qty > 0 && qty <= stock ? { status: "paid", remaining: stock - qty } : { status: "rejected", remaining: stock }; }
