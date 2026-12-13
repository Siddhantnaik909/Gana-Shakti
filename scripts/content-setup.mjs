import {Pool} from "pg";
import {readFileSync} from "node:fs";
import "dotenv/config";
const defaults=JSON.parse(readFileSync("src/content/site-defaults.json","utf8")),pool=new Pool({connectionString:process.env.DATABASE_URL});
try{let n=0;for(const[key,content]of Object.entries(defaults)){const r=await pool.query("insert into site_documents(key,content) values($1,$2::jsonb) on conflict(key) do nothing",[key,JSON.stringify(content)]);n+=r.rowCount;}console.log(`Initialized ${n} missing site content sections. Existing CMS edits were preserved.`);}finally{await pool.end();}
