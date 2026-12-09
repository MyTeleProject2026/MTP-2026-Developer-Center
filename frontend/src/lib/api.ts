const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000/api";
export type AppItem={id:string,name:string,description:string,repository:string,repositoryUrl:string,defaultBranch:string,language?:string,topics?:string[],launchUrl?:string,updatedAt?:string,readme?:string};
export async function getApps():Promise<AppItem[]>{const r=await fetch(API+"/apps",{next:{revalidate:60}});if(!r.ok)throw new Error("API unavailable");const j=await r.json();return j.apps||[]}
