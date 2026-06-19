import type { UserRole } from "@/types/auth";

export function isCustomer(role?: UserRole | null): boolean {
  return role === "CUSTOMER";
}

export function isOwner(role?: UserRole | null): boolean {
  return role === "OWNER";
}

export function isStockManager(role?: UserRole | null): boolean {
  return role === "STOCK_MANAGER";
}

export function canUseMobileCustomerApp(role?: UserRole | null): boolean {
  return isCustomer(role);
}
