import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema, productUpdateSchema } from "@/lib/validations/product";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_ID") {
        return NextResponse.json(
          { success: false, message: "Invalid product ID" },
          { status: 400 }
        );
      }
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }
    }

    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

async function handleUpdate(
  request: NextRequest,
  context: RouteContext,
  partial: boolean
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Authentication failed" },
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

  const schema = partial ? productUpdateSchema : productSchema;
  const parsed = schema.safeParse(body);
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
    const { id } = await context.params;
    const product = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return NextResponse.json({ success: true, product });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_ID") {
        return NextResponse.json(
          { success: false, message: "Invalid product ID" },
          { status: 400 }
        );
      }
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }
    }

    console.error("Update /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handleUpdate(request, context, false);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handleUpdate(request, context, true);
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { success: false, message: "Authentication failed" },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    await deleteProduct(id);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_ID") {
        return NextResponse.json(
          { success: false, message: "Invalid product ID" },
          { status: 400 }
        );
      }
      if (error.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }
    }

    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete product" },
      { status: 500 }
    );
  }
}
