import {randomBytes,scryptSync} from "node:crypto";
import {mkdirSync,writeFileSync,existsSync} from "node:fs";
import {Pool} from "pg";
import "dotenv/config";
const pool=new Pool({connectionString:process.env.DATABASE_URL});
try{
 const existing=await pool.query("select id from cms_users limit 1");
 if(existing.rowCount){console.log("An admin account already exists. Its password has not been changed.");process.exitCode=0;}
 else{
  mkdirSync(".local",{recursive:true});const file=".local/cms-initial-login.txt";if(existsSync(file))throw Error("Credential file already exists; refusing to overwrite it.");
  const email=process.env.CMS_ADMIN_EMAIL||"sales@gshakti.in",password=randomBytes(24).toString("base64url"),salt=randomBytes(16).toString("hex");
  const key=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024}).toString("hex");
  await pool.query("insert into cms_users (email,password_hash) values ($1,$2)",[email,`scrypt:${salt}:${key}`]);
  writeFileSync(file,`Gana Shakti local CMS\n\nURL: http://localhost:3000/admin\nEmail: ${email}\nPassword: ${password}\n\nPrivate local bootstrap credentials. Keep this file private. It is excluded from version control.\n`,{mode:0o600,flag:"wx"});
  console.log("Created the admin account. Private credentials are in .local/cms-initial-login.txt (not printed or committed).");
 }
}finally{await pool.end();}
