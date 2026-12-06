import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status") ?? undefined;
  const search = request.nextUrl.searchParams.get("search") ?? undefined;
  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");

  try {
    const user = await requireUser();

    if (user.role === "ADMIN") {
      const result = await getAdminOrders({
        status: status ?? "ALL",
        search,
        page: Number.isFinite(page) && page > 0 ? page : 1,
      });
      return NextResponse.json({ success: true, ...result });
    }

    const orders = await getUserOrders(user.id, status ?? "all");
    return NextResponse.json({ success: true, orders });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
