import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/supabase/supabase";

export async function POST(request: NextRequest) {
  try {
    const { email, fullName } = await request.json();

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Email and full name are required" },
        { status: 400 }
      );
    }

    // Check if user already exists in auth
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find((u) => u.email === email);

    if (existingUser) {
      return NextResponse.json({ userId: existingUser.id, isNew: false });
    }

    // Create new user with a random password (they can reset it later)
    const randomPassword = Math.random().toString(36).slice(-12) + "A1!";
    const { data: newUser, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: randomPassword,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          full_name: fullName,
        },
      });

    if (createError || !newUser.user) {
      return NextResponse.json(
        { error: createError?.message || "Failed to create user" },
        { status: 500 }
      );
    }

    // Create author record
    const { error: authorError } = await supabaseAdmin.from("authors").insert({
      id: newUser.user.id,
      name: fullName,
      role: "undecided",
    });

    if (authorError) {
      console.error("Failed to create author record:", authorError);
    }

    return NextResponse.json({ userId: newUser.user.id, isNew: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
