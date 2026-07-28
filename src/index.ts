import { setUser,readConfig } from './config';
function main() {
     const cfg = readConfig();
     setUser(cfg, 'moha');

     const newcfg = readConfig();
     console.log(newcfg);
}

main();