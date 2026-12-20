import { expect, it } from "vitest";
import { calculateEligibility } from "@/lib/calculators/eligibility";
import { compareLoanTransfer } from "@/lib/calculators/loan-transfer";
import { calculateRentalYield } from "@/lib/calculators/rental-yield";
import { calculateStampDuty } from "@/lib/calculators/stamp-duty";
import { planHomeLoan } from "@/lib/calculators/loan-planner";
import { calculateEmi } from "@/lib/calculators/emi";
it("an empty or unreadable field gives no result rather than a misleading figure", () => {
  const N = NaN;
  for (const k of ["monthlyIncome","existingEmis","foirPct","annualRatePct","years"]) expect(calculateEligibility({ monthlyIncome: 150000, existingEmis: 10000, foirPct: 50, annualRatePct: 8.5, years: 20, [k]: N } as never), k).toBeNull();
  for (const k of ["outstanding","currentRatePct","newRatePct","yearsLeft","transferCharges"]) expect(compareLoanTransfer({ outstanding: 4e6, currentRatePct: 9.5, newRatePct: 8.5, yearsLeft: 15, transferCharges: 25000, [k]: N } as never), k).toBeNull();
  for (const k of ["propertyPrice","monthlyRent","monthlyMaintenance","annualPropertyTax","vacantMonths"]) expect(calculateRentalYield({ propertyPrice: 8e6, monthlyRent: 25000, monthlyMaintenance: 3000, annualPropertyTax: 12000, vacantMonths: 1, [k]: N } as never), k).toBeNull();
  expect(calculateStampDuty({ agreementValue: N, readyReckonerValue: 0, buyer: "man-or-joint" })).toBeNull();
  for (const k of ["propertyPrice","downPaymentPct","annualRatePct","years"]) expect(planHomeLoan({ propertyPrice: 1e7, downPaymentPct: 20, annualRatePct: 8.5, years: 20, [k]: N } as never), k).toBeNull();
  for (const k of ["principal","annualRatePct","years"]) expect(calculateEmi({ principal: 5e6, annualRatePct: 8.5, years: 20, [k]: N } as never), k).toBeNull();
});
