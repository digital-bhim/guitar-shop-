"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatNpr } from "@/data/products";

export function CartPageClient() {
  const { items, count, subtotal, remove, update, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: form.get("name"),
            email: form.get("email"),
            phone: form.get("phone"),
            address: form.get("address"),
            city: form.get("city"),
            note: form.get("note"),
          },
          items: items.map((item) => ({ slug: item.product.slug, quantity: item.quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your order could not be placed.");
      clear();
      router.push(`/thank-you?order=${encodeURIComponent(result.orderId)}&email=${encodeURIComponent(result.email)}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Your order could not be placed.");
      setSubmitting(false);
    }
  }

  if (!items.length) return <section className="section"><div className="container empty"><ShoppingBag size={58}/><h2>Your cart is waiting for a first chord.</h2><p>Browse the collection and add an instrument you love.</p><Link className="btn" href="/shop">Explore instruments</Link></div></section>;

  return <section className="section"><div className="container cart-layout"><div><div className="cart-items">{items.map((item) => <article className="cart-item" key={item.product.slug}><Link href={`/product/${item.product.slug}`} className="cart-thumb"><Image src={item.product.image} alt={item.product.name} fill sizes="105px"/></Link><div><h3><Link href={`/product/${item.product.slug}`}>{item.product.name}</Link></h3><p>{item.product.brand} · {formatNpr(item.product.price)} each</p><div className="quantity"><button type="button" aria-label={`Decrease ${item.product.name} quantity`} onClick={() => update(item.product.slug, item.quantity - 1)}><Minus size={15}/></button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.product.name} quantity`} onClick={() => update(item.product.slug, item.quantity + 1)}><Plus size={15}/></button></div></div><div className="cart-line-total"><b>{formatNpr(item.product.price * item.quantity)}</b><button type="button" className="remove" onClick={() => remove(item.product.slug)}><Trash2 size={16}/> Remove</button></div></article>)}</div><form className="checkout-card" onSubmit={submitOrder}><span className="eyebrow">Delivery details</span><h2>Complete your order</h2><p className="checkout-intro">Enter the details our team should use to confirm delivery. Required fields are marked with an asterisk.</p><div className="checkout-fields"><div className="field"><label htmlFor="checkout-name">FULL NAME *</label><input id="checkout-name" name="name" autoComplete="name" maxLength={100} required/></div><div className="field"><label htmlFor="checkout-email">EMAIL *</label><input id="checkout-email" name="email" type="email" autoComplete="email" maxLength={180} required/></div><div className="field"><label htmlFor="checkout-phone">PHONE *</label><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required/></div><div className="field"><label htmlFor="checkout-city">CITY *</label><input id="checkout-city" name="city" autoComplete="address-level2" maxLength={100} required/></div><div className="field field-wide"><label htmlFor="checkout-address">DELIVERY ADDRESS *</label><textarea id="checkout-address" name="address" autoComplete="street-address" rows={3} maxLength={300} required/></div><div className="field field-wide"><label htmlFor="checkout-note">ORDER NOTE</label><textarea id="checkout-note" name="note" rows={3} maxLength={500} placeholder="Optional delivery instructions or questions"/></div></div>{error && <div className="checkout-error" role="alert">{error}</div>}<button className="btn checkout-submit" type="submit" disabled={submitting}>{submitting ? <><LoaderCircle className="spin" size={18}/> Placing order…</> : <>Place order · {formatNpr(subtotal)}</>}</button><div className="secure-note"><ShieldCheck size={18}/><span>Your order is saved securely and confirmations are emailed to you and the store.</span></div></form></div><aside className="summary"><span className="eyebrow">Order summary</span><h2>Your total</h2><div className="summary-row"><span>Items</span><b>{count}</b></div><div className="summary-row"><span>Subtotal</span><b>{formatNpr(subtotal)}</b></div><div className="summary-row"><span>Delivery</span><b>Confirmed by store</b></div><div className="summary-total"><span>Total due now</span><b>{formatNpr(subtotal)}</b></div><p>Payment method: cash on delivery. The store will confirm availability and any delivery charge before dispatch.</p><Link className="btn btn-outline" href="/shop">Continue shopping</Link></aside></div></section>;
}
