import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import {
  getDbCart,
  mergeAndSaveCart,
  replaceDbCart,
} from "@/lib/services/cart.service";
import { cartUpdateSchema } from "@/lib/validations/cart";

export async function GET() {
  try {
    const user = await requireUser();
    const items = await getDbCart(user.id);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load cart" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  let userId: string;
  try {
    const user = await requireUser();
    userId = user.id;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON body" },
      { status: 400 }
    );
  }

  const parsed = cartUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const items =
      parsed.data.mode === "merge"
        ? await mergeAndSaveCart(userId, parsed.data.items)
        : await replaceDbCart(userId, parsed.data.items);

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("PUT /api/cart error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update cart" },
      { status: 500 }
    );
  }
}
