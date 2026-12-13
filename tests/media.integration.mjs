import assert from "node:assert/strict";
import {readFile,unlink} from "node:fs/promises";
import {randomBytes,createHash} from "node:crypto";
import {Pool} from "pg";
import "dotenv/config";
const pool=new Pool({connectionString:process.env.DATABASE_URL}),base=process.env.TEST_BASE_URL||"http://localhost:3000",saved=[];
let userId;
const nativeFetch=globalThis.fetch;globalThis.fetch=(url,options={})=>nativeFetch(url,{...options,signal:AbortSignal.timeout(30000)});
try{
 assert.equal((await fetch(base+"/api/admin/media")).status,401);
 assert.equal((await fetch(base+"/api/admin/media",{method:"POST"})).status,401);
 userId=(await pool.query("insert into cms_users(email,password_hash) values($1,'unusable-integration-fixture') returning id",[`media-${Date.now()}@example.invalid`])).rows[0].id;
 const token=randomBytes(32).toString("base64url");await pool.query("insert into cms_sessions(token_hash,user_id,expires_at) values($1,$2,now()+interval '10 minutes')",[createHash("sha256").update(token).digest("hex"),userId]);const cookie=`gs_cms_session=${token}`,headers={cookie,Origin:base};
 const bytes=await readFile("public/images/brochure/p9-4.png");
 async function upload(body,name="forklift.png",origin=base){const form=new FormData();form.append("file",new Blob([body],{type:"image/png"}),name);return fetch(base+"/api/admin/media",{method:"POST",headers:{cookie,Origin:origin},body:form});}
 const before=(await pool.query("select (select count(*) from products)::int products,(select count(*) from orders)::int orders,(select count(*) from enquiries)::int enquiries")).rows[0];
 for(let i=0;i<2;i++){const response=await upload(bytes);assert.equal(response.status,201);const image=await response.json();saved.push(image.path);assert.equal(image.filename,"forklift.png");assert.equal(image.size,bytes.length);const served=await fetch(base+image.path);assert.equal(served.status,200);assert.equal(served.headers.get("x-content-type-options"),"nosniff");assert.deepEqual(Buffer.from(await served.arrayBuffer()),bytes);}
 assert.notEqual(saved[0],saved[1]);
 const library=await fetch(base+"/api/admin/media",{headers:{cookie}});assert.equal(library.status,200);assert.ok(library.headers.get("cache-control").includes("no-store"));const list=(await library.json()).images;for(const path of saved)assert.ok(list.some(image=>image.path===path&&image.filename==="forklift.png"));
 console.log("PASS: protected media library, same-name bulk uploads, original filename metadata and exact image serving.");
 assert.equal((await upload('<svg onload="alert(1)"></svg>',"fake.png")).status,400);
 assert.equal((await upload(bytes,"forklift.png","https://wrong.invalid")).status,403);
 assert.equal((await fetch(base+"/api/admin/media",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:"{}"})).status,415);
 assert.equal((await upload(new Uint8Array(5*1024*1024+1))).status,400);
 // No Content-Length: exercise the bounded request-body reader itself.
 const body=new ReadableStream({start(controller){controller.enqueue(new Uint8Array(6*1024*1024));controller.close();}});
 assert.equal((await fetch(base+"/api/admin/media",{method:"POST",headers:{...headers,"Content-Type":"multipart/form-data; boundary=test",Connection:"close"},body,duplex:"half"})).status,413);
 const multi=new FormData();multi.append("file",new Blob([bytes]),"a.png");multi.append("file",new Blob([bytes]),"b.png");assert.equal((await fetch(base+"/api/admin/media",{method:"POST",headers,body:multi})).status,400);
 console.log("PASS: forged raster images, wrong origins, invalid content types, oversized files/streams and multi-file API misuse rejected.");
 const product=(await pool.query("select slug from products where family<>'' limit 1")).rows[0];
 const response=await fetch(base+"/api/admin/products/import",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({action:"preview",document:{schemaVersion:1,kind:"gana-shakti-products",products:[{slug:product.slug,images:saved}]}})});assert.equal(response.status,200);const preview=await response.json();assert.ok(preview.rows[0].changes.some(change=>change.field==="images"));
 const after=(await pool.query("select (select count(*) from products)::int products,(select count(*) from orders)::int orders,(select count(*) from enquiries)::int enquiries")).rows[0];assert.deepEqual(after,before);
 console.log("PASS: uploaded paths work in product JSON preview without changing any products, orders or enquiries.");
}finally{
 for(const path of saved){const filename=path.split("/").pop();await Promise.allSettled([unlink(`.local/media/${filename}`),unlink(`.local/media/${filename}.json`)]);}
 if(userId){await pool.query("delete from cms_sessions where user_id=$1",[userId]);await pool.query("delete from cms_users where id=$1",[userId]);}await pool.end();
}
