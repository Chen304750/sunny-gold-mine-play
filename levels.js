'use strict';

window.MineLevels = (() => {
  const levels = [
    {
      name: '浅层金脉', target: 600, seconds: 45, swingSpeed: 1.29,
      hint: '等矿钩摆向金块再放钩。小金块回收快，大金块用时更长、分值更高。',
      deposits: [
        ['small', 93, 142], ['small', 143, 143], ['small', 185, 139], ['small', 219, 134],
        ['small', 250, 133], ['small', 273, 124], ['small', 298, 128], ['small', 324, 125],
        ['small', 351, 134], ['small', 382, 135], ['small', 417, 139], ['small', 454, 143],
        ['small', 505, 143],
        ['large', 273, 165], ['large', 322, 166], ['large', 298, 197],
        ['rock', 81, 188], ['rock', 166, 204], ['rock', 419, 207], ['rock', 524, 185],
      ],
    },
    {
      name: '乱石矿道', target: 850, seconds: 45, swingSpeed: 1.385,
      hint: '岩石回收较慢。清掉中间的岩石可以抓到后面的宝石，也可以绕到两侧挖金块。',
      deposits: [
        // Central ore lies directly behind the three shallower rocks.
        ['rock', 264, 155], ['rock', 298, 152], ['rock', 335, 156],
        ['large', 239, 205], ['gem', 298, 202], ['gem', 363, 208],
        ['small', 96, 141], ['small', 175, 131], ['small', 225, 135],
        ['large', 145, 167], ['large', 211, 161], ['rock', 52, 218],
        ['small', 371, 135], ['small', 421, 131], ['small', 500, 141],
        ['large', 383, 159], ['large', 467, 173], ['rock', 524, 219],
      ],
    },
    {
      name: '岩层矿道', target: 1050, seconds: 43, swingSpeed: 1.48,
      deposits: [
        ['small', 40, 149], ['large', 69, 199], ['rock', 103, 168], ['small', 131, 127],
        ['gem', 136, 225], ['large', 162, 159], ['rock', 172, 194], ['small', 206, 118],
        ['small', 206, 216], ['rock', 220, 150], ['large', 251, 184], ['gem', 274, 219],
        ['small', 273, 130], ['large', 305, 168], ['small', 327, 214], ['rock', 346, 141],
        ['large', 366, 214], ['small', 392, 127], ['rock', 402, 180], ['rock', 451, 152],
        ['large', 455, 203], ['small', 476, 129], ['rock', 504, 223], ['large', 520, 172],
        ['small', 545, 193],
      ],
    },
    {
      name: '深层矿带', target: 1200, seconds: 42, swingSpeed: 1.575,
      deposits: [
        ['small', 40, 155], ['large', 71, 192], ['rock', 103, 162], ['small', 137, 118],
        ['gem', 130, 222], ['large', 163, 160], ['rock', 176, 198], ['small', 203, 124],
        ['small', 205, 214], ['rock', 232, 147], ['large', 249, 182], ['gem', 266, 223],
        ['small', 282, 127], ['large', 306, 166], ['small', 336, 216], ['rock', 342, 143],
        ['large', 376, 213], ['small', 385, 127], ['gem', 404, 181], ['rock', 439, 154],
        ['large', 451, 204], ['small', 469, 131], ['rock', 499, 221], ['large', 513, 170],
        ['small', 543, 198],
      ],
    },
    {
      name: '深井矿场', target: 1400, seconds: 40, swingSpeed: 1.67,
      deposits: [
        ['small', 41, 151], ['large', 72, 195], ['rock', 102, 167], ['small', 129, 120],
        ['rock', 137, 219], ['large', 164, 161], ['rock', 180, 202], ['small', 199, 118],
        ['small', 217, 212], ['rock', 231, 144], ['large', 247, 181], ['gem', 272, 228],
        ['small', 279, 134], ['large', 308, 174], ['small', 333, 219], ['rock', 352, 133],
        ['large', 372, 213], ['small', 392, 126], ['gem', 394, 172], ['rock', 441, 155],
        ['large', 461, 205], ['small', 475, 132], ['rock', 508, 231], ['large', 519, 168],
        ['small', 541, 192],
      ],
    },
  ];

  function createField(level) {
    return level.deposits.map(([kind, x, y]) => ({ kind, x, y }));
  }

  function checkGoals(level, round) {
    const objective = level.objective;
    const extra = objective ? {
      label: objective.label,
      current: objective.progress(round),
      target: objective.target,
    } : null;
    return {
      cleared: round.score >= level.target && (!extra || extra.current >= extra.target),
      extra,
    };
  }

  return { levels, createField, checkGoals };
})();
