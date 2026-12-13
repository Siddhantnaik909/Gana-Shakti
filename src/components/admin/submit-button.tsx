"use client";
import {useFormStatus} from "react-dom";
export function SubmitButton({label,pendingLabel}:{label:string;pendingLabel:string}){const {pending}=useFormStatus();return <button type="submit" disabled={pending} className="btn btn-primary">{pending?pendingLabel:label}</button>;}
