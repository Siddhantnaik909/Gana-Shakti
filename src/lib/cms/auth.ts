import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {and,eq,gt} from "drizzle-orm";
import {db} from "@/db";
import {cmsSessions,cmsUsers} from "@/db/schema";
import {digest,SESSION_COOKIE} from "@/lib/cms/security";
export async function getAdmin(){const token=(await cookies()).get(SESSION_COOKIE)?.value;if(!token||token.length>100)return null;const [session]=await db.select({id:cmsUsers.id,email:cmsUsers.email}).from(cmsSessions).innerJoin(cmsUsers,eq(cmsUsers.id,cmsSessions.userId)).where(and(eq(cmsSessions.tokenHash,digest(token)),gt(cmsSessions.expiresAt,new Date()))).limit(1);return session||null;}
export async function requireAdmin(){const user=await getAdmin();if(!user)redirect("/admin/login");return user;}
