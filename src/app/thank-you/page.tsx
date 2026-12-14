import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MailCheck } from "lucide-react";
import { whatsappUrl } from "@/lib/config";

export const metadata: Metadata = { title: "Order Confirmed", description: "Your Nepal Guitar House order is confirmed." };

export default async function ThankYou({ searchParams }: { searchParams: Promise<{ order?: string; email?: string }> }) {
  const { order, email } = await searchParams;
  return <section className="section"><div className="container order-success"><CheckCircle2 size={70} color="#d4a24c"/><span className="eyebrow">Order confirmed</span><h1>Thank you for your order.</h1>{order && <div className="order-reference"><span>Order reference</span><strong>{order}</strong></div>}<div className="confirmation-message"><MailCheck size={24}/><p>We sent an order confirmation{email ? <> to <strong>{email}</strong></> : " to your email"}. Our team will contact you to confirm availability and delivery details.</p></div><div className="hero-actions"><Link className="btn" href="/shop">Continue shopping</Link><Link className="btn btn-outline" href="/">Return home</Link><a className="btn btn-outline" href={whatsappUrl(`Hello! I placed order ${order || "on the website"} and would like an update.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div></div></section>;
}
