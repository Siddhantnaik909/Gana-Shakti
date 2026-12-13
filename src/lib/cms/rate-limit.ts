import {sql} from "drizzle-orm";
import {db} from "@/db";
// PostgreSQL makes counters atomic and shared across workers and application restarts.
export async function consumeRateLimit(key:string,limit:number,minutes:number){
 const result=await db.execute(sql`insert into cms_rate_limits (key,count,expires_at) values (${key},1,now()+(${minutes} * interval '1 minute')) on conflict(key) do update set count=case when cms_rate_limits.expires_at<now() then 1 else cms_rate_limits.count+1 end,expires_at=case when cms_rate_limits.expires_at<now() then now()+(${minutes} * interval '1 minute') else cms_rate_limits.expires_at end returning count`);
 return Number(result.rows[0]?.count)<=limit;
}
