"use client";
import Link from "next/link";
import { useState } from "react";
import { Guitar, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { whatsappUrl } from "@/lib/config";

const links = [{href:"/",label:"Home"},{href:"/shop",label:"Shop"},{href:"/#categories",label:"Categories"},{href:"/about",label:"About"},{href:"/contact",label:"Contact"}];
export function Header() {
  const [open,setOpen]=useState(false); const {count}=useCart();
  return <header className="header"><div className="container nav">
    <Link href="/" className="brand" aria-label="Nepal Guitar House home"><span className="brand-icon"><Guitar size={22}/></span><span><b>NEPAL</b> GUITAR HOUSE<small>FIND YOUR SOUND</small></span></Link>
    <nav className="desktop-nav">{links.map(l=><Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>
    <div className="nav-actions"><Link href="/shop" aria-label="Search products"><Search size={20}/></Link><Link href="/cart" className="cart-link" aria-label={`Cart with ${count} items`}><ShoppingBag size={20}/>{count>0&&<em>{count}</em>}</Link><a className="btn btn-small desktop-wa" target="_blank" rel="noreferrer" href={whatsappUrl("Hello Nepal Guitar House! I would like guitar buying advice.")}>WhatsApp</a><button className="menu-btn" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button></div>
  </div>{open&&<nav className="mobile-nav">{links.map(l=><Link onClick={()=>setOpen(false)} key={l.href} href={l.href}>{l.label}</Link>)}<Link onClick={()=>setOpen(false)} href="/cart">Cart ({count})</Link></nav>}</header>
}
