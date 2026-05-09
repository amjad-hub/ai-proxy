export interface CreateIntentBody {
  plan: "free" | "paid";
  currency: "usd" | "rub";
}

export interface CreateIntentResponse {
  url: string;
}
