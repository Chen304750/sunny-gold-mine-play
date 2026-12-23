'use strict';

window.MineLevels = (() => {
  const levels = [
    {
      name: '矿场入口', target: 600, seconds: 45, swingSpeed: 1.29,
      deposits: [
        ['small', 45, 151], ['large', 74, 197], ['rock', 106, 167], ['small', 131, 123],
        ['gem', 132, 221], ['large', 165, 161], ['rock', 174, 198], ['small', 200, 119],
        ['small', 211, 211], ['rock', 226, 147], ['large', 245, 181], ['gem', 272, 223],
        ['small', 277, 132], ['large', 310, 169], ['small', 332, 218], ['rock', 346, 138],
        ['large', 372, 218], ['small', 391, 128], ['gem', 398, 177], ['rock', 445, 155],
        ['large', 456, 203], ['small', 474, 133], ['rock', 505, 226], ['large', 516, 171],
        ['small', 547, 197],
      ],
    },
    {
      name: '外缘矿脉', target: 850, seconds: 45, swingSpeed: 1.385,
      deposits: [
        ['small', 39, 153], ['large', 68, 196], ['rock', 103, 162], ['small', 126, 125],
        ['gem', 129, 217], ['large', 161, 157], ['rock', 168, 201], ['small', 197, 123],
        ['small', 207, 208], ['rock', 221, 152], ['large', 240, 186], ['rock', 268, 226],
        ['small', 276, 133], ['large', 316, 171], ['small', 330, 222], ['rock', 349, 139],
        ['large', 370, 215], ['small', 386, 128], ['gem', 399, 178], ['rock', 449, 151],
        ['large', 459, 202], ['small', 470, 128], ['rock', 508, 224], ['large', 514, 174],
        ['small', 547, 200],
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
