import type { Metadata } from "next"; import { CartPageClient } from "@/components/CartPageClient";
export const metadata:Metadata={title:"Checkout",description:"Review your cart and place an order with Nepal Guitar House."};
export default function CartPage(){return <><section className="page-hero"><div className="container"><span className="eyebrow">Secure checkout</span><h1>Complete your order.</h1><p>Review your instruments, enter delivery details and receive an email confirmation immediately.</p></div></section><CartPageClient/></>}
