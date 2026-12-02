import {FALLBACK_MAP} from './staticData.js';

const safe=t=>{try{return t?JSON.parse(t):null}catch{return null}};
async function j(m,p,b){
  try {
    const r=await fetch('/api'+p,{method:m,credentials:'include',headers:b?{'Content-Type':'application/json'}:{},body:b?JSON.stringify(b):undefined});
    const txt=await r.text();
    const d=safe(txt);
    if(!r.ok || d === null){
      if(m==='GET' && FALLBACK_MAP[p] !== undefined) return FALLBACK_MAP[p];
      throw Object.assign(new Error((d&&d.error)||'Request failed'),{status:r.status});
    }
    if(m==='GET' && Array.isArray(d) && d.length===0 && FALLBACK_MAP[p]?.length > 0){
      return FALLBACK_MAP[p];
    }
    return d;
  } catch(err) {
    if(m==='GET' && FALLBACK_MAP[p] !== undefined) return FALLBACK_MAP[p];
    throw err;
  }
}

export const api={get:p=>j('GET',p),post:(p,b)=>j('POST',p,b||{}),put:(p,b)=>j('PUT',p,b),patch:(p,b)=>j('PATCH',p,b),del:p=>j('DELETE',p)};
const xhr=(url,method,body,headers,onProgress)=>new Promise((res,rej)=>{const x=new XMLHttpRequest();x.open(method,url);x.withCredentials=url.startsWith('/api');
  Object.entries(headers||{}).forEach(([k,v])=>x.setRequestHeader(k,v));x.upload.onprogress=e=>e.lengthComputable&&onProgress?.(e.loaded/e.total);
  x.onload=()=>x.status<300?res(safe(x.responseText)||{}):rej(new Error((safe(x.responseText)||{}).error||(x.status===413?'File exceeds the 4.5 MB serverless upload limit — use a YouTube link or S3_* cloud storage':'Upload failed ('+x.status+')')));x.onerror=()=>rej(new Error('Network error — check your connection and storage CORS settings'));x.send(body)});

async function shrinkImageIfLarge(file){
  if(file.size<=3.5*1024*1024||!/^image\/(jpeg|png|webp)$/i.test(file.type))return file;
  try{
    const bmp=await createImageBitmap(file);
    const scale=Math.min(1,2400/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
    c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close?.();
    const blob=await new Promise(r=>c.toBlob(r,'image/webp',0.86));
    if(blob&&blob.size<file.size)return new File([blob],file.name.replace(/\.[^.]+$/,'.webp'),{type:'image/webp'});
  }catch{}
  return file;
}

/** Uploads an image (via server, optimised) or a video (direct to bucket). Returns the saved media row, or {url} when save=false. */
export async function uploadFile(file,{category='OTHERS',onProgress,save=true}={}){
  if(file.type.startsWith('video/')){const{url,publicUrl,key}=await api.post('/media/presign',{filename:file.name,type:file.type});
    await xhr(url,'PUT',file,{'Content-Type':file.type},onProgress);if(!save)return{url:publicUrl};
    return api.post('/media',{source:'upload',url:publicUrl,key,category,title:file.name.replace(/\.[^.]+$/,'')})}
  const ready=await shrinkImageIfLarge(file);
  const fd=new FormData();fd.append('category',category);fd.append('files',ready);return(await xhr('/api/media/images','POST',fd,{},onProgress)).items[0]}
