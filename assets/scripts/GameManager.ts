import { _decorator, Component, macro, ScrollView, Node, tween, Vec3, PhysicsSystem2D, game, Layout, UIOpacity, screen, Size, Input, EventTouch,sys,ProgressBar,Label } from 'cc';
import super_html_playable from './super_html/super_html_playable';
import { Item } from './Item';
import { AudioManager, ESound } from './AudioManager';

const { ccclass, property } = _decorator;

const TOTAL_ITEM = 4;

@ccclass('GameManager')
export class GameManager extends Component {

    @property(ScrollView)
    scrollView: ScrollView = null!;

    @property(Node)
    item: Node = null!;

    @property(Node)
    itemSuccess: Node = null!;

    @property(Node)
    guideLineItem: Node = null!;

    @property(Layout)
    layout: Layout = null!;

    public static instance: GameManager;

    public is5SecondActiveGuide: boolean = false;
    public isFirstClick: boolean = false;
    public isDestroyItemGuide: boolean = false;

    public changeMusicBG: number = 0;
    public itemNumDestroy: number = 0;
    public _tempTime: number = 0;
    
    private _currentCanvasSize: Size = null!;
    private _botBarNum: number = 0;
    private _lbValueNum: number = 0;

    protected onLoad(): void {
        window.gameReady && window.gameReady();
        super_html_playable.set_google_play_url("https://play.google.com/store/apps/details?id=com.msart.sticker.book.colour");
        super_html_playable.set_app_store_url("https://play.google.com/store/apps/details?id=com.msart.sticker.book.colour");
        GameManager.instance = this;
        macro.ENABLE_MULTI_TOUCH = false;
        PhysicsSystem2D.instance.enable = true;
        game.frameRate = 59.5;
    }

    protected onEnable(): void {
        this.updateCanvasSize();

        this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);

        this.scrollView.node.on(ScrollView.EventType.SCROLL_BEGAN, this.onScrollBegan, this);
        this.scrollView.node.on(ScrollView.EventType.TOUCH_UP, this.onScrollTouchUp, this);
        this.scrollView.node.on(ScrollView.EventType.SCROLL_ENDED, this.onScrollTouchUp, this);
        this.scrollView.scrollToPercentHorizontal(0, 0.1, true);

        this._botBarNum = 0;
        this.schedule(() => {
            if (this.isDestroyItemGuide) return;
        }, 3.25, Infinity);
    }

    protected onScrollBegan(event: ScrollView): void {
        this.isDestroyItemGuide = true;
        this.is5SecondActiveGuide = false;
        this._tempTime = 0;
        if (!this.isFirstClick) {
            this.isFirstClick = true;
            AudioManager.instance.playMusicBackground();
        }
        for (let i = 0; i < this.item.children.length; ++i) {
            this.item.children[i].getComponent(Item).setActiveOff();
        }
    }

   protected onScrollTouchUp(event): void {
    for (let i = 0; i < this.item.children.length; ++i) {
        const itemComponent = this.item.children[i].getComponent(Item);
        if (itemComponent) {
            itemComponent.setActiveOn();
        }
    }
    this.is5SecondActiveGuide = true;
    this._tempTime = 0;
}

    protected onTouchStart(event: EventTouch): void {
        if (!this.isFirstClick) {
            this.isFirstClick = true;
            AudioManager.instance.playMusicBackground();

        }
    }

    protected update(dt: number): void {
        let canvasSize = screen.windowSize;
        if (canvasSize.equals(this._currentCanvasSize) === false) {
            this._currentCanvasSize = canvasSize;
            this.updateCanvasSize();
        }

        if (this.itemNumDestroy > 4) return;
        if (this.isDestroyItemGuide && this.is5SecondActiveGuide) {
            this._tempTime += dt;
            if (this._tempTime >= 4) {
                this.scrollView.scrollToPercentHorizontal(0, 0.5, true);
                this._tempTime = 0;
                this.is5SecondActiveGuide = false;
            }
        }

        if (this.changeMusicBG === 1) {
            this.changeMusicBG++;
            this.statusChange();
        }
    }

    public upBar(): void {
        this._lbValueNum++;
        this._botBarNum += 1 / TOTAL_ITEM;
    }

    private statusChange(): void {
        AudioManager.instance.changeMusicBackground();
    }

    public successItem(index: number): void {
        this.itemSuccess.children[index].active = true;

        tween(this.itemSuccess.children[index])
            .by(0.5, {
                scale: new Vec3(0.3, 0.3, 0.3)
            }, {
                easing: "smooth"
            })
            .start();

        tween(this.itemSuccess.children[index].getComponent(UIOpacity))
            .to(0.5, {
                opacity: 255
            }, {
                easing: "fade"
            })
            .call(() => {
                this.upBar();
                tween(this.itemSuccess.children[index])
                    .by(0.75, {
                        scale: new Vec3(-0.3, -0.3, -0.3)
                    }, {
                        easing: "backOut"
                    })
                    .call(() => {
                        this.itemIndex(index);
                    }).start();
            }).start();
    }
    
    private itemIndex(index: number): void {
        if (index >= 0) {
            tween(this.guideLineItem.children[index].getComponent(UIOpacity))
                .to(0.5, {
                    opacity: 255
                }, {
                    easing: 'smooth'
                })
                .call(() => {
                    this.guideLineItem.children[index].active = false;
                })
            .start();
        }
    }

    private updateCanvasSize(): void {
        let canvasSize = screen.windowSize;
        this._currentCanvasSize = canvasSize;
        if (this._currentCanvasSize.width > this._currentCanvasSize.height) {
            console.log("Landscape");
        } else {
            console.log("Portrait");
        }
    }

    private clickStore() {
        AudioManager.instance.playSound(ESound.CLICK);
            super_html_playable.download();
           window.gameEnd && window.gameEnd();
    }
}

