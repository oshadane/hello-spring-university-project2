import { UserRole } from '@/types/auth';

export function isOwner(role?: UserRole): boolean {
  return role === 'OWNER';
}

export function isStockManager(role?: UserRole): boolean {
  return role === 'STOCK_MANAGER';
}

export function isCustomer(role?: UserRole): boolean {
  return role === 'CUSTOMER';
}

export function canAccessAdmin(role?: UserRole): boolean {
  return isOwner(role);
}

export function canAccessStockManagerArea(role?: UserRole): boolean {
  return isOwner(role) || isStockManager(role);
}
