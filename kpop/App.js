import React,{useEffect,useState} from 'react';
import {View,BackHandler,ActivityIndicator,useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {loadCatalog} from './src/api';
import {tr} from './src/i18n';
import screens from './src/screens';
import {Ctx,palette,T,Btn} from './src/ui';

const initial={theme:'dark',lang:'English',fav:[],offline:[],comments:{},votes:{},requests:{},translations:{},favArtists:[],trans:'English',launches:0};

export default function App(){
  const [saved,setSaved]=useState(initial);const [ready,setReady]=useState(false);
  const [note,setNote]=useState('');const wide=useWindowDimensions().width>=600;
  const toast=m=>{setNote(m);setTimeout(()=>setNote(''),2500);};
  const [stack,setStack]=useState([{name:'Home'}]);const top=stack[stack.length-1];
  useEffect(()=>{AsyncStorage.getItem('app').then(v=>{const x={...initial,...(v?JSON.parse(v):{})};x.launches+=1;setSaved(x);if([10,30,50].includes(x.launches))setStack(k=>[...k,{name:'Rate'}]);}).catch(()=>{}).then(loadCatalog).then(off=>off&&toast('Offline. Showing your last copy.')).catch(()=>toast('Server unreachable. Showing sample data.')).finally(()=>setReady(true));},[]);
  useEffect(()=>{if(ready)AsyncStorage.setItem('app',JSON.stringify(saved)).catch(()=>{});},[saved,ready]);
  const back=()=>setStack(s=>s.length>1?s.slice(0,-1):s);
  useEffect(()=>{const h=BackHandler.addEventListener('hardwareBackPress',()=>{if(stack.length<2)return false;back();return true;});return()=>h.remove();},[stack.length]);
  const go=(name,params)=>setStack(s=>name==='Home'?[{name}]:[...s,{name,params}]);
  const toggle=(k,id)=>toast(saved[k].includes(id)?'Removed':'Added')||setSaved(o=>({...o,[k]:o[k].includes(id)?o[k].filter(x=>x!==id):[...o[k],id]}));
  const add=(k,id,v)=>setSaved(o=>({...o,[k]:{...o[k],[id]:k==='votes'?v:[...(o[k][id]||[]),v]}}));
  const c=palette[saved.theme];const Screen=screens[top.name];
  return <SafeAreaProvider><Ctx.Provider value={{c,saved,setSaved,go,back,toggle,add,toast,wide}}>
    <SafeAreaView style={{flex:1,backgroundColor:c.bg,paddingHorizontal:16}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:8,marginVertical:8}}>
        <Btn label={stack.length>1?'←':'☰'} onPress={stack.length>1?back:()=>go('Menu')}/>
        <T size={21} bold style={{flex:1}}>{top.name==='Home'?'K-pop Lyrics':tr(saved.lang,top.name)}</T>
        <Btn label="⌕" onPress={()=>go('Search')}/></View>
      <View style={{flex:1,width:'100%',maxWidth:720,alignSelf:'center'}}>
        {ready?<Screen key={stack.length+top.name} {...top.params}/>:<View style={{flex:1,justifyContent:'center',alignItems:'center',gap:12}}><T size={28} bold>K-pop Lyrics</T><ActivityIndicator/></View>}</View>
      {note?<View accessibilityLiveRegion="polite" style={{backgroundColor:'#424242',borderRadius:12,padding:12,marginBottom:8}}><T style={{color:'#fff'}}>{note}</T></View>:null}
    </SafeAreaView></Ctx.Provider></SafeAreaProvider>;
}
