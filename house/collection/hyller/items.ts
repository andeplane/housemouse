import type { HouseItem } from '../catalog'
import { billy, boards } from './billy'
import { books, bottle, thinBooks } from './books'
import { cactus, dance } from './cactus'
import { camel } from './camel'
import { pickaxe, sabre, sword, woodenSword } from './toys'
import { crown, frame, owl, plant } from './decor'
import { brickLine } from './bricks'
import { keepsake, puzzlePiece, cards, diamond, diceGames, planeGame, puzzlesLeft, puzzlesRight } from './games'

// Local +x runs right across the shelf and +z points towards the bed ladder.
function item(id:string, label:string, make:HouseItem['make'],
  x:number, y:number, z:number): HouseItem {
  return { id:'hyller-'+id, label, make, at:[4.30-z,2.56+y,-7.313+x], yaw:-Math.PI/2 }
}

export const items: HouseItem[] = [
  { ...item('billy','Bokhylle med åpne skapdører',billy,0,0,0), boxes: boards },
  item('hakke','Pikselhakke',pickaxe,-.137,.106,-.0475),
  item('tresverd','Sverd med tregrep',woodenSword,-.122,.082,-.088),
  item('sabel','Sabel med håndbøyle',sabre,-.022,.082,.003),
  item('sverd','Pikselsverd',sword,-.127,.082,.105),
  item('flyspill','Flyspill',planeGame,.243,.082,-.105),
  item('puslespill','Puslespillstabel',puzzlesLeft,-.174,.356,.01),
  item('spillstabel','Spill med bæresnor',puzzlesRight,.174,.356,.005),
  item('diamanten','Diamantjakten',diamond,-.146,.61,.066),
  item('kort','Fem kortstokker',cards,.116,.61,.07),
  item('terning','Terning- og magnetspill',diceGames,.259,.61,.028),
  item('boker','Barnebøker',books(18),-.137,.926,.021),
  item('bildeboker','To røde bildebøker',thinBooks,.177,.926,.033),
  item('flaske','Glitterflaske',bottle,.31,.926,-.057),
  item('brikke','Den løse puslespillbrikken',puzzlePiece,.305,.926,.09),
  item('skrin','Lite skrin med grønn terning',keepsake,-.25,1.309,.038),
  item('kamel','Glitrende kamel',camel,-.062,1.309,.07),
  item('romramme','Bilderamme med astronaut',frame,.185,1.309,.035),
  item('krone','Kongekrone',crown,.011,1.591,.024),
  item('hylleboker','Bøker ved kronen',books(5),-.272,1.591,.021),
  item('ugle','Myk ugle',owl,.2,2.02,.008),
  item('plante','Potteplante',plant,-.269,2.02,.02),
  { ...item('kaktus','Dansende kaktus',cactus,-.071,2.02,.075), animate:dance },
  { id:'hyller-byggelek', label:'Byggerekka på vegghylla',
    make:brickLine, at:[2.514,2.7765,-9.024], yaw:Math.PI/2 },
]
