import {CheckoutForm} from "@/components/checkout-form";
import {getSiteContent} from "@/lib/site-content-store";
export const metadata={title:"Request a quotation",description:"Send your equipment selection to Gana Shakti for a quotation."};
export default async function QuotePage(){const {contact}=await getSiteContent();return <><section className="page-intro"><div className="shell"><p className="eyebrow">YOUR EQUIPMENT REQUIREMENT</p><h1>Request a quotation.</h1><p>Share the application and our team will help you specify the right solution.</p></div></section><CheckoutForm formCopy={contact.form}/></>;}
