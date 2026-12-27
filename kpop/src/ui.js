import React,{createContext,useContext,useEffect,useState} from 'react';
import {Text,Pressable,View,TextInput,FlatList,ActivityIndicator} from 'react-native';
import {tr} from './i18n';
import {getPage} from './data';
export const Ctx=createContext();
export const useApp=()=>useContext(Ctx);
export const palette={dark:{bg:'#141414',card:'#222222',text:'#f5f5f5',muted:'#ababab',soft:'#d6d6d6'},
  light:{bg:'#f7f7f5',card:'#ffffff',text:'#1c1c1c',muted:'#5c5c5c',soft:'#424242'}};
export function T({children,size=17,bold,muted,style}){const {c}=useApp();
  return <Text style={[{color:muted?c.muted:c.text,fontSize:size,fontWeight:bold?'700':'400'},style]}>{children}</Text>;}
export function Btn({label,on,onPress,style}){const {c,saved}=useApp();
  return <Pressable accessibilityRole="button" accessibilityState={{selected:!!on}} onPress={onPress}
    style={[{minHeight:44,minWidth:44,borderRadius:12,paddingHorizontal:10,justifyContent:'center',alignItems:'center',
    backgroundColor:on?'#424242':c.card,borderWidth:1,borderColor:on?'#bdbdbd':'transparent'},style]}>
    <T size={15} bold style={on&&{color:'#fff'}}>{tr(saved.lang,label)}</T></Pressable>;}
export const Tabs=({items,value,onChange})=><View style={{flexDirection:'row',gap:4,marginBottom:8}}>
  {items.map(t=><Btn key={t} label={t} on={t===value} onPress={()=>onChange(t)} style={{flex:1,paddingHorizontal:2}}/>)}</View>;
export function Row({title,sub,right,onPress,onRight}){const {c,saved}=useApp();
  return <Pressable onPress={onPress} style={{flexDirection:'row',alignItems:'center',backgroundColor:c.card,borderRadius:14,padding:10,marginBottom:8,minHeight:56}}>
    <View style={{flex:1}}><T bold>{tr(saved.lang,title)}</T>{sub?<T size={14} muted>{sub}</T>:null}</View>
    {right?<Btn label={right} onPress={onRight||onPress}/>:null}</Pressable>;}
export function Input(p){const {c}=useApp();
  return <TextInput accessibilityLabel={p.placeholder} placeholderTextColor={c.muted} {...p}
    style={[{minHeight:48,borderWidth:1,borderColor:'#666',borderRadius:12,backgroundColor:c.card,color:c.text,padding:12,fontSize:16,marginBottom:8},p.style]}/>;}
export const AdSlot=()=><View style={{borderWidth:1,borderStyle:'dashed',borderColor:'#666',borderRadius:12,padding:8,marginBottom:8}}><T size={13} muted>Ad space</T></View>;
export function Paged({data,render,empty='Nothing here yet.'}){
  const [s,set]=useState({items:[],page:0,lastPage:1}); const [error,setError]=useState(false);
  const {wide}=useApp();const cols=wide?2:1;
  const load=async page=>{try{const r=await getPage(data,page);setError(false);
    set(o=>({items:page===1?r.items:[...o.items,...r.items],page,lastPage:r.lastPage}));}catch{setError(true);}};
  useEffect(()=>{load(1);},[data]);
  if(error)return <Row title="Couldn’t load" sub="Check your connection" right="Retry" onPress={()=>load(1)}/>;
  if(!s.page)return <ActivityIndicator/>;
  return <FlatList style={{flex:1}} data={s.items} keyExtractor={x=>String(x.id)} renderItem={({item})=><View style={{flex:1/cols}}>{render(item)}</View>}
    key={cols} numColumns={cols} columnWrapperStyle={cols>1?{gap:8}:undefined}
    onEndReached={()=>s.page<s.lastPage&&load(s.page+1)} ListEmptyComponent={<T muted>{empty}</T>}/>;}
