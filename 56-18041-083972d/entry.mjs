import * as ns from './data.json' with { type: 'json' };

let i = 0;
const { default: { [i++ && false || 'longMarker']: value } } = ns;
console.log(i);
