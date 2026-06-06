import { NextRequest, NextResponse } from "next/server";
import supabase, { getSupabaseAdmin } from "@/supabase/supabase";

export async function POST(request: NextRequest) {
  try {
    const { email, fullName } = await request.json();

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Email and full name are required" },
        { status: 400 },
      );
    }

    const { data: existingUser } = await supabase
      .from("authors")
      .select("id, email")
      .eq("email", email)
      .maybeSingle();

    if (existingUser?.id) {
      return NextResponse.json({ userId: existingUser.id, isNew: false });
    }

    const { data: authUsers } = await getSupabaseAdmin().auth.admin.listUsers();
    const existingAuthUser = authUsers?.users?.find(
      (u) => u.email === email,
    );

    if (existingAuthUser) {
      await getSupabaseAdmin().from("authors").upsert(
        {
          id: existingAuthUser.id,
          name: fullName,
          email,
          role: "undecided",
        },
        { onConflict: "id" },
      );
      return NextResponse.json({
        userId: existingAuthUser.id,
        isNew: false,
      });
    }

    const randomPassword = Math.random().toString(36).slice(-12) + "A1!";
    const { data: newUser, error: createError } =
      await getSupabaseAdmin().auth.admin.createUser({
        email,
        password: randomPassword,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

    if (createError || !newUser.user) {
      return NextResponse.json(
        { error: createError?.message || "Failed to create user" },
        { status: 500 },
      );
    }

    const { error: authorError } = await getSupabaseAdmin()
      .from("authors")
      .insert({
        id: newUser.user.id,
        name: fullName,
        email,
        role: "undecided",
      });

    if (authorError) {
      console.error("Failed to create author record:", authorError);
    }

    return NextResponse.json({ userId: newUser.user.id, isNew: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 },
    );
  }
}
