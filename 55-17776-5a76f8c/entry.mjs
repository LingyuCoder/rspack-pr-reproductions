import * as api from './dep.cjs';
import { version } from './dep.cjs';

console.log(version >= 2 && 'flag' in api.default.v2);
