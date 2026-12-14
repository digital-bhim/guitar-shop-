import type { Metadata } from "next"; import { CartPageClient } from "@/components/CartPageClient";
export const metadata:Metadata={title:"Shopping Cart",description:"Review your demo Nepal Guitar House cart."};
export default function CartPage(){return <><section className="page-hero"><div className="container"><span className="eyebrow">Your selection</span><h1>Shopping cart.</h1><p>Review quantities and prepare a WhatsApp availability request.</p></div></section><CartPageClient/></>}
