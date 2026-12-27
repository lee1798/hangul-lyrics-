import React,{useEffect,useMemo,useState} from 'react';
import {View,ScrollView,FlatList,Share,Linking} from 'react-native';
import {api,API} from './api';
import * as Clipboard from 'expo-clipboard';
import {songs,artists,uiLanguages} from './data';
import {T,Btn,Tabs,Row,Input,Paged,AdSlot,useApp} from './ui';

function Songs({data,empty}){const {go,saved,toggle}=useApp();
  return <Paged data={data} empty={empty} render={s=><Row title={s.title} sub={`${s.artist} · ${s.lang}${s.drama?' · '+s.drama:''}${s.dramaEn?' · '+s.dramaEn:''}`}
    right={saved.fav.includes(s.id)?'♥':'♡'} onPress={()=>go('Song',{id:s.id})} onRight={()=>toggle('fav',s.id)}/>}/>;}

function Home(){const {saved,go}=useApp();const [tab,setTab]=useState('Recent');const [ask,setAsk]=useState(true);
  const data=useMemo(()=>tab==='Recent'?songs:tab==='Popular'?[...songs].sort((a,b)=>b.views-a.views):songs.filter(s=>saved.fav.includes(s.id)),[tab,saved.fav]);
  return <>{ask&&<Row title="Enjoying the app?" sub="Tap to rate" right="✕" onPress={()=>go('Rate')} onRight={()=>setAsk(false)}/>}
    <Songs data={data} empty="Tap ♡ on a song to save it."/><AdSlot/><Tabs items={['Recent','Popular','Favorites']} value={tab} onChange={setTab}/></>;}

const MENU=['Home','Calendar','Search','Artists','OST','Library','Request','Settings','More'];
function Menu(){const {go}=useApp();return <ScrollView>{MENU.map(m=><Row key={m} title={m} onPress={()=>go(m)}/>)}</ScrollView>;}

function Calendar(){const now=new Date();const days=[];
  for(let d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);d>=new Date(now.getFullYear(),0,1);d.setDate(d.getDate()-1))days.push(new Date(d));
  const [day,setDay]=useState(now.toDateString());const data=useMemo(()=>songs.filter(s=>s.date===day),[day]);
  return <><FlatList horizontal style={{flexGrow:0,marginBottom:8}} data={days} extraData={day} keyExtractor={d=>d.toDateString()}
    renderItem={({item:d})=><Btn label={d.toDateString().slice(4,10)} on={d.toDateString()===day} onPress={()=>setDay(d.toDateString())}/>}/>
    <Songs key={day} data={data} empty="No songs on this date."/></>;}

function Artists(){const {go,saved,toggle}=useApp();const [tab,setTab]=useState('Artists');const [letter,setLetter]=useState('All');
  const data=useMemo(()=>artists.filter(a=>a.group===(tab==='Groups')&&(letter==='All'||a.name.startsWith(letter))),[tab,letter]);
  return <><Tabs items={['Artists','Groups']} value={tab} onChange={setTab}/>
    <ScrollView horizontal style={{flexGrow:0,marginBottom:8}}>{['All',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=><Btn key={l} label={l} on={l===letter} onPress={()=>setLetter(l)}/>)}</ScrollView>
    <Paged data={data} render={a=><Row title={a.name} onPress={()=>go('Artist',{id:a.id})} right={saved.favArtists.includes(a.id)?'♥':'♡'} onRight={()=>toggle('favArtists',a.id)}/>}/></>;}

function Artist({id}){const [lang,setLang]=useState('All');
  const data=useMemo(()=>songs.filter(s=>s.artistId===id&&(lang==='All'||s.lang===lang)),[id,lang]);
  return <><Tabs items={['All','Korean','Japanese','Chinese','English']} value={lang} onChange={setLang}/><Songs data={data}/></>;}

function OST(){const {go}=useApp();const [tab,setTab]=useState('Songs');const data=useMemo(()=>songs.filter(s=>s.drama),[]);
  return <><Tabs items={['Songs','Dramas']} value={tab} onChange={setTab}/>{tab==='Songs'?<Songs data={data}/>:
    <Paged data={data} render={s=><Row title={s.drama} sub={s.artist} onPress={()=>go('Song',{id:s.id})}/>}/>}</>;}

