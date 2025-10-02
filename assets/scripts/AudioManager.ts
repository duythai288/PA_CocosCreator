import { _decorator, Component, AudioSource, AudioClip, tween } from 'cc';
import DataSlot from './Data';
const { ccclass, property } = _decorator;

export enum ESound {
    BG,
    CLICK,
    PLACE,
    FAIL,
    TOUCH,
    DROP,
    Ting,
    drag,
}

@ccclass('AudioManager')
export class AudioManager extends Component {
    
    @property(AudioSource)
    audioSource: AudioSource = null!;

    @property(AudioSource)
    audioSourceKitty: AudioSource = null!;

    @property([AudioClip])
    clip: AudioClip[] = [];

    public static instance: AudioManager = null!;

    protected onLoad(): void {
        AudioManager.instance = this;
    }

    public playMusicBackground(): void {
        this.audioSource.stop();
        this.audioSource.clip = this.clip[0];
        this.audioSource.volume = 1;
        this.audioSource.play();
        this.audioSource.loop = true;
    }

    public changeMusicBackground(): void {
        this.audioSource.stop();
        this.audioSource.clip = this.clip[6];
        this.audioSource.volume = 1;
        this.audioSource.play();
        this.audioSource.loop = true;
    }
    
    public playMusicCatBackground(): void {
        this.audioSourceKitty.stop();
        this.audioSourceKitty.volume = 0.8;
        this.audioSourceKitty.play();
        this.audioSourceKitty.loop = true;
    }

    public stopMusicBackground(stopNow: boolean): void {
        if(stopNow) {
            this.audioSource.stop();
        }
        else {
            tween(this.audioSource).to(1.5, {volume: 0})
                .call(() => {
                    this.audioSource.stop();
                })
                .start();
        }
    }

    public playSound(clip: ESound, delay: number = 0): void {
        this.scheduleOnce(() => {
            this.audioSource.volume = 1;
            switch (clip) {
                case ESound.CLICK:
                    this.audioSource.playOneShot(this.clip[1]);
                    break;
                case ESound.PLACE:
                    this.audioSource.playOneShot(this.clip[2]);
                    break;
                case ESound.FAIL:
                    this.audioSource.playOneShot(this.clip[3]);
                    break;
                case ESound.TOUCH:
                    this.audioSource.playOneShot(this.clip[4]);
                    break;
                case ESound.DROP:
                    this.audioSource.playOneShot(this.clip[5]);
                    break;
                case ESound.Ting:
                    this.audioSource.playOneShot(this.clip[6]);
                    break;
                case ESound.drag:
                    this.audioSource.playOneShot(this.clip[7]);
                    break;
            }
        }, delay);
    }
}