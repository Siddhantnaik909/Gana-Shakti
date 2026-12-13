"use client";
import {SubmitButton} from "@/components/admin/submit-button";
import {login} from "@/app/admin/actions";
import Link from "next/link";
export function LoginForm({error}:{error?:string}){return <form action={login} className="admin-login-card"><Link href="/" className="admin-login-brand">Gana <span>Shakti</span></Link><p className="eyebrow">CONTENT MANAGEMENT</p><h1>Welcome back.</h1><p>Sign in to manage equipment and customer enquiries.</p><label>Email<input className="field" name="email" type="email" required autoComplete="username" maxLength={160}/></label><label>Password<input className="field" name="password" type="password" required autoComplete="current-password" maxLength={256}/></label>{error&&<p role="alert" className="form-error">{error}</p>}<SubmitButton label="Sign in" pendingLabel="Signing in…"/><Link href="/" className="text-link">← Back to website</Link></form>;}
