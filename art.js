'use strict';

window.MineArt = (() => {
  const width = 576;
  const height = 248;
  const ground = 94;
  const pivot = { x: 298, y: 87 };
  const ores = {
    small: { value: 100, radius: 7, speed: 92 },
    large: { value: 250, radius: 13, speed: 49 },
    gem: { value: 400, radius: 8, speed: 100 },
    rock: { value: 25, radius: 11, speed: 43 },
  };
  const scenes = {
    day: {
      ridge: '#b3e6f1',
      mountain: ['#70bad2', '#8ecde0', '#dcf1f2'],
      clouds: [[33, 14, 1, true], [154, 25, .75], [253, 11, 1.12, true], [376, 21, .74], [472, 12, 1, true]],
      cloud: ['#bde9f4', '#dff6fc', '#fffdfa', '#fffdfa', '#fffdfa'],
      pine: ['#287759', '#439a66', '#6e5136', '#62ad72'],
      distantPine: ['#6ba9a1', '#82b8a2', '#6e9690'],
      cabin: ['#b8753f', '#e5ac5e', '#d19350', '#d19350', '#a65035', '#d07149', '#c46442', '#ffe19a'],
      grass: ['#355f37', '#4a973e', '#76b84c', '#345e37', '#4a903c', '#a6ce5f'],
      flowers: ['#ffe38b', '#ffe38b', '#fff4bc', '#ffcf58', '#ffe38b', '#fff0a0', '#fff2aa', '#ffe38b', '#ffe38b'],
      plants: ['#397549', '#3f8146', '#6da94e', '#a1c963'],
      soil: ['#ad6b45', '#c48553', '#945339', '#9e5d3f', '#754231', '#804a35', '#6a3b2e'],
      grain: ['#f6bd78', '#552d29'],
      pebbles: ['#8f5137', '#cd905c', '#663b2e', '#a16447'],
    },
    night: {
      ridge: '#485e83',
      mountain: ['#273557', '#3f5076', '#6a7b9b'],
      clouds: [[43, 22, 1, true], [144, 14, .68], [247, 33, .94, true], [369, 25, .65], [504, 42, .98, true]],
      cloud: ['#384569', '#435476', '#53668b', '#596f94', '#697da2'],
      pine: ['#1d353d', '#335550', '#574747', '#52706c'],
      distantPine: ['#334b63', '#456079', '#455267'],
      cabin: ['#764b3c', '#a5744b', '#99634a', '#8e5c45', '#694656', '#9b6870', '#865967', '#ffdc82'],
      grass: ['#223d3c', '#355a4f', '#57796b', '#223d3c', '#355a4f', '#80a08b'],
      flowers: Array(9).fill('#a99377'),
      plants: ['#3e6058', '#2d4844', '#48695f', '#62877b'],
      soil: ['#57475e', '#69596b', '#44384f', '#4e4157', '#302d45', '#39344d', '#29273c'],
      grain: ['#ab929e', '#201c31'],
      pebbles: ['#42364c', '#806b7d', '#29273c', '#554862'],
    },
  };

  function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function shape(ctx, color, points, step = 1) {
    const low = Math.min(...points.map(([, y]) => y));
    const high = Math.max(...points.map(([, y]) => y));
    for (let y = low; y < high; y += step) {
      const line = y + step / 2;
      const cuts = [];
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        if ((ay <= line && line < by) || (by <= line && line < ay)) {
          cuts.push(ax + (line - ay) * (bx - ax) / (by - ay));
        }
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const left = Math.round(cuts[i] / step) * step;
        const right = Math.round(cuts[i + 1] / step) * step;
        rect(ctx, color, left, y, right - left, Math.min(step, high - y));
      }
    }
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function cloud(ctx, [shadow, underside, body, top, crown], night, x, y, size, wide = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    const end = wide ? 64 : 49;
    rect(ctx, shadow, 5, 17, end - 9, night ? 4 : 5);
    rect(ctx, underside, 0, 14, end, 5);
    rect(ctx, body, 0, 12, end, 4);
    rect(ctx, body, 5, 8, end - 10, 6);
    rect(ctx, top, 12, 4, 29, 8);
    rect(ctx, crown, 19, 0, 14, 6);
    if (wide) rect(ctx, top, 45, 5, 10, 7);
    if (night) rect(ctx, '#758bab', 15, 4, 9, 1);
    else rect(ctx, body, 9, 16, 18, 2);
    ctx.restore();
  }

  function mountain(ctx, [shadow, light, snow], x, y, w, h) {
    shape(ctx, shadow, [[x, y+h], [x+w*.40, y], [x+w*.50, y+4], [x+w, y+h]], 2);
    shape(ctx, light, [[x, y+h], [x+w*.40, y], [x+w*.50, y+4], [x+w*.46, y+h]], 2);
    shape(ctx, snow, [[x+w*.25, y+h*.36], [x+w*.40, y], [x+w*.50, y+4], [x+w*.67, y+h*.38], [x+w*.54, y+h*.26], [x+w*.47, y+h*.37], [x+w*.40, y+h*.23]], 2);
  }

  function pine(ctx, [leaf, light, trunk, highlight], x, y, w, h) {
    rect(ctx, trunk, x - 1, y - 7, 3, 7);
    shape(ctx, leaf, [[x, y-h], [x+w*.31, y-h*.58], [x+w*.21, y-h*.58], [x+w*.43, y-h*.34], [x+w*.31, y-h*.34], [x+w*.52, y-4], [x-w*.52, y-4], [x-w*.31, y-h*.34], [x-w*.43, y-h*.34], [x-w*.21, y-h*.58], [x-w*.31, y-h*.58]], 1);
    shape(ctx, light, [[x, y-h], [x, y-4], [x-w*.52, y-4], [x-w*.31, y-h*.34], [x-w*.43, y-h*.34], [x-w*.21, y-h*.58], [x-w*.31, y-h*.58]], 1);
    if (highlight) {
      rect(ctx, highlight, x-4, y-h*.49, 3, 1);
      rect(ctx, highlight, x-7, y-8, 5, 1);
    }
  }

  function cabin(ctx, [wall, top, middle, bottom, roof, roofTop, roofEdge, windowLight], night) {
    rect(ctx, '#603b2c', 41, 74, 47, 17);
    rect(ctx, wall, 43, 73, 43, 15);
    rect(ctx, top, 44, 75, 40, 3);
    rect(ctx, middle, 44, 80, 40, 3);
    rect(ctx, bottom, 44, 85, 40, 2);
    rect(ctx, '#644135', 73, 58, 6, 11);
    rect(ctx, '#926051', 72, 58, 9, 3);
    shape(ctx, '#603a29', [[36, 75], [53, 60], [73, 60], [93, 75]], 1);
    shape(ctx, roof, [[40, 72], [54, 61], [72, 61], [88, 72]], 1);
    rect(ctx, roofTop, 49, 65, 28, 2);
    rect(ctx, roofEdge, 44, 69, 39, 2);
    rect(ctx, '#593727', 62, 76, 10, 15);
    rect(ctx, '#825332', 64, 78, 6, 12);
    rect(ctx, '#ecb760', 68, 84, 1, 1);
    if (night) {
      rect(ctx, '#ffdc7940', 44, 75, 14, 11);
      rect(ctx, '#ffd8782c', 46, 73, 10, 15);
    }
    rect(ctx, '#69432b', 47, 77, 9, 7);
    rect(ctx, windowLight, 49, 78, 5, 4);
    rect(ctx, '#815d3f', 51, 78, 1, 4);
    rect(ctx, '#d69750', 60, 90, 15, 2);
  }

  function surface(ctx, rand, scene, night) {
    const [base, grass, top, grassShadow, grassLight, highlight] = scene.grass;
    const [stem, leaf, leafLight, leafTip] = scene.plants;
    rect(ctx, base, 0, 88, width, 14);
    rect(ctx, grass, 0, 89, width, 9);
    rect(ctx, top, 0, 89, width, 4);
    for (let x = 0; x < width; x += 3) {
      const roll = rand();
      if (roll > .49) rect(ctx, roll > .85 ? grassShadow : grassLight, x, 97, 3, roll > .76 ? 5 : 2);
      if (roll < .32) rect(ctx, highlight, x, 89, 2, 1);
    }
    cabin(ctx, scene.cabin, night);
    [8, 27, 103, 154, 234, 345, 394, 449, 558].forEach((x, i) => {
      rect(ctx, stem, x, 85, 1, 5);
      rect(ctx, scene.flowers[i], x-1, 84, 3, 2);
    });
    for (const x of [16, 123, 179, 215, 354, 365, 405, 468, 534, 551, 568]) {
      rect(ctx, leaf, x, 86, 1, 3);
      rect(ctx, leafLight, x+2, 85, 1, 5);
      rect(ctx, leafTip, x+3, 87, 2, 2);
    }
    rect(ctx, '#705039', 491, 84, 14, 5);
    rect(ctx, '#8c6e51', 493, 82, 11, 5);
    rect(ctx, '#b09868', 495, 82, 5, 2);
    rect(ctx, '#5c4935', 506, 86, 6, 3);
    rect(ctx, '#a7895f', 507, 85, 4, 2);
  }

  function scaffold(ctx, night) {
    rect(ctx, '#69472e', 269, 83, 4, 12);
    rect(ctx, '#69472e', 306, 83, 4, 12);
    shape(ctx, '#8e5d34', [[272, 93], [297, 81], [301, 81], [277, 94]]);
    shape(ctx, '#765031', [[305, 93], [280, 81], [276, 81], [300, 94]]);
    rect(ctx, '#503625', 260, 80, 56, 5);
    rect(ctx, '#b47b3d', 261, 80, 54, 2);
    rect(ctx, '#e2af65', 262, 79, 52, 1);
    rect(ctx, '#745032', 312, 75, 2, 4);
    rect(ctx, '#745032', 262, 75, 2, 4);
    rect(ctx, '#4f3929', 292, 69, 12, 9);
    rect(ctx, '#a57c4b', 293, 70, 11, 6);
    rect(ctx, '#d3a36a', 294, 70, 2, 6);
    rect(ctx, '#62452f', 302, 70, 2, 7);
    rect(ctx, '#745032', 304, 73, 4, 2);
    rect(ctx, '#593927', 297, 77, 2, 10);
    rect(ctx, '#dfb273', 297, 83, 1, 4);

    // Hat, face, overalls and boots, in whole-pixel rows.
    rect(ctx, '#51352a', 273, 55, 12, 5);
    rect(ctx, '#a35f2c', 275, 53, 8, 3);
    rect(ctx, '#ffd066', 275, 54, 7, 3);
    rect(ctx, '#eba23b', 272, 57, 15, 2);
    rect(ctx, '#6d472f', 273, 59, 14, 2);
    rect(ctx, '#7a4a2d', 275, 61, 3, 6);
    rect(ctx, '#ffd091', 278, 60, 7, 7);
    rect(ctx, '#38291e', 283, 61, 1, 2);
    rect(ctx, '#efb976', 284, 63, 3, 2);
    rect(ctx, '#78422e', 280, 65, 5, 2);
    rect(ctx, '#f0a254', 276, 67, 10, 5);
    rect(ctx, '#f7b36a', 284, 68, 7, 2);
    rect(ctx, '#ffd091', 290, 69, 3, 3);
    rect(ctx, '#315667', 275, 70, 9, 7);
    rect(ctx, '#5c9ea0', 277, 71, 5, 3);
    rect(ctx, '#315667', 275, 76, 3, 2);
    rect(ctx, '#315667', 281, 76, 3, 2);
    rect(ctx, '#49362b', 274, 77, 5, 2);
    rect(ctx, '#49362b', 281, 77, 5, 2);

    rect(ctx, '#754e35', 327, 65, 2, 24);
    rect(ctx, '#a7522e', 329, 66, 13, 8);
    rect(ctx, '#ed9952', 329, 66, 12, 2);
    rect(ctx, '#cc6b3a', 329, 68, 10, 4);
    rect(ctx, '#81452b', 339, 69, 3, 3);

    if (night) {
      rect(ctx, '#ffd46f24', 312, 72, 16, 14);
      rect(ctx, '#ffd46f25', 315, 69, 10, 19);
      rect(ctx, '#54382d', 317, 74, 6, 8);
      rect(ctx, '#ffc173', 318, 75, 4, 5);
      rect(ctx, '#ffeab0', 319, 76, 2, 3);
    }
  }

  function underground(ctx, rand, { soil, grain, pebbles }) {
    const [base, topsoil, middle, middleEdge, deep, deepEdge, bottom] = soil;
    const [brightGrain, darkGrain] = grain;
    const [shallowShadow, shallowLight, deepShadow, deepLight] = pebbles;
    rect(ctx, base, 0, ground, width, height-ground);
    shape(ctx, topsoil, [[0,94],[576,94],[576,125],[545,130],[508,125],[470,132],[436,126],[384,132],[350,122],[319,127],[281,119],[246,125],[218,121],[183,129],[147,122],[115,127],[82,120],[54,127],[0,119]], 2);
    shape(ctx, middle, [[0,157],[32,149],[67,153],[93,146],[143,150],[181,161],[228,153],[268,160],[302,152],[353,156],[388,167],[421,161],[465,167],[501,156],[536,163],[576,154],[576,248],[0,248]], 2);
    shape(ctx, middleEdge, [[0,159],[41,151],[72,157],[93,149],[144,153],[179,164],[228,157],[263,164],[302,155],[351,159],[390,170],[421,165],[467,170],[501,159],[536,166],[576,157],[576,166],[539,175],[497,168],[465,178],[421,171],[389,179],[347,165],[301,163],[263,171],[228,164],[182,172],[143,160],[93,156],[73,164],[42,159],[0,166]], 2);
    shape(ctx, deep, [[0,205],[25,195],[58,201],[94,193],[123,196],[149,205],[189,197],[224,204],[247,199],[282,212],[318,205],[349,211],[377,201],[422,207],[451,196],[493,201],[529,190],[576,201],[576,248],[0,248]], 2);
    shape(ctx, deepEdge, [[0,207],[25,199],[58,205],[94,197],[123,201],[150,209],[188,201],[224,208],[246,203],[282,215],[318,209],[350,215],[377,205],[422,211],[451,200],[493,205],[529,194],[576,204],[576,212],[529,202],[493,214],[451,207],[421,220],[378,213],[352,223],[317,216],[283,222],[246,212],[225,216],[188,209],[150,217],[123,209],[95,206],[59,212],[25,207],[0,215]], 2);
    shape(ctx, bottom, [[0,238],[41,231],[68,238],[109,231],[148,241],[192,233],[240,238],[288,231],[326,241],[375,233],[417,239],[459,232],[493,239],[539,229],[576,235],[576,248],[0,248]], 2);

    ctx.save();
    for (let i = 0; i < 750; i++) {
      const x = rand() * width;
      const y = 102 + rand() * (height - 102);
      const light = rand() > .48;
      ctx.globalAlpha = .12 + rand() * .21;
      rect(ctx, light ? brightGrain : darkGrain, x, y, 1 + Math.floor(rand() * 4), rand() < .82 ? 1 : 2);
    }
    ctx.restore();
    for (const [x,y] of [[14,134],[43,171],[34,220],[103,146],[134,195],[179,137],[198,229],[225,183],[246,110],[283,226],[307,148],[331,119],[353,205],[389,178],[413,115],[454,226],[491,149],[524,214],[555,155],[565,224]]) {
      rect(ctx, y > 185 ? deepShadow : shallowShadow, x, y, 9, 2);
      rect(ctx, y > 185 ? deepLight : shallowLight, x+2, y-2, 5, 2);
      rect(ctx, y > 185 ? deepLight : shallowLight, x+10, y+3, 2, 1);
    }
  }

  function nightSky(ctx) {
    const tones = ['#121b35', '#182544', '#1f2d50', '#26365b', '#304365'];
    rect(ctx, '#354869', 0, 0, width, ground);
    tones.forEach((tone, i) => rect(ctx, tone, 0, i * 15, width, 15));

    const rand = random(2185);
    for (let i = 0; i < 86; i++) {
      const x = Math.floor(rand() * width);
      const y = 4 + Math.floor(rand() * 65);
      rect(ctx, rand() < .73 ? '#a4bed18a' : '#e4e6d7bb', x, y, 1, 1);
    }
    for (const [x,y] of [[28,12],[107,35],[192,13],[232,29],[307,18],[358,41],[405,12],[491,19],[539,28]]) {
      rect(ctx, '#a7c4df69', x-2, y, 5, 1);
      rect(ctx, '#a7c4df69', x, y-2, 1, 5);
      rect(ctx, '#deeafa', x, y, 1, 1);
    }

    ctx.save();
    ctx.translate(455, 29);
    shape(ctx, '#abc7ed0b', [[-36,-12],[-23,-27],[16,-27],[30,-15],[34,12],[19,28],[-18,28],[-35,14]], 2);
    shape(ctx, '#c2d8fb0e', [[-27,-10],[-17,-23],[12,-23],[24,-11],[24,10],[15,23],[-15,23],[-26,11]], 2);
    shape(ctx, '#ebcf84', [[7,-17],[-1,-19],[-10,-15],[-16,-9],[-18,1],[-16,10],[-9,17],[1,19],[10,17],[17,11],[7,13],[0,9],[-4,3],[-4,-6],[-1,-12]], 1);
    shape(ctx, '#fff0b4', [[4,-17],[-3,-17],[-10,-13],[-14,-7],[-16,1],[-14,8],[-9,13],[-2,15],[7,14],[13,13],[7,13],[0,9],[-4,3],[-4,-6],[-1,-12]], 1);
    rect(ctx, '#eddaa0', -12, -3, 4, 3);
    rect(ctx, '#eddaa0', -10, 6, 3, 2);
    rect(ctx, '#fff7d1', -12, -10, 2, 3);
    ctx.restore();
  }

  function landscape(theme = 'night') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const rand = random(723);
    const scene = scenes[theme];
    const night = theme === 'night';
    if (night) {
      nightSky(ctx);
    } else {
      rect(ctx, '#79d4f1', 0, 0, width, ground);
      rect(ctx, '#8bdcf4', 0, 31, width, 37);
      rect(ctx, '#a3e4f4', 0, 68, width, 26);
    }
    shape(ctx, scene.ridge, [[0,73],[38,49],[74,60],[110,42],[153,66],[193,54],[238,75],[278,53],[332,73],[380,48],[421,70],[452,56],[499,69],[542,46],[576,62],[576,94],[0,94]], 2);
    for (const peak of [[-20, 46, 149, 46], [76, 54, 125, 39], [167, 44, 138, 48], [353, 42, 149, 48], [466, 48, 140, 48]]) {
      mountain(ctx, scene.mountain, ...peak);
    }
    for (const position of scene.clouds) cloud(ctx, scene.cloud, night, ...position);
    for (const x of [5,20,37,59,100,113,128,151,170,187,203,225,243,257,319,336,351,373,392,414,436,451,471,490,515,531,553,572]) {
      pine(ctx, scene.distantPine, x, 89, 12 + rand()*10, 12 + rand()*19);
    }
    for (const [x,w,h] of [[12,25,35],[28,18,24],[108,20,28],[126,25,35],[150,15,23],[192,19,27],[212,25,35],[232,15,22],[362,16,24],[382,24,34],[412,17,25],[430,21,32],[455,14,22],[524,20,28],[545,24,35],[566,18,26]]) {
      pine(ctx, scene.pine, x, 90, w, h);
    }
    underground(ctx, rand, scene);
    surface(ctx, rand, scene, night);
    scaffold(ctx, night);
    return canvas;
  }

  function drawOre(ctx, kind, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (kind === 'rock') {
      shape(ctx, '#50382f', [[-12,3],[-10,-5],[-5,-9],[4,-10],[11,-5],[13,4],[7,8],[-7,8]]);
      shape(ctx, '#8c7970', [[-10,3],[-8,-5],[-4,-8],[3,-8],[9,-4],[11,3],[6,6],[-7,6]]);
      shape(ctx, '#b3a096', [[-9,0],[-7,-5],[-3,-7],[3,-7],[7,-4],[3,-3],[-1,1]]);
      shape(ctx, '#67564f', [[-9,3],[-5,1],[-1,2],[3,-3],[9,-4],[11,3],[6,6],[-7,6]]);
      rect(ctx, '#c6b3a3', -5, -5, 4, 1);
    } else if (kind === 'gem') {
      shape(ctx, '#323745', [[-11,-4],[-7,-9],[7,-9],[11,-4],[10,0],[0,10],[-10,0]]);
      shape(ctx, '#39b9d2', [[-9,-4],[-6,-7],[6,-7],[9,-4],[8,0],[0,7],[-8,0]]);
      shape(ctx, '#c4fcff', [[-9,-4],[-6,-7],[1,-7],[3,-4],[-2,-2]]);
      shape(ctx, '#72e8f2', [[-8,-3],[-3,-3],[0,7]]);
      shape(ctx, '#197eb4', [[2,-3],[9,-4],[8,0],[0,7]]);
      rect(ctx, '#f0ffff', -5, -6, 3, 1);
    } else {
      const large = kind === 'large';
      if (!large) ctx.scale(.58, .58);
      shape(ctx, '#6a3b25', [[-15,5],[-14,-2],[-10,-8],[-7,-11],[1,-12],[8,-10],[9,-7],[13,-6],[15,1],[13,8],[6,11],[-8,10]]);
      shape(ctx, '#f3a725', [[-13,4],[-12,-2],[-8,-8],[-5,-10],[1,-10],[6,-9],[8,-5],[11,-5],[13,1],[11,7],[5,9],[-8,8]]);
      shape(ctx, '#ffcf49', [[-12,2],[-10,-4],[-6,-8],[1,-10],[6,-8],[9,-4],[6,1],[0,3],[-6,2],[-8,5]]);
      shape(ctx, '#d98221', [[-12,4],[-8,5],[-6,2],[-1,4],[6,2],[10,-4],[13,1],[11,7],[5,9],[-8,8]]);
      shape(ctx, '#ffe98b', [[-10,-2],[-6,-7],[0,-9],[3,-8],[2,-5],[-4,-4],[-7,0]]);
      rect(ctx, '#fff1af', -6, -7, 4, 2);
      rect(ctx, '#f5ad29', 3, 4, 5, 2);
    }
    ctx.restore();
  }

  const iconPixels = {
    pick: ['.....#####..','...########.','..###....###','..##.....###','........###.','.......###..','......###...','.....###....','....###.....','...###......','..###.......','..##........'],
    cup: ['..########..','####YYYY####','##.#YYYY#.##','##.#YYYY#.##','.###YYYY###.','...#YYYY#...','....####....','.....##.....','.....##.....','...##YY##...','...######...'],
    coin: ['....####....','..##YYYY##..','..#Y####Y#..','.#Y##YY##Y#.','.#Y#Y##Y#Y#.','.#Y#Y##Y#Y#.','.#Y##YY##Y#.','..#Y####Y#..','..##YYYY##..','....####....'],
    target: ['.....##.....','.....##.....','...######...','..##....##..','..#......#..','####.RR.####','####.RR.####','..#......#..','..##....##..','...######...','.....##.....','.....##.....'],
    clock: ['.....##.....','...######...','..##....##..','..#..#...#..','.#...#....#.','.#...###..#.','.#........#.','..#......#..','..##....##..','...######...'],
    flag: ['..########..','..#RRRRRR#..','..#RRRRR#...','..#RRRR##...','..######....','..#.........','..#.........','..#.........','..#.........','.####.......'],
    sound: ['.....#......','....##...#..','...###....#.','####.#..#..#','#....#...#.#','#....#...#.#','####.#..#..#','...###....#.','....##...#..','.....#......'],
    muted: ['.....#......','....##......','...###......','####.#..#..#','#....#...##.','#....#...##.','####.#..#..#','...###......','....##......','.....#......'],
    sun: ['.....YY.....','.Y........Y.','..Y......Y..','....YYYY....','...YYYYYY...','YY.YYYYYY.YY','YY.YYYYYY.YY','...YYYYYY...','....YYYY....','..Y......Y..','.Y........Y.','.....YY.....'],
    moon: ['.....YYY....','...YYY......','..YYY.......','.YYYY.......','.YYYY.......','.YYYY.......','.YYYYY......','..YYYYY...Y.','...YYYYYYYY.','.....YYYY...'],
  };

  function icon(canvas, kind, theme) {
    const ctx = canvas.getContext('2d');
    const rows = iconPixels[kind];
    const colors = theme === 'day'
      ? { '#': '#523b29', Y: kind === 'moon' ? '#505882' : '#f5b837', R: '#c86641' }
      : { '#': kind === 'pick' ? '#3d2b19' : '#c2cce6', Y: '#ffcf72', R: '#ec927e' };
    const offsetX = Math.floor((canvas.width - rows[0].length) / 2);
    const offsetY = Math.floor((canvas.height - rows.length) / 2);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (colors[pixel]) rect(ctx, colors[pixel], offsetX+x, offsetY+y, 1, 1);
    }));
  }

  function rope(ctx, x, y, angle, closed) {
    const dx = x - pivot.x;
    const dy = y - pivot.y;
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    for (let i = 0; i <= steps; i++) {
      const rx = pivot.x + dx * i / steps;
      const ry = pivot.y + dy * i / steps;
      rect(ctx, '#593920', rx - 1, ry, 3, 1);
      rect(ctx, '#d3a169', rx, ry, 1, 1);
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(-angle);
    shape(ctx, '#332d29', closed
      ? [[-6,1],[-3,-2],[4,-2],[7,2],[6,8],[3,9],[3,5],[-2,5],[-2,9],[-5,8]]
      : [[-7,0],[-4,-2],[4,-2],[7,0],[9,5],[6,8],[4,8],[6,4],[4,2],[-4,2],[-6,4],[-4,8],[-6,8],[-9,5]]);
    rect(ctx, '#e5cead', -3, -1, 7, 2);
    rect(ctx, '#948178', -5, 1, 2, 3);
    rect(ctx, '#948178', 4, 1, 2, 3);
    ctx.restore();
  }

  return { width, height, ground, pivot, ores, landscape, drawOre, icon, rope, random };
})();
