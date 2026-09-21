/**
 * Payment Reconciliation Script
 * ─────────────────────────────────────────────────────────────
 * Usage:
 *   npx tsx scripts/reconcile-payments.ts [--dry-run]
 *
 * Scans pending billing sessions in the database, queries the
 * corresponding payment gateway (Razorpay / Stripe) to check if
 * the customer actually paid, and automatically credits their account.
 * ─────────────────────────────────────────────────────────────
 */

import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Automatically load .env.production or .env.development if DATABASE_URL is not set
if (!process.env.DATABASE_URL) {
  const prodEnv = path.resolve(process.cwd(), ".env.production");
  const devEnv = path.resolve(process.cwd(), ".env.development");
  if (fs.existsSync(prodEnv)) {
    dotenv.config({ path: prodEnv });
  } else if (fs.existsSync(devEnv)) {
    dotenv.config({ path: devEnv });
  }
}

import { PrismaClient } from "@prisma/client";
import { getPaymentGateway } from "../src/lib/payment/registry";
import { grantCreditsForPayment } from "../src/lib/payment/grant-credits";

const prisma = new PrismaClient();
const isDryRun = process.argv.includes("--dry-run");

async function main() {
  console.log("==================================================");
  console.log(` Payment Reconciliation Tool ${isDryRun ? "[DRY-RUN MODE]" : "[LIVE MODE]"}`);
  console.log("==================================================\n");

  // Find all pending sessions
  const pendingSessions = await prisma.billingSession.findMany({
    where: { status: "pending" },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true, creditsTotal: true } },
    },
  });

  console.log(`Found ${pendingSessions.length} pending billing session(s).\n`);
  if (pendingSessions.length === 0) {
    console.log("No pending sessions found to reconcile.");
    return;
  }

  let creditedCount = 0;
  let alreadyPaidCount = 0;
  let stillPendingCount = 0;
  let failedCount = 0;

  for (const session of pendingSessions) {
    console.log(`Checking session ${session.sessionId} (User: ${session.user.email}, Gateway: ${session.gatewaySlug}, Credits: ${session.credits})...`);

    const dbGateway = await prisma.gateway.findFirst({
      where: { name: session.gatewaySlug, type: "payment" },
    });

    if (!dbGateway) {
      console.log(`  [SKIP] Gateway "${session.gatewaySlug}" not found in database.`);
      continue;
    }

    const impl = getPaymentGateway(session.gatewaySlug);
    if (!impl) {
      console.log(`  [SKIP] Gateway "${session.gatewaySlug}" has no registered implementation.`);
      continue;
    }

    const credentials = (dbGateway.credentials ?? {}) as Record<string, string>;

    try {
      const result = await impl.verifySession(credentials, session.sessionId);
      if (!result) {
        console.log(`  [PENDING] Gateway returned no status for session.`);
        stillPendingCount++;
        continue;
      }

      console.log(`  Gateway reports status: "${result.status}"`);

      if (result.status === "paid") {
        const refs = [result.gatewayRef, session.sessionId].filter(Boolean) as string[];
        const existingHistory = await prisma.billingHistory.findFirst({
          where: {
            gatewayRef: { in: refs },
            status: "paid",
          },
        });

        if (existingHistory) {
          console.log(`  [ALREADY CREDITED] User was already credited in billing history (${existingHistory.id}). Updating session status to "paid".`);
          if (!isDryRun) {
            await prisma.billingSession.update({
              where: { sessionId: session.sessionId },
              data: { status: "paid" },
            });
          }
          alreadyPaidCount++;
        } else {
          console.log(`  [ACTION REQUIRED] Payment verified as PAID, but user was NOT credited yet!`);
          if (isDryRun) {
            console.log(`  --> Would grant ${result.credits} credits to ${session.user.email} (current total: ${session.user.creditsTotal})`);
          } else {
            const granted = await grantCreditsForPayment(result, session.gatewaySlug);
            if (granted) {
              console.log(`  --> Successfully credited ${result.credits} credits to ${session.user.email}!`);
              creditedCount++;
            } else {
              console.log(`  --> Credit granting was skipped or failed.`);
            }
          }
        }
      } else if (result.status === "failed") {
        console.log(`  [FAILED] Gateway reports payment failed.`);
        if (!isDryRun) {
          await prisma.billingSession.update({
            where: { sessionId: session.sessionId },
            data: { status: "failed" },
          });
        }
        failedCount++;
      } else {
        console.log(`  [PENDING] Customer has not completed payment.`);
        stillPendingCount++;
      }
    } catch (err) {
      console.error(`  [ERROR] Failed to verify session:`, err instanceof Error ? err.message : err);
    }
  }

  console.log("\n==================================================");
  console.log(" Reconciliation Summary:");
  console.log(` - Total Checked:   ${pendingSessions.length}`);
  console.log(` - Newly Credited:  ${creditedCount}`);
  console.log(` - Already Paid:    ${alreadyPaidCount}`);
  console.log(` - Still Pending:   ${stillPendingCount}`);
  console.log(` - Failed/Expired:  ${failedCount}`);
  console.log("==================================================\n");
}

main()
  .catch((e) => {
    console.error("Fatal error during reconciliation:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
