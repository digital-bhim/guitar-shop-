import { ContactInputError, sendContactMessage, validateContactMessage } from "@/lib/contact";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const data = validateContactMessage(await request.json());
    await sendContactMessage(data);
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Contact form submission failed", error);
    const validationError = error instanceof ContactInputError;
    return Response.json(
      { error: validationError ? error.message : "We could not send your message right now. Please email the store directly." },
      { status: validationError ? 400 : 500 },
    );
  }
}
