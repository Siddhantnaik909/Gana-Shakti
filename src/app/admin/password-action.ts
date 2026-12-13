"use server";
import {eq} from "drizzle-orm";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {db} from "@/db";
import {cmsUsers,cmsSessions} from "@/db/schema";
import {requireAdmin} from "@/lib/cms/auth";
import {hashPassword,verifyPassword,SESSION_COOKIE} from "@/lib/cms/security";
import {consumeRateLimit} from "@/lib/cms/rate-limit";
export async function changePassword(form:FormData):Promise<void>{const admin=await requireAdmin();if(!await consumeRateLimit(`password:${admin.id}`,8,15))redirect("/admin/account?error=rate");const current=String(form.get("currentPassword")||""),next=String(form.get("newPassword")||""),confirm=String(form.get("confirmPassword")||"");if(next.length<12||next.length>256||current.length>256||next!==confirm)redirect("/admin/account?error=match");const [user]=await db.select().from(cmsUsers).where(eq(cmsUsers.id,admin.id));if(!user||!await verifyPassword(current,user.passwordHash))redirect("/admin/account?error=invalid");const passwordHash=await hashPassword(next);await db.transaction(async tx=>{await tx.update(cmsUsers).set({passwordHash}).where(eq(cmsUsers.id,admin.id));await tx.delete(cmsSessions).where(eq(cmsSessions.userId,admin.id));});(await cookies()).delete(SESSION_COOKIE);redirect("/admin/login");}
