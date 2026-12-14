import type { Metadata } from "next"; import { ShopClient } from "@/components/ShopClient";
export const metadata:Metadata={title:"Shop Guitars",description:"Browse the fictional Nepal Guitar House instrument collection."};
export default function ShopPage(){return <><section className="page-hero"><div className="container"><span className="eyebrow">The complete collection</span><h1>Find your sound.</h1><p>Search, filter and compare demo instruments selected for different players, styles and budgets.</p></div></section><ShopClient/></>}
