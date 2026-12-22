import { enabled, log } from './flags.mjs'

let count = 0
count++
(enabled && log(count))
