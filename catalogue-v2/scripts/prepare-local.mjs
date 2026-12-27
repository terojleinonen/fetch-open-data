import {latestReviewDate} from '../lib/review-date.mjs';
import {writeFile} from 'node:fs/promises';
import {bootstrap,report,root} from '../lib/database.mjs';
import {withLocalDatabase} from '../lib/local-database.mjs';
await withLocalDatabase(async db=>{
 await bootstrap(db);
 const result={checkedOn:await latestReviewDate(),engine:'PGlite / PostgreSQL',...await report(db)};
 await writeFile(new URL('verification.json',root),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result,null,2));
});
