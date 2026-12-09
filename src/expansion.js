// New hand-authored outline geometry. Original catalog remains untouched.
const expansionGroups = {
 'Exploration':[
 ['waypoint','Waystone','M12 2 L19 8 L17 20 L7 20 L5 8 Z M12 6 L12 16 M9 11 L15 11'],
 ['mountain_pass','Mountain Pass','M2 20 L9 5 L14 15 L17 9 L22 20 Z M7 9 L9 12 L11 9'],
 ['cave','Cave Entrance','M2 21 L4 11 Q6 3 12 3 Q18 3 20 11 L22 21 Z M8 21 L8 14 Q12 7 16 14 L16 21'],
 ['bridge','Stone Bridge','M2 8 L22 8 M2 11 L22 11 M4 11 L4 21 M20 11 L20 21 M7 21 Q7 12 12 12 Q17 12 17 21'],
 ['lighthouse','Lighthouse','M8 21 L9 8 L15 8 L16 21 Z M8 8 L8 4 L16 4 L16 8 M7 4 L12 1 L17 4 M3 4 L1 6 M21 4 L23 6'],
 ['ship','Sailing Ship','M2 17 L22 17 L18 21 L6 21 Z M12 3 L12 17 M12 3 L4 14 L12 14 M14 5 L20 14 L14 14 Z'],
 ['anchor','Anchor','M12 6 L12 21 M8 4 Q8 1 12 1 Q16 1 16 4 Q16 7 12 7 Q8 7 8 4 M7 10 L17 10 M3 15 L3 18 Q12 25 21 18 L21 15'],
 ['watchtower','Watchtower','M5 22 L7 10 L17 10 L19 22 Z M5 10 L5 3 L8 3 L8 6 L11 6 L11 3 L14 3 L14 6 L17 6 L17 3 L20 3 L20 10 Z M10 22 L10 17 L14 17 L14 22'],
 ['footprints','Footprints','M6 3 Q10 3 10 8 Q10 12 7 12 Q4 12 4 8 Q4 5 6 3 Z M6 14 L9 14 L9 18 L6 18 Z M16 8 Q20 8 20 13 Q20 17 17 17 Q14 17 14 13 Q14 10 16 8 Z M16 19 L19 19 L19 23 L16 23 Z'],
 ['dungeon_gate','Dungeon Gate','M3 22 L3 10 Q3 2 12 2 Q21 2 21 10 L21 22 M7 22 L7 10 Q7 6 12 6 Q17 6 17 10 L17 22 M12 6 L12 22 M7 14 L17 14'] ],
 'Creatures':[
 ['dragon_head','Dragon Head','M3 7 L9 9 L7 2 L14 7 L20 3 L19 11 L22 15 L17 18 L12 16 L10 22 L5 18 L7 12 Z M15 11 L17 11'],
 ['wolf_head','Wolf Head','M3 3 L10 8 L14 8 L21 3 L20 16 L12 22 L4 16 Z M7 12 L10 14 M17 12 L14 14 M10 17 L14 17 L12 19 Z'],
 ['spider','Cave Spider','M9 11 Q6 15 9 20 Q12 23 15 20 Q18 15 15 11 Z M9 11 Q7 6 12 6 Q17 6 15 11 M9 13 L4 9 L2 5 M8 15 L3 14 L1 17 M9 18 L5 21 M15 13 L20 9 L22 5 M16 15 L21 14 L23 17 M15 18 L19 21'],
 ['bat','Night Bat','M12 9 L9 5 L9 12 L3 5 L1 16 Q5 12 8 19 L12 16 L16 19 Q19 12 23 16 L21 5 L15 12 L15 5 Z'],
 ['slime','Slime','M2 18 Q2 12 7 9 Q11 2 15 9 Q22 12 22 18 Q22 21 12 21 Q2 21 2 18 Z M8 15 L8 16 M16 15 L16 16 M10 19 L14 19'],
 ['mimic','Mimic Chest','M3 12 L21 12 L21 21 L3 21 Z M3 12 L5 4 L20 2 L21 8 Z M5 12 L8 15 L11 12 L14 15 L17 12 L20 15 M9 18 L15 18'],
 ['ghost','Wandering Ghost','M4 22 L4 11 Q4 3 12 3 Q20 3 20 11 L20 22 L16 18 L12 22 L8 18 Z M8 11 L8 13 M16 11 L16 13 M11 16 L13 16'],
 ['golem','Stone Golem','M8 2 L16 2 L19 8 L16 12 L8 12 L5 8 Z M6 12 L3 14 L2 20 L7 22 L9 14 M18 12 L21 14 L22 20 L17 22 L15 14 M10 16 L14 16 L15 22 L9 22 Z M9 7 L10 7 M14 7 L15 7'],
 ['serpent','Serpent','M18 3 Q23 4 21 8 L16 11 Q13 13 17 15 Q20 19 15 21 Q6 24 3 18 Q1 14 8 12 L12 11 M17 4 L19 4 M21 8 L23 10 M8 12 Q12 15 8 17'],
 ['owl','Forest Owl','M4 3 L10 7 L14 7 L20 3 L21 14 Q20 22 12 22 Q4 22 3 14 Z M6 11 Q8 7 10 11 Q8 15 6 11 Z M14 11 Q16 7 18 11 Q16 15 14 11 Z M10 15 L14 15 L12 18 Z'] ],
 'Weather':[
 ['sunrise','Sunrise','M3 18 L21 18 M6 18 Q6 11 12 11 Q18 11 18 18 M12 3 L12 7 M3 8 L6 11 M21 8 L18 11 M4 22 L20 22'],
 ['moon_phase','Crescent Moon','M19 3 Q8 1 4 10 Q0 20 12 22 Q19 22 22 15 Q10 18 10 9 Q10 4 19 3 Z'],
 ['rain_cloud','Rain Cloud','M5 13 Q1 13 2 9 Q3 6 7 7 Q9 1 15 4 Q19 4 19 8 Q23 8 22 13 Z M7 16 L5 20 M13 16 L11 22 M19 16 L17 20'],
 ['snow_cloud','Snow Cloud','M4 12 Q1 10 4 7 L8 7 Q10 2 15 4 Q18 4 19 8 Q23 8 22 12 Z M8 15 L8 21 M5 18 L11 18 M16 15 L16 21 M13 18 L19 18'],
 ['storm','Thunderstorm','M3 12 Q1 8 5 7 L8 7 Q9 2 15 4 Q19 4 19 8 Q23 8 21 12 Z M13 12 L9 17 L13 17 L10 23 L18 15 L14 15 Z'],
 ['wind','Gust','M2 8 L15 8 Q20 8 18 4 Q16 1 13 4 M2 12 L21 12 Q24 12 22 8 M2 16 L13 16 Q18 16 17 20 Q15 23 12 20'],
 ['fog','Fog','M4 9 Q1 6 5 5 L8 5 Q11 1 15 3 Q19 3 19 7 L22 9 Z M2 13 L22 13 M4 17 L20 17 M2 21 L22 21'],
 ['tornado','Tornado','M2 4 L22 4 M4 8 L20 8 M6 12 L18 12 M8 16 L16 16 M10 20 L14 20'],
 ['eclipse','Eclipse','M12 2 Q22 2 22 12 Q22 22 12 22 Q2 22 2 12 Q2 2 12 2 Z M16 4 Q8 3 6 12 Q6 20 15 20 Q9 12 16 4 Z'],
 ['rainbow','Rainbow','M2 19 Q2 3 12 3 Q22 3 22 19 M6 19 Q6 7 12 7 Q18 7 18 19 M10 19 Q10 11 12 11 Q14 11 14 19'] ],
 'Game Systems':[
 ['skill_tree','Skill Tree','M12 3 L12 10 M5 15 L5 10 L19 10 L19 15 M12 10 L12 15 M9 1 L15 1 L15 5 L9 5 Z M2 15 L8 15 L8 21 L2 21 Z M9 15 L15 15 L15 21 L9 21 Z M16 15 L22 15 L22 21 L16 21 Z'],
 ['dice','Dice Roll','M4 4 L20 4 L20 20 L4 20 Z M8 8 L8 9 M16 8 L16 9 M12 12 L12 13 M8 16 L8 17 M16 16 L16 17'],
 ['trophy','Achievement Trophy','M7 3 L17 3 L17 9 Q17 15 12 15 Q7 15 7 9 Z M7 5 L2 5 L2 9 Q2 12 7 12 M17 5 L22 5 L22 9 Q22 12 17 12 M12 15 L12 20 M7 22 L17 22 L17 20 L7 20 Z'],
 ['hourglass','Cooldown','M5 2 L19 2 M5 22 L19 22 M7 2 L7 7 L12 12 L7 17 L7 22 M17 2 L17 7 L12 12 L17 17 L17 22'],
 ['save_slot','Save Slot','M3 3 L17 3 L21 7 L21 21 L3 21 Z M7 3 L7 10 L16 10 L16 3 M7 21 L7 14 L17 14 L17 21'],
 ['party','Party Members','M12 2 Q16 2 16 6 Q16 10 12 10 Q8 10 8 6 Q8 2 12 2 Z M5 22 L5 16 Q12 10 19 16 L19 22 Z M5 5 Q2 5 2 9 Q2 12 5 12 M19 5 Q22 5 22 9 Q22 12 19 12'],
 ['dialogue_choice','Dialogue Choice','M2 3 L22 3 L22 16 L13 16 L7 22 L7 16 L2 16 Z M6 8 L18 8 M6 12 L15 12'],
 ['craft_queue','Crafting Queue','M3 4 L9 4 L9 10 L3 10 Z M12 7 L22 7 M3 14 L9 14 L9 20 L3 20 Z M12 17 L22 17 M5 7 L7 7 M5 17 L7 17'],
 ['fast_travel','Fast Travel','M2 6 L9 6 L9 2 L16 9 L9 16 L9 12 L2 12 Z M14 17 L20 17 L20 13 L23 19 L20 23 L20 21 L14 21 Z'],
 ['difficulty','Difficulty Meter','M3 20 L3 15 L7 15 L7 20 Z M10 20 L10 10 L14 10 L14 20 Z M17 20 L17 4 L21 4 L21 20 Z'] ]
};
export const expansionAssets=Object.entries(expansionGroups).flatMap(([category,items])=>items.map(([id,name,p])=>({id:`forge_${id}`,n:`forge_${id}`,name,category,tags:[...name.toLowerCase().split(' '),category.toLowerCase(),'expansion'],pack:'Workshop Expansion',style:'Outline',p})));
