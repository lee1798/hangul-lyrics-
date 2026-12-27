const keys=['Home','Calendar','Search','Artists','Library','Request','Settings','More','Recent','Popular','Favorites','Share'];
const table={
 '한국어':'홈,달력,검색,아티스트,보관함,요청,설정,더보기,최신,인기,즐겨찾기,공유',
 '日本語':'ホーム,カレンダー,検索,アーティスト,ライブラリ,リクエスト,設定,その他,新着,人気,お気に入り,共有',
 '汉语':'首页,日历,搜索,歌手,音乐库,点歌,设置,更多,最新,热门,收藏,分享',
 'Español':'Inicio,Calendario,Buscar,Artistas,Biblioteca,Pedir,Ajustes,Más,Recientes,Populares,Favoritos,Compartir'};
export const tr=(lang,word)=>{const i=keys.indexOf(word);return i<0||!table[lang]?word:table[lang].split(',')[i];};
