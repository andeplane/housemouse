import type { HouseItem } from '../catalog'
import { freighter, tower, launch, sailor } from './bricks'
import { titanic, titanicLow, iceberg } from './liner'
import { safe } from './safe'
import { keys, cuffs, papers } from './locks'
import { left, right } from './gloves'
import { moonBox, stones, cube, clip, beetle, charms, coins, purpleClip } from './shelf'
import { scissors, bottle, building } from './desk'

function shelf(id:string,label:string,make:HouseItem['make'],
  level:number,depth:number,x:number,angle=0): HouseItem {
  return {id:'skatter-'+id,label,make,at:[x,2.7765+.322*(level-1),-depth],yaw:Math.PI/2+angle}
}

export const items:HouseItem[]=[
  shelf('bro','Byggeskuta med bro',freighter,2,8.843,2.506),
  shelf('tarn','Byggeskuta med tårn',tower,2,9.232,2.514),
  shelf('lettbat','Lettbåt',launch,2,9.06,2.37),
  shelf('sjomann','Sjømann',sailor,2,9.061,2.516,.4),
  shelf('titanic','Titanic',titanic,3,8.875,2.37),
  shelf('titanic-lav','Titanic med lave fester',titanicLow,3,8.905,2.515),
  shelf('maner','Måneskrinet',moonBox,3,8.881,2.329),
  shelf('isfjell','Isfjell',iceberg(false),3,9.128,2.358),
  shelf('isflak','Lite isfjell',iceberg(true),3,9.149,2.511),
  shelf('stein','Lyse steiner',stones,3,9.26,2.514),
  shelf('nokler','Små sølvnøkler',keys,3,9.361,2.431),
  shelf('mynter','To gullmynter',coins,3,9.28,2.323),
  shelf('kube','Kube med røde krystaller',cube,4,8.77,2.435,.15),
  shelf('klype','Grønn klype',clip,4,8.932,2.485,.28),
  shelf('bille','Brun bille',beetle,4,9.06,2.485,-.25),
  shelf('hanske-v','Venstre keeperhanske',left,4,9.33,2.35,Math.PI-.105),
  shelf('hanske-h','Høyre keeperhanske',right,4,9.305,2.52,.15),
  {id:'skatter-anheng',label:'Myke anheng',make:charms,at:[2.586,3.565,-8.652],yaw:Math.PI/2},
  {id:'skatter-klype-lilla',label:'Lilla klype',make:purpleClip,at:[2.541,3.61,-9.397],yaw:Math.PI/2},
  {id:'skatter-flaske',label:'Blå drikkeflaske',make:bottle,at:[2.397,3.3025,-10.59]},
  {id:'skatter-saks',label:'Rød saks',make:scissors,at:[2.521,3.3025,-10.553],yaw:.42},
  {id:'skatter-byggeplass',label:'Byggeplass på pulten',make:building,at:[2.971,3.3025,-10.405],yaw:.18},
  {id:'skatter-brev',label:'Brev med sølvsnor',make:papers,at:[2.65,3.3025,-10.698]},
  {id:'skatter-handjern',label:'Håndjern',make:cuffs,at:[2.654,3.3061,-10.7]},
  {id:'skatter-safe',label:'Safen',make:safe,at:[2.944,3.3025,-10.681],
   boxes:[[-.07,.07,0,.19,-.063,.063]]},
]
