// Four rows of four. Only adjacent, different fruits can exchange places.
export const adjacent=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<16&&b>=0&&b<16&&Math.abs(a%4-b%4)+Math.abs((a>>2)-(b>>2))===1
const edges=[],lines=[]
for(let i=0;i<16;i++)for(const d of [1,4]){
 if(adjacent(i,i+d))edges.push([i,i+d])
 if(adjacent(i,i+d)&&adjacent(i+d,i+2*d))lines.push([i,i+d,i+2*d])
}
export function matches(board){
 return lines.find(([a,b,c])=>board[a]===board[b]&&board[b]===board[c])
}
function swap(board,a,b){const v=board[a];board[a]=board[b];board[b]=v}
export function solution(board,depth){
 if(!depth)return null
 for(const [a,b] of edges){
  if(board[a]===board[b])continue
  swap(board,a,b)
  const rest=matches(board)?[]:solution(board,depth-1)
  swap(board,a,b)
  if(rest)return [16+a*16+b,...rest]
 }
 return null
}
// Prechecked layouts are rotated, reflected and recoloured by the table seed.
const layouts=[
'2302510231130544',
'3030251043451122',
'4321025300114235',
'0503512411202433',
'2234353104015102',
'4101052223013345',
'2430501122035341',
'1015224302543103',
'0302125344211035',
'3354101010222435',
'2321312440351005',
'1105240231423350',
'0130233524025141',
'3034212115320504',
'0240021134523513',
'0211430023314255',
'1304121040253352',
'5034310211352024',
'3201225534134010',
'3011120254324035',
'1055334431022021',
'0202411254305133',
'0231203231450154',
'0350014325421231',
'3015425033122041',
'4530112321020345',
'0130152352204341',
'5040135223031214',
'3020043512513124',
'5323251123404010',
'0131312004225543',
'3021353240541201',
'1250243001133254',
'1504533120023412',
'0134113502542302',
'0152431335220140'
]
export function newBoard(shuffle,key){
 const layout=layouts[shuffle(key+'-pattern',layouts.length)[0]]
 const palette=shuffle(key+'-fruit',6),sym=shuffle(key+'-turn',8)[0]
 const tiles=Array.from(layout,(_,i)=>{
  const x=sym&1?3-i%4:i%4,y=sym&2?3-(i>>2):i>>2
  return palette[layout[sym&4?x*4+y:y*4+x]]
 })
 return {tiles,moves:3,win:null,last:[]}
}
export function newTrip(shuffle,key){
 return {key,score:0,step:0,...newBoard(shuffle,key+'-0')}
}
// A swap is one atomic action, including in network play and saved match replays.
export function fruitMove(t,code,shuffle){
 if(code===-1)return 'done'
 if(t.win||!t.moves){
  if(code!==6)return false
  if(++t.step===3)return 'done'
  Object.assign(t,newBoard(shuffle,t.key+'-'+t.step))
  return 'next'
 }
 if(!Number.isInteger(code)||code<16||code>271)return false
 const a=(code-16)>>4,b=code%16
 if(!adjacent(a,b)||t.tiles[a]===t.tiles[b])return false
 swap(t.tiles,a,b);t.moves--;t.last=[a,b]
 t.win=matches(t.tiles)||null
 if(t.win)t.score++
 return 'swap'
}
export function fruitBot(t){
 if(t.skill==null)return 316
 if(t.result)return 6
 if(t.skill!==5)return -1
 if(t.win||!t.moves)return 6
 return solution(t.tiles,1)?.[0]??solution(t.tiles,2)?.[0]??solution(t.tiles,3)?.[0]??-1
}
