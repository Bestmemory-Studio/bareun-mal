import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const bareunMal = require('./index.js');

export default bareunMal;
export { bareunMal };