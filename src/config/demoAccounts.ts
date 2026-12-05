export type DemoRole = "ADMIN" | "EMPLOYEE";

export type DemoAccount = {
  role: DemoRole;
  loginId: string;
  email: string;
  password: string;
};

/**
 * One-click demo accounts shown on the login page.
 *
 * IMPORTANT: These are demo credentials only. Use dedicated demo accounts
 * (not a personal/production password) wherever possible.
 */
export const DEMO_ACCOUNTS: Record<DemoRole, DemoAccount> = {
  ADMIN: {
    role: "ADMIN",
    loginId: "1234",
    email: "mamta252002singh@gmail.com",
    password: "Mamta@123",
  },
  EMPLOYEE: {
    role: "EMPLOYEE",
    loginId: "EMP001",
    email: "vijaylaxmisingh10122000@gmail.com",
    // Set this to the employee account's actual password to enable the
    // "Employee" demo button. Use the app's Forgot Password flow once to
    // set it to this value.
    password: "Demo@123",
  },
};
