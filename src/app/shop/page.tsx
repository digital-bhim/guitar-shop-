import type { Metadata } from "next"; import { ShopClient } from "@/components/ShopClient";
export const metadata:Metadata={title:"Shop Guitars",description:"Browse guitars, ukuleles and accessories from Nepal Guitar House."};
export default function ShopPage(){return <><section className="page-hero"><div className="container"><span className="eyebrow">The complete collection</span><h1>Find your sound.</h1><p>Search, filter and compare instruments selected for different players, styles and budgets.</p></div></section><ShopClient/></>}