function Search(){const {go}=useApp();const [tab,setTab]=useState('Songs');const [q,setQ]=useState('');
  const [by,setBy]=useState(['title','artist','lyrics']);const k=q.trim().toLowerCase();
  const flip=f=>setBy(by.includes(f)?by.filter(x=>x!==f):[...by,f]);
  const data=useMemo(()=>!k?[]:tab==='Artists'?artists.filter(a=>a.name.toLowerCase().includes(k)):
    songs.filter(s=>(tab!=='OST'||s.drama)&&[...by,...(tab==='OST'?['drama']:[])].some(f=>(s[f]||'').toLowerCase().includes(k))),[k,tab,by]);
  return <><Tabs items={['Songs','Artists','OST']} value={tab} onChange={setTab}/><Input placeholder="Search" value={q} onChangeText={setQ}/>
    {tab!=='Artists'&&<View style={{flexDirection:'row',gap:4,marginBottom:8}}>{['title','artist','lyrics'].map(f=><Btn key={f} label={f} on={by.includes(f)} onPress={()=>flip(f)} style={{flex:1}}/>)}</View>}
    {!by.length&&<T muted>Pick at least one search option.</T>}
    {tab==='Artists'?<Paged data={data} empty="No matches." render={a=><Row title={a.name} onPress={()=>go('Artist',{id:a.id})}/>}/>:<Songs data={data} empty="No matches."/>}</>;}

function Song({id}){const {go,saved,toggle,add,c,toast}=useApp();const s=songs.find(x=>x.id===id);
  const [size,setSize]=useState(19);const [color,setColor]=useState(false);const [full,setFull]=useState(false);const [more,setMore]=useState(false);
  const [view,setView]=useState('Original');const mine=saved.translations[id+':'+saved.trans];
  const text=view===saved.trans+' '?mine||'No translation yet.':s.lyrics;
  const actions=[['Share',()=>Share.share({message:`${s.title} - ${s.artist}`})],
    [saved.offline.includes(id)?'Remove offline':'Add to offline',()=>toggle('offline',id)],
    [saved.fav.includes(id)?'Unfavorite':'Favorite',()=>toggle('fav',id)],
    [`Comments (${(saved.comments[id]||[]).length})`,()=>go('Comments',{id})],
    [saved.votes[id]==='up'?'Thumb up ✓':'Thumb up',()=>add('votes',id,'up')],[saved.votes[id]==='down'?'Thumb down ✓':'Thumb down',()=>add('votes',id,'down')],
    ['Copy text',async()=>{await Clipboard.setStringAsync(text);toast('Copied');}],
    ['Artist page',()=>go('Artist',{id:s.artistId})],['Download text',()=>Share.share({title:s.title,message:text})]];
  return <>{!full&&<><T size={20} bold>{s.title}</T><T muted>{s.artist} · {s.lang}</T>
      <Tabs items={['Original',saved.trans+' ']} value={view} onChange={setView}/></>}
    <ScrollView style={{flex:1}}>{text.split('\n').map((l,i)=><T key={i} size={size} style={{textAlign:'center',paddingVertical:8,color:color&&i%2?c.muted:c.text}}>{l}</T>)}</ScrollView>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>
      <Btn label="A−" onPress={()=>setSize(Math.max(14,size-2))}/><Btn label="A+" onPress={()=>setSize(Math.min(32,size+2))}/>
      <Btn label="Colorize" on={color} onPress={()=>setColor(!color)}/><Btn label={full?'Exit':'Full screen'} onPress={()=>setFull(!full)}/>
      <Btn label="Add translation" onPress={()=>go('Translate',{id})}/><Btn label="More" on={more} onPress={()=>setMore(!more)}/>
      {more&&actions.map(([l,f])=><Btn key={l} label={l} onPress={f}/>)}</View></>;}

