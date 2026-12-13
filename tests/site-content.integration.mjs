import assert from "node:assert/strict";
import {randomBytes,createHash} from "node:crypto";
import {Pool} from "pg";
import "dotenv/config";
const nativeFetch=globalThis.fetch;globalThis.fetch=(url,options={})=>nativeFetch(url,{...options,signal:AbortSignal.timeout(25000)});
const base=process.env.TEST_BASE_URL||"http://localhost:3000",pool=new Pool({connectionString:process.env.DATABASE_URL}),stamp=Date.now();
let userId=null;const originals=new Map();let cookie="";
function decode(s){return s.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#x27;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function attrs(s){return Object.fromEntries([...s.matchAll(/([\w$:-]+)="([^"]*)"/g)].map(m=>[m[1],decode(m[2])]));}
async function actionForm(path,className){const response=await fetch(base+path,{headers:{cookie}});assert.equal(response.status,200);const html=await response.text(),forms=[...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/g)],match=forms.find(m=>(attrs(m[1]).class||"").split(" ").includes(className));assert.ok(match,`Missing ${className}`);const form=new FormData();for(const input of match[2].matchAll(/<input\b([^>]*)>/g)){const a=attrs(input[1]);if(a.type==="hidden"&&a.name)form.set(a.name,a.value||"");}return form;}
async function post(path,form){return fetch(base+path,{method:"POST",headers:{cookie,Origin:base},body:form,redirect:"manual"});}
async function content(){const res=await fetch(base+"/api/admin/content",{headers:{cookie}});assert.equal(res.status,200);assert.ok(res.headers.get("content-disposition")?.includes(".json"));return (await res.json()).content;}
async function document(key){return (await pool.query("select * from site_documents where key=$1",[key])).rows[0];}
try{
 assert.equal((await fetch(base+"/api/admin/content")).status,401);
 const account=await pool.query("insert into cms_users(email,password_hash) values($1,$2) returning id",[`content-test-${stamp}@example.invalid`,"unusable-test-password-hash"]);userId=account.rows[0].id;
 const token=randomBytes(32).toString("base64url");await pool.query("insert into cms_sessions(token_hash,user_id,expires_at) values($1,$2,now()+interval '10 minutes')",[createHash("sha256").update(token).digest("hex"),userId]);cookie=`gs_cms_session=${token}`;
 const baseline=await content();for(const key of Object.keys(baseline))originals.set(key,await document(key));
 console.log("PASS: JSON export requires authentication and contains only website content.");
 const staleCompany=await actionForm("/admin/content/company","site-content-editor");
 const home=structuredClone(baseline.home);home.hero.title=`Homepage CMS test ${stamp}`;home.hero.highlight="Updated from JSON.";home.services.enabled=false;
 const form=await actionForm("/admin/content/home","site-content-editor");form.set("json",JSON.stringify(home));let response=await post("/admin/content/home",form);assert.equal(response.status,303);assert.ok(response.headers.get("location")?.includes("saved=1"));assert.equal((await document("home")).content.hero.title,home.hero.title);
 let html=await (await fetch(base+"/")).text();assert.ok(html.includes(home.hero.title));assert.ok(!html.includes(baseline.home.services.items[0].title));
 const revisions=await pool.query("select id from site_content_revisions where key='home' and user_id=$1 order by id",[userId]);assert.equal(revisions.rowCount,1);
 console.log("PASS: homepage edits publish and section visibility updates without code changes.");
 const company=structuredClone(baseline.company);company.phone="+91 99999 00001";company.email=`content-${stamp}@example.invalid`;company.address="CMS test address\nSecond line";company.name="Test </script><script>unsafe-marker</script> company";
 const cf=await actionForm("/admin/content/company","site-content-editor");cf.set("json",JSON.stringify(company));response=await post("/admin/content/company",cf);assert.equal(response.status,303);
 for(const path of ["/","/contact","/about","/products"]){const text=await (await fetch(base+path)).text();assert.ok(text.includes(company.email),`Email missing from ${path}`);assert.ok(text.includes("tel:+919999900001"),`Phone link missing from ${path}`);assert.ok(!text.includes("</script><script>unsafe-marker</script>"),"Structured data must escape script-closing text");}
 staleCompany.set("json",JSON.stringify({...company,phone:"+91 11111 22222"}));response=await post("/admin/content/company",staleCompany);assert.equal(response.status,303);assert.ok(response.headers.get("location")?.includes("error="));assert.equal((await document("company")).content.phone,company.phone);
 console.log("PASS: shared contacts update across pages; structured data stays escaped; stale edits rejected.");
 const bundle=await content();bundle.contact.title=`Contact CMS test ${stamp}`;bundle.about.title=`About CMS test ${stamp}`;bundle.footer.ctaTitle=`Footer CMS test ${stamp}`;bundle.navigation.quote.label="Ask our team";
 const importing=await actionForm("/admin/content","content-import-form");importing.set("json",JSON.stringify({schemaVersion:1,content:bundle}));response=await post("/admin/content",importing);assert.equal(response.status,303);assert.ok(response.headers.get("location")?.includes("imported=1"));assert.deepEqual(await content(),bundle);
 assert.ok((await (await fetch(base+"/contact")).text()).includes(bundle.contact.title));assert.ok((await (await fetch(base+"/about")).text()).includes(bundle.about.title));
 const invalid=structuredClone(bundle);invalid.navigation.quote.href="javascript:alert(1)";const rejected=await actionForm("/admin/content","content-import-form");rejected.set("json",JSON.stringify({schemaVersion:1,content:invalid}));response=await post("/admin/content",rejected);assert.equal(response.status,303);assert.ok(response.headers.get("location")?.includes("error="));assert.deepEqual(await content(),bundle);
 console.log("PASS: JSON import/export round-trip is atomic; malformed or unsafe content leaves live data unchanged.");
 const restoring=await actionForm("/admin/content/home","content-revision-form");restoring.set("revisionId",String(revisions.rows[0].id));response=await post("/admin/content/home",restoring);assert.equal(response.status,303);assert.ok(response.headers.get("location")?.includes("restored=1"));assert.deepEqual((await document("home")).content,baseline.home);
 console.log("PASS: revision restore republishes previous content and preserves history.");
}finally{
 if(userId){for(const[key,old]of originals){if(old)await pool.query("update site_documents set content=$1,updated_at=$2,updated_by=$3 where key=$4 and updated_by=$5",[JSON.stringify(old.content),old.updated_at,old.updated_by,key,userId]);else await pool.query("delete from site_content_revisions where key=$1 and user_id=$2",[key,userId]);}await pool.query("delete from site_content_revisions where user_id=$1",[userId]);await pool.query("delete from cms_sessions where user_id=$1",[userId]);await pool.query("delete from cms_users where id=$1",[userId]);}
 await pool.end();
}
