"use client";
import {SubmitButton} from "@/components/admin/submit-button";
import {updateEnquiry} from "@/app/admin/actions";
export function EnquiryStatusForm({id,status,notes}:{id:number;status:string;notes:string}){return <form action={updateEnquiry} className="enquiry-status-form"><input type="hidden" name="id" value={id}/><label>Status<select className="field" name="status" defaultValue={status}><option value="new">New</option><option value="contacted">Contacted</option><option value="quoted">Quoted</option><option value="closed">Closed</option></select></label><label>Internal notes<textarea className="field" rows={3} name="notes" defaultValue={notes} maxLength={10000}/></label><SubmitButton label="Save follow-up" pendingLabel="Saving…"/></form>;}
