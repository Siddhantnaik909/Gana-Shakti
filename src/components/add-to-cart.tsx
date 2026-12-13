"use client";
import {useState} from "react";
import {useCart} from "@/components/cart-provider";
import type {ProductRow} from "@/db/schema";
import {Icon} from "@/components/icon";
function snapshot(p:ProductRow){return {productId:p.id,slug:p.slug,name:p.name,series:p.series,image:p.images[0]||""};}
export function CardAddButton({product}:{product:ProductRow}){const {addItem,items}=useCart();const added=items.some(p=>p.slug===product.slug);return <button type="button" onClick={()=>addItem(snapshot(product))} aria-label={`Add ${product.name} to enquiry list`} title="Add to enquiry list"><Icon name={added?"check":"plus"}/></button>;}
export function DetailAddToCart({product}:{product:ProductRow}){const {addItem}=useCart();const [qty,setQty]=useState(1);return <div className="quote-actions"><label>Quantity<input aria-label="Quantity" type="number" min="1" max="999" value={qty} onChange={e=>setQty(Math.min(999,Math.max(1,Number(e.target.value)||1)))}/></label><button type="button" className="btn btn-ember" onClick={()=>addItem(snapshot(product),qty)}>Add to enquiry list <Icon name="plus"/></button></div>;}
