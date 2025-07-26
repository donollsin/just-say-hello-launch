// Membership status utilities

export function getMembershipStatus(): {
  isActive: boolean;
  activatedAt: string | null;
  lastPayment: any | null;
  isDemoAccess: boolean;
} {
  const isPaidMember = localStorage.getItem("membershipActive") === "true";
  const isDemoAccess = localStorage.getItem("demoMembership") === "active";
  const isActive = isPaidMember || isDemoAccess;
  const activatedAt = localStorage.getItem("membershipActivatedAt");
  const lastPaymentData = localStorage.getItem("lastPaymentSuccess");
  
  let lastPayment = null;
  if (lastPaymentData) {
    try {
      lastPayment = JSON.parse(lastPaymentData);
    } catch (e) {
      console.warn("Failed to parse last payment data");
    }
  }

  return {
    isActive,
    activatedAt,
    lastPayment,
    isDemoAccess
  };
}

export function activateMembership(paymentData?: any): void {
  localStorage.setItem("membershipActive", "true");
  localStorage.setItem("membershipActivatedAt", new Date().toISOString());
  
  if (paymentData) {
    localStorage.setItem("lastPaymentSuccess", JSON.stringify({
      ...paymentData,
      timestamp: new Date().toISOString()
    }));
  }
}

export function deactivateMembership(): void {
  localStorage.removeItem("membershipActive");
  localStorage.removeItem("membershipActivatedAt");
  localStorage.removeItem("lastPaymentSuccess");
}

export function enableDemoAccess(): void {
  localStorage.setItem("demoMembership", "active");
}

export function disableDemoAccess(): void {
  localStorage.removeItem("demoMembership");
}

export function requireMembership(redirectTo: string = "/membership"): boolean {
  const { isActive } = getMembershipStatus();
  
  if (!isActive) {
    window.location.href = redirectTo;
    return false;
  }
  
  return true;
}