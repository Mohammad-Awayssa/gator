import { setUser,readConfig } from './config';
type CommandHandler = (cmdName: string, ...args: string[]) => void;

export function handlerLogin(cmdName: string, ...args: string[]){
    if(args.length == 0){
        throw new Error("No username provided for login command");
    }
    const cfg = readConfig();
    setUser(cfg, args[0]);
    console.log(`User ${args[0]} logged in successfully`);
}

export type CommandsRegistry = {
    [cmdName: string]: CommandHandler;
}

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
    registry[cmdName] = handler;
}

export function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
    const handler = registry[cmdName];
    if(!handler){
        throw new Error(`Command ${cmdName} not found`);
    }
    handler(cmdName, ...args);
}