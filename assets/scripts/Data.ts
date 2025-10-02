import { Vec3 } from "cc";

export default class DataSlot {

    public static readonly START_ITEM_POSITION: Array<Vec3> = [
        new Vec3(-938, 0, 0),
        new Vec3(-630, 0, 0),
        new Vec3(-500, 0, 0),
        new Vec3(-134.025, 0, 0),
       
    ];

    public static readonly END_ITEM_POSITION: Array<Vec3> = [
        new Vec3(0, 800 , 0),//slot1
        new Vec3(-300, 1200, 0),
        new Vec3(200, 1100 , 0),
        new Vec3(-100, 800, 0),
     
    ];

    public static readonly END_ITEM_SCALE: Array<Vec3> = [
        new Vec3(1.8, 1.8, 1.8),
        new Vec3(1.5, 1.5, 1.5),
        new Vec3(1.1, 1.1, 1.1),
        new Vec3(1.3, 1.3, 1.3),
    ];

    public static getRandomIntInclusive(min: number, max: number): number {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min + 1) + min);
    }
}