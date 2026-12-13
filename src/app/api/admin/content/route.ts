import {getAdmin} from "@/lib/cms/auth";
import {getSiteContent} from "@/lib/site-content-store";
import {DEFAULT_CONTENT} from "@/lib/site-content";
export const dynamic="force-dynamic";
export async function GET(request:Request){if(!await getAdmin())return Response.json({error:"Sign in to export content."},{status:401});const template=new URL(request.url).searchParams.get("template")==="1";const content=template?DEFAULT_CONTENT:await getSiteContent();return new Response(JSON.stringify({schemaVersion:1,content},null,2)+"\n",{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":`attachment; filename="gana-shakti-site-${template?"template":"content"}.json"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}
