import { writeFileSync } from 'node:fs';
import { themeStyles } from './themeStyles';

writeFileSync('src/styles/themes/default.css', themeStyles());
