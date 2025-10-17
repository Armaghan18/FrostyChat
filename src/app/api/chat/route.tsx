import { NextResponse } from "next/server";
import OpenAI from "openai";
import { supabaseServer } from "@/utils/supabaseServerClient"; // ✅ secure server-side Supabase client

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { user_id, content } = await req.json();

    if (!user_id || !content) {
      return NextResponse.json(
        { error: "Missing user_id or message content" },
        { status: 400 }
      );
    }

    // 🧠 Call OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are Frosty, a friendly helpful AI chat assistant.",
        },
        { role: "user", content },
      ],
    });

    const aiResponse = completion.choices[0]?.message?.content ?? "";

    // 🗃️ Save assistant message to Supabase
    const { error: insertError } = await supabaseServer
      .from("messages")
      .insert([
        {
          user_id,
          content: aiResponse,
          role: "assistant",
        },
      ]);

    if (insertError) {
      console.error(
        "❌ Failed to insert assistant message:",
        insertError.message
      );
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, response: aiResponse });
  } catch (err: unknown) {
    const errorMessage =
      err instanceof Error ? err.message : "Unknown error occurred";

    console.error("❌ Chat API error:", errorMessage);

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
