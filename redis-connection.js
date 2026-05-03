import Redis from 'ioredis';

export function createRedisConnection(){
    return new Redis({
        host : 'localhost',
        port : 6379
    })
}

export const publisher = createRedisConnection();
export const subscriber = createRedisConnection();


export const redis = createRedisConnection();


export async function getState(key){
    const existingState = await redis.get(key);
    const remoteData = JSON.parse(existingState);
    return remoteData;
}


export async function setState(key,data){
    await redis.set(key,JSON.stringify(data));
}