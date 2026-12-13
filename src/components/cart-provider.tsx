"use client";
import { createContext,useContext,useState,useEffect,useCallback,type ReactNode } from "react";
export type CartItem={productId:number;slug:string;name:string;series:string;image:string;quantity:number};
type CartContextValue={items:CartItem[];isOpen:boolean;hydrated:boolean;totals:{itemCount:number};addItem:(item:Omit<CartItem,"quantity">,quantity?:number)=>void;removeItem:(slug:string)=>void;setQuantity:(slug:string,quantity:number)=>void;clearCart:()=>void;openCart:()=>void;closeCart:()=>void};
const Context=createContext<CartContextValue|null>(null);
const KEY="ganashakti.enquiry.v2";
export function CartProvider({children}:{children:ReactNode}) {
  const [items,setItems]=useState<CartItem[]>([]); const [isOpen,setOpen]=useState(false); const [hydrated,setHydrated]=useState(false);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(!active)return;try{const parsed=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(parsed))setItems(parsed.filter(p=>p&&Number.isInteger(p.productId)&&typeof p.slug==="string"&&typeof p.name==="string"&&typeof p.series==="string"&&typeof p.image==="string"&&Number.isInteger(p.quantity)&&p.quantity>=1&&p.quantity<=999).slice(0,50));}catch{}setHydrated(true);});return()=>{active=false;};},[]);
  useEffect(()=>{if(hydrated)try{localStorage.setItem(KEY,JSON.stringify(items));}catch{}},[items,hydrated]);
  useEffect(()=>{if(!isOpen)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};window.addEventListener("keydown",escape);return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",escape);};},[isOpen]);
  const addItem=useCallback((item:Omit<CartItem,"quantity">,quantity=1)=>{setItems(current=>{const exists=current.find(p=>p.slug===item.slug);return exists?current.map(p=>p.slug===item.slug?{...item,quantity:Math.min(999,p.quantity+quantity)}:p):[...current,{...item,quantity:Math.min(999,Math.max(1,quantity))}].slice(0,50);});setOpen(true);},[]);
  const removeItem=useCallback((slug:string)=>setItems(items=>items.filter(p=>p.slug!==slug)),[]);
  const setQuantity=useCallback((slug:string,quantity:number)=>setItems(items=>items.map(p=>p.slug===slug?{...p,quantity:Math.min(999,Math.max(1,Math.trunc(quantity)))}:p)),[]);
  const clearCart=useCallback(()=>setItems([]),[]);const openCart=useCallback(()=>setOpen(true),[]);const closeCart=useCallback(()=>setOpen(false),[]);
  return <Context.Provider value={{items,isOpen,hydrated,totals:{itemCount:items.reduce((n,p)=>n+p.quantity,0)},addItem,removeItem,setQuantity,clearCart,openCart,closeCart}}>{children}</Context.Provider>;
}
export function useCart(){const value=useContext(Context);if(!value)throw Error("CartProvider required");return value;}
