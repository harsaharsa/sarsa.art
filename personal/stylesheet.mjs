import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

// Key the URL to the exact CSS served with the page, including in the offline build.
export const stylesheet=path=>'style.css?v='+createHash('sha256').update(readFileSync(path)).digest('hex').slice(0,12)
