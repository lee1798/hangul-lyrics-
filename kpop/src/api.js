import AsyncStorage from '@react-native-async-storage/async-storage';
import {songs,artists} from './data';
export const API=process.env.EXPO_PUBLIC_API_URL; // unset = sample data only
export async function api(path,body){
  const stop=new AbortController();const timer=setTimeout(()=>stop.abort(),15000);
  try{const r=await fetch(API+path,{signal:stop.signal,...(body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
    if(!r.ok)throw new Error(r.status);return await r.json();}
  finally{clearTimeout(timer);}
}
export async function loadCatalog(){
  if(!API)return;
  let c,offline=false;
  try{c=await api('/catalog');await AsyncStorage.setItem('catalog',JSON.stringify(c));}
  catch(e){const old=await AsyncStorage.getItem('catalog');if(!old)throw e;c=JSON.parse(old);offline=true;}songs.splice(0,songs.length,...c.songs);artists.splice(0,artists.length,...c.artists);
  return offline;
}
