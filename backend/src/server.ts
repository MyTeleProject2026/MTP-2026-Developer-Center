import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();
const app=express();
app.set("trust proxy", 1);
const origins=(process.env.FRONTEND_ORIGIN||"http://localhost:3000").split(",").map(x=>x.trim()).filter(Boolean);
app.use(helmet());
app.use(cors({origin:(origin,cb)=>!origin||origins.includes(origin)?cb(null,true):cb(new Error("Origin not allowed"))}));
app.use(rateLimit({windowMs:60000,limit:120,standardHeaders:true,legacyHeaders:false}));
const adminRateLimit=rateLimit({windowMs:15*60*1000,limit:10,skipSuccessfulRequests:true,standardHeaders:true,legacyHeaders:false,message:{error:"Too many failed administrator authentication attempts. Try again later."}});

type Repo={id:number,name:string,full_name:string,description:string|null,html_url:string,default_branch:string,language:string|null,topics?:string[],homepage:string|null,updated_at:string,fork:boolean,archived:boolean,private:boolean};
let repositoryCache:{repositories:Repo[],expiresAt:number}|null=null;
const REPOSITORY_CACHE_TTL_MS=5*60*1000;
async function fetchRepositories(forceRefresh=false):Promise<Repo[]>{
 if(!forceRefresh&&repositoryCache&&repositoryCache.expiresAt>Date.now())return repositoryCache.repositories;
 const owner=process.env.GITHUB_OWNER||"MyTeleProject2026";
 const headers:Record<string,string>={Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
 if(process.env.GITHUB_TOKEN)headers.Authorization=`Bearer ${process.env.GITHUB_TOKEN}`;
 const all:Repo[]=[];let page=1;
 while(true){const r=await fetch(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&page=${page}&sort=updated`,{headers});if(!r.ok)throw new Error(`GitHub API ${r.status}`);const rows=await r.json() as Repo[];all.push(...rows);if(rows.length<100)break;page++;if(page>20)break;}
 const repositories=all.filter(x=>!x.fork&&!x.archived);
 repositoryCache={repositories,expiresAt:Date.now()+REPOSITORY_CACHE_TTL_MS};
 return repositories;
}
function adminAuth(req:express.Request,res:express.Response,next:express.NextFunction){
 res.setHeader("Cache-Control","no-store");
 const expected=process.env.ADMIN_TOKEN||"";const header=req.header("authorization")||"";const supplied=header.startsWith("Bearer ")?header.slice(7):"";
 if(!expected){res.status(503).json({error:"Admin panel is disabled until ADMIN_TOKEN is configured."});return;}
 const a=Buffer.from(supplied),b=Buffer.from(expected);
 if(a.length!==b.length||!crypto.timingSafeEqual(a,b)){res.status(401).json({error:"Invalid admin credential."});return;}
 next();
}
app.get("/health",(_req,res)=>res.setHeader("Cache-Control","no-store").json({ok:true,service:"mtp-developer-center-api",time:new Date().toISOString()}));
app.get("/api/apps",async(_req,res)=>{try{const repos=await fetchRepositories();const apps=repos.filter(x=>!x.private).map(x=>({id:String(x.id),name:x.name,description:x.description,repository:x.full_name,repositoryUrl:x.html_url,defaultBranch:x.default_branch,language:x.language,topics:x.topics||[],updatedAt:x.updated_at,launchUrl:x.homepage||null}));res.setHeader("Cache-Control","public, max-age=60, stale-while-revalidate=300");res.json({apps,updatedAt:new Date().toISOString()});}catch(e){console.error("Public repository catalogue failed:",e instanceof Error?e.message:"unknown error");res.status(502).json({error:"Repository catalogue is temporarily unavailable."});}});
app.get("/api/admin/overview",adminRateLimit,adminAuth,async(_req,res)=>{try{const repos=await fetchRepositories();const languages:Record<string,number>={};for(const r of repos){const key=r.language||"Other";languages[key]=(languages[key]||0)+1;}res.json({owner:process.env.GITHUB_OWNER||"MyTeleProject2026",totalRepositories:repos.length,privateRepositories:repos.filter(r=>r.private).length,publicRepositories:repos.filter(r=>!r.private).length,launchConfigured:repos.filter(r=>Boolean(r.homepage)).length,languages,recentRepositories:repos.slice(0,12).map(r=>({name:r.name,fullName:r.full_name,url:r.html_url,homepage:r.homepage,updatedAt:r.updated_at,language:r.language,private:r.private})),checkedAt:new Date().toISOString()});}catch(e){console.error("Admin overview failed:",e instanceof Error?e.message:"unknown error");res.status(502).json({error:"Unable to load owner overview. Check the backend GitHub connection."});}});
app.post("/api/admin/sync",adminRateLimit,adminAuth,async(_req,res)=>{try{const repos=await fetchRepositories(true);res.json({ok:true,syncedRepositories:repos.length,owner:process.env.GITHUB_OWNER||"MyTeleProject2026",syncedAt:new Date().toISOString(),message:"Repository metadata refreshed from GitHub."});}catch(e){console.error("Admin repository sync failed:",e instanceof Error?e.message:"unknown error");res.status(502).json({error:"Synchronization failed. Check the backend GitHub connection."});}});
app.post("/webhooks/github",express.raw({type:"application/json"}),(req,res)=>{const secret=process.env.WEBHOOK_SECRET;if(!secret)return res.status(503).send("Webhook not configured");const sig=String(req.headers["x-hub-signature-256"]||"");const digest="sha256="+crypto.createHmac("sha256",secret).update(req.body).digest("hex");const a=Buffer.from(sig),b=Buffer.from(digest);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).send("Invalid signature");res.status(202).json({accepted:true,event:req.headers["x-github-event"]||"unknown",receivedAt:new Date().toISOString()});});
app.use(express.json({limit:"32kb"}));
const port=Number(process.env.PORT||4000);app.listen(port,"0.0.0.0",()=>console.log(`MTP API listening on ${port}`));
