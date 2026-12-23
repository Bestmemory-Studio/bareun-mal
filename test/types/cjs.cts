import bareunMal = require('bareun-mal');

const filter = new bareunMal.bareunMal({ threshold: 0.8 });
const result: bareunMal.FilterResult = filter.checkSync('시발');
const action: 'allow' | 'review' | 'block' = result.action;

export = action;
