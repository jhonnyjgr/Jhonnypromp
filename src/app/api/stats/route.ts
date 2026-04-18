import { NextResponse } from "next/server";
import { getStats } from "@/lib/store";

export async function GET() {
  try {
    const stats = await getStats();
    return NextResponse.json({ stats });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
