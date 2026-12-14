import { createOrder, OrderInputError, saveOrder, sendOrderEmails, updateEmailStatus } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const order = createOrder(body);
    const saved = await saveOrder(order);
    try {
      await sendOrderEmails(order);
      await updateEmailStatus(saved.sheets, saved.spreadsheetId, saved.row, "Sent");
    } catch (emailError) {
      console.error("Order email delivery failed", emailError);
      await updateEmailStatus(saved.sheets, saved.spreadsheetId, saved.row, "Failed");
      return Response.json(
        { error: `Order ${order.id} was saved, but confirmation email delivery failed. Please contact the store.`, orderId: order.id },
        { status: 502 },
      );
    }
    return Response.json({ orderId: order.id, email: order.customer.email }, { status: 201 });
  } catch (error) {
    console.error("Order submission failed", error);
    const validationError = error instanceof OrderInputError;
    return Response.json(
      { error: validationError ? error.message : "We could not place your order right now. Please try again or contact the store." },
      { status: validationError ? 400 : 500 },
    );
  }
}
