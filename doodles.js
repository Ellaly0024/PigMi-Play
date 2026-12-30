(() => {
  'use strict';
  // No paint-server IDs or external filters: sketches can share one notebook page.
  const cream='#fffbeb', white='#fffef7', bark='#95644d', ink='#7c5342', mint='#64b59a',
    pine='#478e79', leaf='#99c578', rose='#f48085', pink='#f9b0ac', yellow='#ffd26e',
    amber='#e4994c', sky='#83bed5', navy='#567f9e', lilac='#baa7da';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const pen=(fill,edge,width)=>' fill="'+fill+'"'+(edge?' stroke="'+edge+'" stroke-width="'+width+'"':'');
  const path=(d,c,e,w=1.5)=>'<path d="'+d+'"'+pen(c,e,w)+'/>';
  const line=(d,c=ink,w=1.5)=>path(d,'none',c,w);
  const oval=(x,y,r,h,c,e,w=1.5)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"'+pen(c,e,w)+'/>';
  const dot=(x,y,r,c)=>oval(x,y,r,r,c);
  const box=(x,y,w,h,r,c,e,b=1.6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+pen(c,e,b)+'/>';
  const group=(x,y,art,size=1,tilt=0)=>'<g transform="translate('+x+' '+y+') rotate('+tilt+') scale('+size+')">'+art+'</g>';
  const tint=(a,art)=>'<g opacity="'+a+'">'+art+'</g>';
  const star=(x,y,r,c=yellow)=>group(x,y,path('M0-10 Q1-2 8 0 Q1 1 0 10 Q-2 2 -8 0 Q-2-2 0-10Z',c,white,1),r/10,9);
  const heart=(x,y,r,c=rose)=>group(x,y,path('M0-3 C-6-15 -17-5 -7 5 L0 11 Q12 3 10-4 Q8-12 0-3Z',c,white,1.4)+line('M-6-3q0-2 2-2',white,1.6),r/10,-12);
  const cloud=(x,y,size,c=white)=>group(x,y,path('M-32 7Q-38-3-25-4Q-20-17-8-11C2-30 19-20 18-5Q32-10 32 4Q29 12-32 7Z',c)+line('M-24 3q8 2 19 1m6 0h5','#b9dfe5',2),size);
  const flower=(x,y,r,c)=>group(x,y,repeat(7,i=>group(0,0,oval(0,-6,3.8,5.6,c),1,51*i))+dot(0,0,4,c===yellow?bark:yellow)+dot(-1,-1,1.1,cream),r/11);
  const leaves=(x,y,r,tilt=0)=>group(x,y,path('M0 0Q-18 3-17-16Q-1-14 0 0',leaf)+path('M0 0Q-5-20 7-25Q16-10 0 0',mint)+path('M1 0Q7-14 20-10Q19 2 1 0',pine)+line('M-10-9L0 0L5-16M0 0L12-6','#e3edaf',1.3),r,tilt);
  const mug=(x,y,c=mint)=>group(x,y,line('M8-14Q25-16 20-6Q19-2 11-3',pine,4)+
    path('M-13-17L-11-3Q-8 2 9 0Q14-2 13-17Z',c,pine)+oval(0,-17,13,3.4,bark,cream,2)+heart(1,-8,4,white)+line('M-5-24q-5-4 0-10m6 11q5-4 1-9',white,2.6));
  const pot=group(0,0,leaves(0,-17,1.1)+path('M-12-17L-9-2Q0 2 9-2L12-17Z','#efa06f',bark)+box(-14,-20,28,6,2,'#ffbf8e',bark)+line('M-6-9l4 3 3-4 3 3 3-3',cream,2));
  const sun=x=>group(x,27,repeat(9,i=>group(0,0,line('M0-17v-3',amber,2.2),1,40*i))+dot(0,0,13,yellow)+line('M-9-4Q-6-10 0-10',cream,2));
  const windowpane=group(258,22,box(-5,-5,57,70,8,'#ffd7a4','#cd9060')+box(0,0,47,60,4,'#aadce9')+
    cloud(26,25,.5)+path('M0 47Q14 35 20 49Q36 32 47 42V60H0Z',leaf)+line('M23 0v60M0 30h47',white,3)+
    line('M5 19l10-12M7 25l3-4m20 23l5-6',white,2)+box(-9,61,65,6,3,'#e9a16c',bark));
  const desk=path('M10 94Q154 89 320 94L325 121Q224 138 14 124Z','#f8d6a7')+
    line('M16 120Q152 127 318 119M21 100L52 99M238 117h40m11 0h17','#dfae7e',1.7);

  function garden(accent) {
    const berry=(x,y,t)=>group(x,y,path('M0 14C-4 12-17 3-11-7Q-8-13 0-10Q10-15 12-6Q14 5 0 14Z','#f36c69','#c9534f')+
      path('M-12-8L-3-12L-7-18L2-14L7-18L6-12L12-9L5-7L-1-3L-4-8Z',pine)+
      line('M-6-3l1 2m8-3v2M0 3v2m7-7v1',cream,1.8),.92,t);
    const field=path('M8 90Q70 45 152 73Q220 41 321 78L318 108L183 119L14 112Z','#b6d791')+
      path('M5 109Q43 66 165 91Q238 85 314 91L320 119Q171 146 11 119Z','#d7e99b')+
      repeat(2,j=>group(j?242:14,0,line('M0 71h74M0 85h74',cream,6)+repeat(4,i=>group(i*19+4,58,path('M-5 33L-5 1L0-5L5 1V33Z',white),1,i%2?3:-2))));
    const planter=group(70,120,path('M-44-27L-40-1Q-9 6 38 0L44-29Z','#d99160',bark,2)+box(-47,-30,94,8,3,'#fab683',bark)+
      line('M-16-20v18m31-18v18M-33-11h9M21-7h4','#ac694b',1.5)+dot(-37,-16,2,cream)+dot(32,-16,2,cream)+
      leaves(-26,-28,.92,-11)+leaves(-3,-29,1.35)+leaves(23,-27,1.1,21)+flower(-32,-48,7,cream)+flower(-2,-60,8,white)+berry(-19,-26,9)+berry(12,-19,-11)+berry(31,-34,21));
    const stalk=(x,y,r)=>line('M'+x+' 115q-8-24 0-'+(115-y),pine,3)+leaves(x-3,y+32,.89)+flower(x,y,r,yellow)+dot(x,y,r*.44,bark)+
      repeat(6,i=>group(x,y,dot(0,-r*.26,1.1,amber),1,i*60));
    return field+planter+stalk(269,52,22)+stalk(300,79,15)+leaves(273,117,1.2)+flower(260,115,7,white)+flower(286,118,6,accent);
  }
  const sea=path('M9 77Q90 72 196 77Q230 73 321 76L317 111Q253 139 15 121Z','#8ed9d5')+
    path('M8 105Q20 98 37 103Q47 93 61 100Q74 94 85 102Q153 85 164 106L312 107L317 120Q202 143 13 124Z','#60c0c6')+
    line('M18 87q10-5 20-1m56-5l8 1m-40 35q4-3 17-1m-48-5l13 1M284 87l7-1m5 0h4m-33 31h21',cream,2.8);
  const pier=path('M112 92L316 91L317 120Q300 126 97 124Z','#efbf86',bark)+
    line('M103 115L316 113M133 94l-9 21m47-21l-4 20m59-18l3 18m43-18l7 16',bark,2)+
    line('M110 99h20m99 7h14m32-7h34',cream,2.3);
  function fishing(accent) {
    const fish=group(59,84,path('M-15 0L-30-12Q-27 0-31 12L-15 6Q2 23 18 4Q19-10-4-11Q-12-11-15 0Z',accent,bark)+
      line('M-10-6Q-4 0-10 6M-3-8Q2 0-2 8',cream,3)+dot(10,-1,2.4,ink),1.07,-30);
    const bucket=group(277,110,path('M-17-24L-12-1Q0 4 12-1L17-24Z',sky,navy)+oval(0,-24,18,5,navy,cream,2)+line('M-15-16C-20-49 19-49 15-16',navy,2)+star(0,-10,7),1,5);
    return sea+pier+bucket+line('M152 98Q111 22 66 38',bark,4)+line('M66 38L69 64',navy,1.1)+dot(66,38,3,amber)+
      line('M20 72l6 3m25-16l4 4m26 23l6-3M28 98l-5 5',sky,3)+fish+
      oval(91,106,11,3,'none',white)+oval(91,99,4,8,white,navy)+dot(91,94,4,rose);
  }
  function travel(accent) {
    const balloon=group(64,48,path('M-6 32C-58-20 0-44 22-18Q40 1 8 32Z',accent,bark)+
      path('M-3 31Q-28-16 0-28Q31-18 4 31Z',cream)+path('M-2 31Q-9-11 0-28Q9-7 2 31Z',yellow)+
      line('M-8 31l4 12M9 31l-5 12',ink,1.6)+box(-8,41,16,11,2,'#d49861',bark)+line('M-5 45h10',cream,2),1,-8);
    const luggage=group(273,111,box(-10,-43,20,18,4,'none',bark,4)+box(-24,-33,48,35,6,yellow,bark,2)+
      line('M-15-31V1M15-31V0',bark,3)+box(-10,-20,17,13,2,white)+heart(-1,-14,5)+dot(11,-23,5,mint),1,7);
    return sea+pier+balloon+luggage+cloud(34,68,.6);
  }
  function study(accent) {
    const book=(x,y,c,t)=>group(x,y,box(-33,-10,66,11,4,c,bark)+box(-27,-7,58,5,2,cream)+line('M-25-4h36','#efcc96',1),.93,t);
    const open=group(91,108,path('M-43 2L-34-24Q-13-28 0-15Q20-28 37-22L44 4Q23 2 0 10Q-16 4-43 2Z',mint,pine,2)+
      path('M-38-2L-31-25Q-16-29 0-17Q24-30 33-24L39 1Q13-3 0 6Q-20-4-38-2Z',white,bark)+
      line('M0-16V6M-28-19l18 4m-21 3l20 3m-21 3l13 1M8-14l19-4m-19 10l21-4M8-3l13-3','#ddb886',1.6)+path('M4-14L8-16L11 13L8 10L5 13Z',rose),1,4);
    return windowpane+desk+group(275,107,pot,1.1,2)+book(59,106,lilac,-3)+book(54,95,accent,4)+book(61,84,mint,-5)+
      dot(52,62,13,rose)+line('M52 51l-4-9',bark,2.2)+leaves(49,48,.39,-20)+line('M43 60l3-4',white,3)+open;
  }
  function work(accent) {
    const screen=group(67,102,box(-40,-61,83,59,6,navy,ink,2)+box(-34,-55,71,47,3,'#35536e')+
      line('M-25-46h18m7 0h20M-23-18h10M1-26h14',yellow,3.4)+line('M-18-39h10m7 0h20M-25-26h15',mint,3.6)+
      line('M-19-32h26m5 0h18M-6-18h25',pink,3.2)+path('M-38-3H42L69 10Q65 15 57 15H-12L-38 1Z','#ccdbec',navy)+
      path('M-26 0H40L53 6H-14Z',navy)+line('M13 10h17',white,2.7),1,-5);
    return desk+screen+group(268,105,mug(0,0,accent),1.21)+
      line('M280 120l29-10',bark,6)+line('M281 120l28-10',yellow,3)+
      group(281,40,box(-14,-14,28,28,4,cream,amber)+star(0,1,10),1,12);
  }
  function room(accent) {
    const chair=group(69,111,box(-34,-63,68,51,14,pink,bark)+
      box(-38,-30,76,24,9,accent,bark)+box(-43,-38,15,27,7,pink,bark)+box(28,-37,16,25,7,pink,bark)+
      line('M-29-5l-2 8M30-5l2 8',bark,5)+line('M-20-22h40',cream,2)+
      group(-5,-43,box(-16,-13,32,24,5,cream,amber)+heart(0,0,8),1,-9));
    return windowpane+path('M9 90L319 91V120Q160 144 9 118Z','#f4ce9e')+oval(173,116,91,14,'#ffbcae')+
      oval(173,116,80,10,'none',cream,1.8)+chair+group(285,116,pot,1.27)+flower(284,59,9,yellow)+flower(301,67,6,white);
  }
  function care(accent) {
    const duck=group(63,101,path('M-31-9Q-23 1-6-8C-21-31 13-45 19-24Q23-13 15-9Q33 10 9 14Q-29 19-31-9Z',yellow,amber,2)+
      path('M17-20L29-17Q27-11 17-13Z','#ee924f')+dot(10,-22,2,ink)+
      path('M-18-2Q-13 9 3 4Q10 2 5-4Q-2-9-18-2Z','#ffb943')+dot(6,-16,3,pink),1,7);
    const bubbles=repeat(10,i=>{
      const x=[29,45,99,80,116,275,262,300,276,299][i], y=[64,41,57,26,84,82,36,66,56,24][i];
      const r=[9,11,6,5,9,7,6,9,14,5][i];
      return oval(x,y,r,r,'#edfaff',sky)+dot(x-r*.4,y-r*.4,r*.26,white)+dot(x+r*.24,y+r*.46,r*.24,accent);
    });
    return bubbles+oval(165,114,145,16,'#c8edea')+duck+group(278,115,box(-11,-26,22,28,6,accent,bark)+
      box(-5,-32,10,6,2,cream,bark)+line('M0-33v-6h-11m11 0h9',pine,3)+heart(0,-13,6,white),1,5);
  }
  function snack(accent) {
    const blanket=path('M11 73Q65 60 128 75Q228 46 318 73L322 120Q173 136 9 121Z','#b7d88e')+
      box(25,94,282,33,8,cream)+tint(.48,repeat(13,i=>box(33+i*21,94,10,33,1,pink))+
      box(25,98,282,9,2,rose)+box(25,115,282,9,2,rose));
    const apple=group(40,81,path('M0-13C-21-23-24 7-7 14Q-3 16 1 13C18 20 27-25 0-13Z','#f56966',bark)+
      line('M0-10q0-7-4-11',ink,2.6)+path('M-2-15Q0-26 14-22Q8-13-2-15Z',pine)+line('M-11-4q0-4 4-5',cream,3),1,-9);
    const berry=(x,y,t)=>group(x,y,path('M0 12Q-20-5-6-10Q-3-11 0-9C14-16 14 1 0 12Z',rose,'#cc5554')+
      path('M-11-8L-4-12L-4-16L2-12L7-14L6-10L10-8L3-7L-1-4L-3-8Z',pine)+line('M-5-3v1M4-4v2M0 2v1',cream,1.8),1,t);
    const cake=group(73,111,path('M-23-25L-16 0Q0 4 16 0L22-25Z',accent,bark,2)+line('M-13-18l3 14M0-16v14M13-18L10-4',cream,3)+
      path('M-21-32Q-27-40-13-44Q-15-52 4-56Q3-50 10-48Q25-44 19-34Q34-24 19-21Q9-16 3-22Q-6-15-13-22Q-31-19-21-32Z',white,bark,2)+
      line('M-22-32Q-10-28 9-35M-13-44Q-11-39 6-43',pink,3)+dot(-3,-55,7,rose)+line('M-3-60q1-7 8-8',pine,2),1,-5);
    const rice=group(274,104,path('M-24-9C-24-22-11-43 0-43C12-44 30-16 23-5Q18 3-13 1Q-25 1-24-9Z',white,bark,2)+
      box(-10,-15,20,17,2,'#406958')+line('M-14-22l2-3M-2-36l2 1M12-24l3 2',amber,2.2)+heart(0,-7,4,cream),1,6);
    return blanket+apple+cake+berry(109,100,18)+berry(94,114,-21)+berry(48,114,23)+
      oval(273,106,35,8,white,pine)+rice+leaves(302,88,.64,11)+flower(300,69,8,white)+flower(24,113,6,yellow)+star(92,51,7);
  }
  function cuddle(accent) {
    const letter=group(72,87,box(-44,-28,88,57,6,cream,bark,2)+line('M-40 25L-7-1M41 26L9-3','#eaba82',2)+
      path('M-43-24L-6 5Q0 10 6 5L43-24Q43-28 37-28L-37-28Q-43-28-43-24Z',white,bark,1.8)+
      oval(0,2,13,13,'#ec7970','#bf554a')+heart(0,2,8,cream)+line('M-35 20l4-3M34 18l-7-5',yellow,2.5),1,-9);
    const bouquet=group(274,110,line('M-3 8Q0-27-16-44M-1 5Q-6-35 0-60M-6 5Q2-29 18-40',pine,2.7)+leaves(-3,-27,1.5,6)+
      flower(0,-57,15,white)+flower(-21,-42,13,white)+flower(16,-40,12,white)+flower(-3,-31,11,yellow)+
      path('M-3-19Q-28-36-21-15Q-16-10-3-19Q20-4 16-24Q13-31-3-19Z',rose,bark)+
      line('M-5-18l-11 14M-3-18L9-7',rose,5)+dot(-3,-19,4,pink),1,10);
    return oval(167,113,144,16,'#ffd3c4')+letter+bouquet+heart(48,42,12)+heart(77,27,8,accent)+heart(97,44,6)+
      flower(36,114,12,white)+flower(55,122,7,yellow)+star(303,35,8)+heart(249,28,9)+heart(307,103,7,accent);
  }
  function quiet(accent) {
    const moon=group(66,56,path('M10-34C-41-43-45 21-6 29Q23 35 34 8C-3 21-15-11 10-34Z',yellow,amber)+
      line('M-24-12q1-5 5-8',cream,3)+line('M-18 5q3 5 8 1',ink,1.7)+oval(-20,11,4,2,pink),1,-6);
    return moon+cloud(70,96,1.24)+cloud(253,88,1.28)+cloud(117,116,.89)+cloud(207,115,1.17)+
      star(87,48,12)+star(287,54,14)+star(240,32,9,accent)+line('M286 17v22m-47-23v6',white,1.2);
  }

  const scenes={garden,travel,fish:fishing,study,work,room,care,snack,cuddle,quiet};
  globalThis.PigSketch=(kind,outfit,seed)=>{
    const scene=Object.prototype.hasOwnProperty.call(scenes,kind)?scenes[kind]:quiet;
    let state=(seed|0)>>>0;
    const random=n=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return Math.floor(state/4294967296*n);
    };
    const palette=(seed>>>0)%4;
    const accent=[rose,mint,lilac,'#f69e66'][palette];
    const night=scene===quiet;
    const outside=[garden,travel,fishing,snack].includes(scene);
    const tone=night?'#c1c6eb':outside?['#bfe4ef','#c4f2e5','#dbdef9','#ffe0c9'][palette]:scene===care?'#ffdddd':'#ffe7be';
    const wash=path('M10 24Q66 4 140 12T309 15L320 45L315 66L322 91L300 116Q170 129 17 111L11 99L16 68Z',tone)+
      tint(.44,repeat(12,i=>line('M'+(7+random(24))+' '+(20+i*8)+'q126 '+(random(25)-12)+' 288 -2',tone,13)))+
      tint(.22,repeat(13,()=>line('M'+random(260)+' '+(10+random(102))+'q28 1 '+(24+random(32))+' -3',white,1+random(3))));
    const pig=Number.isInteger(outfit)&&outfit>=1&&outfit<=10?outfit:0;
    const href='./assets/'+(!pig?'portrait':pig===10?'lab-coat':'suit'+pig)+'.png';
    const size=pig===10?117:pig?114:99;
    const x=scene===fishing?197:181+random(7);
    const y=night?106:114;
    // Retain the pet silhouette and its clothing, including the original transparencies.
    const hero=oval(x,y-1,45,6,night?'#a4abda':'#aa7c523d')+
      group(x,y+(pig && pig!==10?5:0),'<image href="'+href+'" x="'+(-size/2)+'" y="'+(-size+5)+'" width="'+size+'" height="'+size+'"/>',1,random(5)-2);
    const details=star(113+random(14),29+random(12),8)+star(238+random(7),64+random(12),6,white)+heart(x-53,56+random(10),6)+
      repeat(7,()=>dot(96+random(149),16+random(16),random(2)+1,random(2)?white:amber))+
      (scene===garden?repeat(9,()=>flower(14+random(292),119+random(9),3+random(3),random(2)?white:yellow)):'');
    const skyArt=outside?sun(scene===garden?31+random(27):258+random(24))+cloud(112,23,.69)+cloud(304,53,.56):'';
    const foam=scene===care?repeat(9,i=>dot(101+i*16,114+random(6),6+random(7),white)):'';
    return '<svg class="pig-sketch" xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 330 140" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
      box(0,0,330,140,4,'#fffbf1')+wash+skyArt+scene(accent)+hero+details+foam+'</svg>';
  };
})();
