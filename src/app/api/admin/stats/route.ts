import { NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  getOrderAndCatalogStats,
  getRevenueStats,
} from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireAdmin();
    const [orderStats, revenueStats] = await Promise.all([
      getOrderAndCatalogStats(),
      getRevenueStats(),
    ]);

    return NextResponse.json({
      success: true,
      orderStats,
      revenueStats,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load admin statistics" },
      { status: 500 }
    );
  }
}
