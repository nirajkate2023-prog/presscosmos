import { setup } from '../db/setup.mjs';
if (!(await setup())) process.exit(1);
