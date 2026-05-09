export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class AuthError extends AppError {
  constructor(message = "Unauthorized") {
    super(401, message, "AUTH_ERROR");
  }
}

export class PaymentError extends AppError {
  constructor(message: string) {
    super(402, message, "PAYMENT_ERROR");
  }
}

export class VpnError extends AppError {
  constructor(message: string) {
    super(500, message, "VPN_ERROR");
  }
}
