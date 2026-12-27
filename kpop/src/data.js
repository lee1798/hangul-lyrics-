// Sample data. Point getPage() at your own backend; use only lyrics you are licensed to show.
const LANGS = ['Korean','Japanese','Chinese','English'];
export const artists = Array.from({length:26},(_,i)=>({id:i+1,name:String.fromCharCode(65+i)+' Artist',group:i%2===1}));
export const songs = Array.from({length:60},(_,i)=>({id:i+1,title:`Sample song ${i+1}`,artist:artists[i%26].name,artistId:(i%26)+1,
  lang:LANGS[i%4],drama:i%5===0?`Sample drama ${i/5+1}`:null,dramaEn:i%5===0?`English drama title ${i/5+1}`:null,views:1000-i*7,date:new Date(Date.now()-(i%7)*864e5).toDateString(),
  lyrics:['First sample line','Second sample line','Third sample line'].join('\n')}));
export const uiLanguages = 'English,한국어,汉语,漢語,日本語,Български,Čeština,Hrvatski,Eesti,Wikang Filipino,Suomi,Français,Deutsch,Ελληνικά,हिन्दी,Magyar,Bahasa Indonesia,Bahasa Melayu,Norsk,Polski,Português,Română,Slovenščina,Español,ภาษาไทย,Türkçe,Українська,Tiếng Việt'.split(',');
export async function getPage(list,page,size=15){
  return {items:list.slice((page-1)*size,page*size),lastPage:Math.max(1,Math.ceil(list.length/size))};
}
