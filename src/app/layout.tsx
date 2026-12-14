import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
const display = Montserrat({subsets:["latin"],variable:"--font-display",weight:["600","700","800","900"]});
const body = Inter({subsets:["latin"],variable:"--font-body"});
export const metadata: Metadata = {title:{default:"Nepal Guitar House | Find Your Sound",template:"%s | Nepal Guitar House"},description:"Shop guitars, ukuleles and musical accessories with convenient online ordering in Nepal.",openGraph:{title:"Nepal Guitar House",description:"Find Your Sound. Play Your Story.",type:"website"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className={`${display.variable} ${body.variable}`}><CartProvider><Header/><main>{children}</main><Footer/></CartProvider></body></html>}
