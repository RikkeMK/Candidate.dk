import transform from "./transform-production";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

transform();

const outputDir = path.resolve(__dirname, "data", "new-production");
console.log(`\n Done! Check ${outputDir} for the transformed files.`);
