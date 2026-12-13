import assert from "node:assert/strict";
import {readFileSync,unlinkSync,existsSync} from "node:fs";
import {Pool} from "pg";
import {randomBytes} from "node:crypto";
import {hashPassword} from "../src/lib/cms/security.ts";
import "dotenv/config";
const nativeFetch=globalThis.fetch;globalThis.fetch=(url,options={})=>nativeFetch(url,{...options,signal:AbortSignal.timeout(25000)});
const base=process.env.TEST_BASE_URL||"http://localhost:3000";
const pool=new Pool({connectionString:process.env.DATABASE_URL});
const stamp=Date.now(),slug=`cms-integration-${stamp}`;
const email=`cms-integration-admin-${stamp}@example.invalid`,password=randomBytes(24).toString("base64url");
let userId=null,cookie="",testId=null,enquiryId=null,uploadPath=null;
function decode(s){return s.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#x27;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function attrs(s){return Object.fromEntries([...s.matchAll(/([\w$:-]+)="([^"]*)"/g)].map(m=>[m[1],decode(m[2])]));}
async function actionForm(path,className){const res=await fetch(base+path,{headers:{cookie}});assert.equal(res.status,200);const html=await res.text();const forms=[...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/g)];const match=forms.find(m=>(attrs(m[1]).class||"").split(" ").includes(className));assert.ok(match,`Missing ${className} on ${path}`);const form=new FormData();for(const input of match[2].matchAll(/<input\b([^>]*)>/g)){const a=attrs(input[1]);if(a.type==="hidden"&&a.name)form.set(a.name,a.value||"");}return form;}
async function postAction(path,form){return fetch(base+path,{method:"POST",headers:{cookie,Origin:base},body:form,redirect:"manual"});}
function fillProduct(form,patch={}){const fields={name:"CMS integration test equipment",slug,series:"CMS-TEST",family:"CMS test fixtures",categorySlug:"material-handling",description:"Temporary automated integration test record.",images:"/images/brochure/p9-4.png",specs:"Capacity | 123 kg",highlights:"Temporary test option",sourcePage:"9",...patch};for(const[k,v]of Object.entries(fields))form.set(k,v);return form;}
try{
 userId=(await pool.query("insert into cms_users(email,password_hash) values($1,$2) returning id",[email,await hashPassword(password)])).rows[0].id;
 const unauthorized=await fetch(base+"/api/admin/media",{method:"POST"});assert.equal(unauthorized.status,401);
 const denied=await fetch(base+"/admin",{redirect:"manual"});assert.ok([303,307].includes(denied.status));
 const wrong=await actionForm("/admin/login","admin-login-card");wrong.set("email",email);wrong.set("password","incorrect-test-password");const rejected=await postAction("/admin/login",wrong);assert.equal(rejected.status,303);assert.ok(rejected.headers.get("location")?.includes("error=invalid"));
 const login=await actionForm("/admin/login","admin-login-card");login.set("email",email);login.set("password",password);const signed=await postAction("/admin/login",login);assert.equal(signed.status,303,"Login did not redirect successfully");cookie=signed.headers.getSetCookie().map(s=>s.split(";")[0]).join("; ");assert.ok(cookie.includes("gs_cms_session="));
 console.log("PASS: unauthenticated admin and media access blocked; admin login succeeded.");
 const newForm=fillProduct(await actionForm("/admin/products/new","admin-editor"));const create=await postAction("/admin/products/new",newForm);assert.equal(create.status,303,"Draft creation did not redirect");let row=(await pool.query("select * from products where slug=$1",[slug])).rows[0];assert.ok(row);testId=row.id;assert.equal(row.published,false);assert.equal((await fetch(base+"/products/"+slug)).status,404);
 const path=`/admin/products/${testId}`;const publish=fillProduct(await actionForm(path,"admin-editor"));publish.set("published","on");await postAction(path,publish);row=(await pool.query("select * from products where id=$1",[testId])).rows[0];assert.equal(row.published,true);assert.equal((await fetch(base+"/products/"+slug)).status,200);
 const invalid=fillProduct(await actionForm(path,"admin-editor"),{slug:"../invalid"});await postAction(path,invalid);assert.equal((await pool.query("select slug from products where id=$1",[testId])).rows[0].slug,slug);
 const edit=fillProduct(await actionForm(path,"admin-editor"),{name:"CMS revised test equipment",specs:"Capacity | 456 kg"});edit.set("published","on");await postAction(path,edit);row=(await pool.query("select * from products where id=$1",[testId])).rows[0];assert.equal(row.name,"CMS revised test equipment");assert.equal(row.specs[0].value,"456 kg");
 const stale=fillProduct(await actionForm(path,"admin-editor"),{name:"Should not overwrite"});stale.set("updatedAt","2000-01-01T00:00:00.000Z");await postAction(path,stale);assert.equal((await pool.query("select name from products where id=$1",[testId])).rows[0].name,"CMS revised test equipment");
 console.log("PASS: draft, publish, validation, revision capture and stale edit protection.");
 const upload=new FormData();upload.set("file",new Blob([readFileSync("public/images/brochure/p9-4.png")],{type:"image/png"}),"test.png");const media=await fetch(base+"/api/admin/media",{method:"POST",headers:{cookie,Origin:base},body:upload});assert.equal(media.status,201);uploadPath=(await media.json()).path;const img=await fetch(base+uploadPath);assert.equal(img.status,200);assert.equal(img.headers.get("content-type"),"image/png");
 const bad=new FormData();bad.set("file",new Blob(['<svg onload="alert(1)"></svg>'],{type:"image/svg+xml"}),"bad.svg");assert.equal((await fetch(base+"/api/admin/media",{method:"POST",headers:{cookie,Origin:base},body:bad})).status,400);assert.equal((await fetch(base+"/api/admin/media",{method:"POST",headers:{cookie,Origin:"https://wrong.invalid"},body:bad})).status,403);
 console.log("PASS: authenticated image upload and serving; SVG and cross-origin upload rejected.");
 const payload={name:"CMS integration test",email:`cms-test-${stamp}@example.invalid`,message:"Temporary local test; safe to remove.",topic:"Automated test",items:[{productId:testId,quantity:2,name:"Untrusted client name"}]};const submit=await fetch(base+"/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json",Origin:base},body:JSON.stringify(payload)});assert.equal(submit.status,201);const enquiry=(await pool.query("select * from enquiries where email=$1",[payload.email])).rows[0];enquiryId=enquiry.id;assert.equal(enquiry.requested_products[0].name,"CMS revised test equipment");assert.equal(enquiry.requested_products[0].quantity,2);
 const inbox=await actionForm("/admin/enquiries","enquiry-status-form");inbox.set("id",String(enquiryId));inbox.set("status","quoted");inbox.set("notes","Temporary integration-test follow-up.");await postAction("/admin/enquiries",inbox);assert.equal((await pool.query("select status from enquiries where id=$1",[enquiryId])).rows[0].status,"quoted");
 payload.items[0].quantity=1.5;assert.equal((await fetch(base+"/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json",Origin:base},body:JSON.stringify(payload)})).status,400);
 console.log("PASS: enquiry saved with canonical product details; inbox status update; invalid quantities rejected.");
 const first=(await pool.query("select id from cms_revisions where product_id=$1 order by id limit 1",[testId])).rows[0];const restore=await actionForm(path,"admin-restore-form");restore.set("revisionId",String(first.id));await postAction(path,restore);row=(await pool.query("select * from products where id=$1",[testId])).rows[0];assert.equal(row.published,false);assert.equal(row.name,"CMS integration test equipment");assert.equal((await fetch(base+"/products/"+slug)).status,404);
 console.log("PASS: revision restore creates a draft and removes it from the storefront.");
 const source=JSON.parse(readFileSync("src/db/catalog.json","utf8"));const imported=await pool.query("select count(*)::int n from products where published=true and slug=any($1)",[source.products.map(p=>p.slug)]);assert.equal(imported.rows[0].n,115);assert.equal((await pool.query("select count(*)::int n from reviews")).rows[0].n,0);
 console.log("PASS: 115 brochure products published; dummy reviews removed.");
}finally{
 if(enquiryId)await pool.query("delete from enquiries where id=$1 and name='CMS integration test'",[enquiryId]);
 if(testId)await pool.query("delete from products where id=$1 and sku=$2",[testId,slug.toUpperCase()]);
 if(uploadPath){const file=".local/media/"+uploadPath.split("/").pop();if(existsSync(file))unlinkSync(file);if(existsSync(file+".json"))unlinkSync(file+".json");}
 if(cookie){const {createHash}=await import("node:crypto");const token=cookie.match(/gs_cms_session=([^;]+)/)?.[1];if(token)await pool.query("delete from cms_sessions where token_hash=$1",[createHash("sha256").update(token).digest("hex")]);}
 if(userId){await pool.query("delete from cms_sessions where user_id=$1",[userId]);await pool.query("delete from cms_users where id=$1",[userId]);}
 await pool.end();
}
