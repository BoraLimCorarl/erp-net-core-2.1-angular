
import { Injectable } from '@angular/core';
import { CacheFactory } from 'cachefactory';//http://www.pseudobry.com/CacheFactory/3.0.0/index.html

@Injectable()
export class CacheService {
    public cacheFactory = new CacheFactory();
    public cache;
    protected cacheName = 'corarl-cache';
    constructor() {
        this.createCache(this.cacheName);
    }    

    createCache(cacheName: string){
        // Check whether cache metadata has been initialized
        // on every page refresh.
        if (!this.cacheFactory.exists(cacheName)) {
            // Create the cache metadata. Any previously saved
            // data will be loaded.
            this.cache = this.cacheFactory.createCache(cacheName, {
                //storageMode: 'localStorage',//default memory
                // Items expire after 24 hour
                //maxAge: 1440 * 60 * 1000,
                // Items will be deleted from the cache as soon as they expire
                deleteOnExpire: 'aggressive',
                
                // Completely remove the prefix to save the most space
                storagePrefix: '',
            });
        }
    }


    setCache(cacheName: string, obj: any) {
        this.cache.put(cacheName, obj);
    }

    getCache(cacheName: string) {
        return this.cache.get(cacheName);
    }

    removeCache(cacheName: string) {
        this.cache.destroy(cacheName);
    }


}

@Injectable({
    providedIn: "root"
})
export class POSCacheService {

    public cacheFactory = new CacheFactory();
    public cache;
    protected cacheName = 'corarl-pos-cache';
    constructor() {
        this.createCache(this.cacheName);
    }

    createCache(cacheName: string) {
        // Check whether cache metadata has been initialized
        // on every page refresh.
        if (!this.cacheFactory.exists(cacheName)) {
            // Create the cache metadata. Any previously saved
            // data will be loaded.
            this.cache = this.cacheFactory.createCache(cacheName, {
                storageMode: 'localStorage',//default memory
                // Items expire after 24 hour
                maxAge: 365 * 24 * 60 * 60 * 1000,
                // Items will be deleted from the cache as soon as they expire
                deleteOnExpire: 'aggressive',
                // Completely remove the prefix to save the most space
                storagePrefix: '',
            });
        }
    }


    setCache(cacheName: string, obj: any) {
        this.cache.put(cacheName, obj);
    }

    getCache(cacheName: string) {
        return this.cache.get(cacheName);
    }

    removeCache(cacheName: string) {
        this.cache.destroy(cacheName);
    }
}

@Injectable()
export class LongTimeCacheService {
    public cacheFactory = new CacheFactory();
    public cache;
    protected cacheName = 'corarl-long-time-cache';
    constructor() {
        this.createCache(this.cacheName);
    }

    createCache(cacheName: string) {
        // Check whether cache metadata has been initialized
        // on every page refresh.
        if (!this.cacheFactory.exists(cacheName)) {
            // Create the cache metadata. Any previously saved
            // data will be loaded.
            this.cache = this.cacheFactory.createCache(cacheName, {
                storageMode: 'localStorage',//default memory
                // Items expire after 7 days
                maxAge: 7 * 24 * 60 * 60 * 1000,
                // Items will be deleted from the cache as soon as they expire
                deleteOnExpire: 'aggressive',

                // Completely remove the prefix to save the most space
                storagePrefix: '',
            });
        }
    }


    setCache(cacheName: string, obj: any) {
        this.cache.put(cacheName, obj);
    }

    getCache(cacheName: string) {
        return this.cache.get(cacheName);
    }

    removeCache(cacheName: string) {
        this.cache.destroy(cacheName);
    }


}
