"use client";
import Link from "next/link";
import {useState} from "react";
import {useCart} from "@/components/cart-provider";
import type {FormCopy} from "@/lib/site-content";
import {EnquiryForm} from "@/components/enquiry-form";
export function CheckoutForm({formCopy}:{formCopy:FormCopy}){const {items,hydrated,clearCart}=useCart();const [sent,setSent]=useState(false);
 if(!hydrated)return <div className="shell section-space">Loading your enquiry list…</div>;
 if(sent)return <div className="shell section-space"><div className="enquiry-confirmation" role="status"><h2>Enquiry received.</h2><p>Your selected equipment and requirements have been saved for our team to review. This is a quotation request, not a confirmed order.</p><Link href="/products" className="btn btn-primary">Continue exploring</Link></div></div>;
 if(!items.length)return <div className="shell section-space"><div className="empty-quote"><h2>Your enquiry list is empty.</h2><p>Add equipment from the catalogue or describe your requirement directly.</p><Link href="/products" className="btn btn-primary">Explore equipment</Link><Link href="/contact" className="text-link mt-5">Contact our team →</Link></div></div>;
 return <div className="shell section-space contact-grid"><div className="contact-form-card"><h2>Tell us about your application.</h2><p>We’ll review your equipment list and discuss specifications, availability and pricing.</p><EnquiryForm copy={formCopy} defaultTopic="Request a quote" products={items.map(p=>({productId:p.productId,quantity:p.quantity}))} onSuccess={()=>{setSent(true);clearCart();}}/></div><aside className="contact-aside"><div><p className="eyebrow">SELECTED EQUIPMENT</p><ul>{items.map(p=><li key={p.slug}><strong>{p.name}</strong><p>{p.series} · Quantity {p.quantity}</p></li>)}</ul></div><div className="contact-help"><h2>What happens next?</h2><p>Our team reviews your application and confirms the equipment configuration, commercial terms and next steps.</p><p>No payment is collected on this website.</p></div></aside></div>;
}
