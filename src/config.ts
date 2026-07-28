import fs from 'fs';
import os from 'os';
import path from 'path';

export type Config = {
    dbUrl: string;
    currentUserName?: string;
}

export function setUser(cfg: Config, userName: string): void {
    cfg.currentUserName = userName;

    writeConfig(cfg);
}



function getConfigFilePath(): string{
    const location = os.homedir();

    const configPath = path.join(location, '.gatorconfig.json');

    return configPath;

}

export function readConfig(): Config {
    const configPath = getConfigFilePath();

    const file = fs.readFileSync(configPath, 'utf-8');

    const rawConfig = JSON.parse(file);

    const config = validateConfig(rawConfig);
    
    return config;
}

function validateConfig(rawConfig: any): Config {
    if(typeof rawConfig.db_url !== 'string') {
        throw new Error('Invalid config: db_url must be a string');
    }

    if(typeof rawConfig.current_user_name !== 'string' &&
        typeof rawConfig.current_user_name !== 'undefined') {
        throw new Error('Invalid config: current_user_name must be a string or undefined');
    }

    return {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user_name
    };
}

function writeConfig(cfg: Config): void {
    const configPath = getConfigFilePath();

    const skobject = {
        db_url: cfg.dbUrl,
        current_user_name: cfg.currentUserName
    };

    fs.writeFileSync(configPath, JSON.stringify(skobject, null, 2)); // Pretty print with 2 spaces

}