function Comments({id}){const {saved,add,toast}=useApp();const [t,setT]=useState('');const [list,setList]=useState(saved.comments[id]||[]);
  const refresh=()=>API&&api('/comments?id='+id).then(r=>setList(r.map(x=>x.text))).catch(()=>toast('Couldn’t load comments'));
  useEffect(()=>{refresh();},[]);
  const post=async()=>{const text=t.trim();if(!text)return;
    try{if(API)await api('/comments',{id,text});add('comments',id,text);setList(l=>[...l,text]);setT('');}catch{toast('Not sent. Try again.');}};
  return <><ScrollView style={{flex:1}}>{list.map((x,i)=><Row key={i} title={x}/>)}</ScrollView>
    <Input placeholder="Write a comment" value={t} onChangeText={setT}/><Btn label="Post" on onPress={post}/></>;}

function Translate({id}){const {saved,setSaved,back,toast}=useApp();const [t,setT]=useState(saved.translations[id+':'+saved.trans]||'');
  const save=async()=>{setSaved(o=>({...o,translations:{...o.translations,[id+':'+saved.trans]:t}}));
    try{if(API&&t.trim())await api('/translations',{id,text:saved.trans+': '+t});toast('Translation saved');}catch{toast('Saved on this phone only');}back();};
  return <><Input placeholder="Translated lyrics" multiline value={t} onChangeText={setT} style={{height:300,textAlignVertical:'top'}}/>
    <Btn label="Save translation" on onPress={save}/></>;}

function Library(){const {saved}=useApp();const data=useMemo(()=>songs.filter(s=>saved.offline.includes(s.id)),[saved.offline]);
  return <Songs data={data} empty="Open a song and choose Add to offline."/>;}

function Request(){const {add,toast}=useApp();const [type,setType]=useState('Song');const [t,setT]=useState('');const [who,setWho]=useState('');
  return <><Tabs items={['Song','Feature','Problem']} value={type} onChange={setType}/>
    {type==='Song'&&<Input placeholder="Artist name" value={who} onChangeText={setWho}/>}
    <Input placeholder={type==='Song'?'Song title':'Describe it'} multiline value={t} onChangeText={setT}/>
    <Btn label="Save request" on onPress={async()=>{const text=[type==='Song'&&who.trim(),t.trim()].filter(Boolean).join(' - ');if(!t.trim())return;
      try{if(API)await api('/requests',{id:type,text});add('requests',type,text);setT('');toast(API?'Request sent':'Saved on this phone');}catch{toast('Not sent. Try again.');}}}/></>;}

function Settings(){const {saved,setSaved}=useApp();const set=(k,v)=>setSaved(o=>({...o,[k]:v}));
  return <ScrollView><T bold>Theme</T><Tabs items={['dark','light']} value={saved.theme} onChange={v=>set('theme',v)}/>
    <T bold>Song translation language</T><View style={{flexDirection:'row',flexWrap:'wrap',gap:4,marginBottom:8}}>{['English','தமிழ்','日本語','汉语','Español'].map(l=><Btn key={l} label={l} on={saved.trans===l} onPress={()=>set('trans',l)}/>)}</View><T bold>App language</T>{uiLanguages.map(l=><Row key={l} title={l} sub={saved.lang===l?'Selected':''} onPress={()=>set('lang',l)}/>)}</ScrollView>;}

function More(){const {go}=useApp();
  return <ScrollView><Row title="Share app" onPress={()=>Share.share({message:'Try this lyrics app'})}/>
    <Row title="Rate app" onPress={()=>go('Rate')}/><Row title="Follow us" sub="Add your social links" />
    <Row title="Stats" sub={`${songs.length} songs, ${artists.length} artists`}/><Row title="About" sub="Version 1.0.0"/><Row title="Open-source licences" sub="React, React Native, Expo (MIT)"/></ScrollView>;}

function Rate(){const {back}=useApp();return <><T size={22} bold>Enjoying the app?</T>
  <Btn label="Rate on the store" on onPress={()=>Linking.openURL('https://play.google.com/store')}/><Btn label="Cancel" onPress={back}/></>;}

export default {Home,Menu,Calendar,Artists,Artist,OST,Search,Song,Comments,Translate,Library,Request,Settings,More,Rate};
