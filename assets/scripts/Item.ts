import { _decorator, Component, EventTouch, Input, Vec3, tween, BoxCollider2D, Collider2D, Contact2DType, IPhysics2DContact, Game, Prefab, instantiate,UITransform } from 'cc';
import { GameManager } from './GameManager';
import DataSlot from './Data';
import { AudioManager, ESound } from './AudioManager';

const { ccclass, property } = _decorator;

@ccclass('Item')
export class Item extends Component {

    @property({ type: Prefab })
    public iconXPrefab: Prefab = null;
    
    private _startPos: Vec3 = new Vec3();
    private _startScale: Vec3 = new Vec3();
    private _tag: number = 0;
    private _isTouchCollision: boolean = null;

    // Các hàm onEnable, onDisable, onBeginContact, onEndContact, onTouchStart, onTouchMove giữ nguyên
    protected onEnable(): void {
        this._startScale = this.node.getScale();
        this.setActiveOn();

        this.getComponent(Collider2D)!.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        this.getComponent(Collider2D)!.on(Contact2DType.END_CONTACT, this.onEndContact, this);
        this._tag = this.node.getComponent(BoxCollider2D).tag;
    }

    protected onDisable(): void {
        this.setActiveOff();
        this.getComponent(Collider2D)!.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        this.getComponent(Collider2D)!.off(Contact2DType.END_CONTACT, this.onEndContact, this);
    }

    protected onBeginContact(selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null): void {
        if (otherCollider.tag === selfCollider.tag) {
            this._isTouchCollision = true;
        }
    }

    protected onEndContact (selfCollider: Collider2D, otherCollider: Collider2D, contact: IPhysics2DContact | null): void {
        if (otherCollider.tag === selfCollider.tag) {
            this._isTouchCollision = false;
        }
    }

    protected onTouchStart(event: EventTouch): void {
        if (!GameManager.instance.isFirstClick) {
            GameManager.instance.isFirstClick = true;
            AudioManager.instance.playMusicBackground();
            AudioManager.instance.playMusicCatBackground();
        }

        AudioManager.instance.playSound(ESound.TOUCH);
        GameManager.instance._tempTime = 0;
        GameManager.instance.isDestroyItemGuide = true;
        GameManager.instance.is5SecondActiveGuide = false;
        GameManager.instance.scrollView.enabled = false;
        
        this._startPos = this.node.getPosition();
        tween(this.node).to(0.15, {scale: DataSlot.END_ITEM_SCALE[this._tag]}, {easing: "smooth"}).start();
    }
   protected onTouchMove(event: EventTouch): void {
        // 1. Lấy node cha của node đang được kéo
        const parent = this.node.parent;
        if (!parent) {
            console.error("Node không có cha!");
            return;
        }

        // 2. Lấy component UITransform của node cha để thực hiện chuyển đổi tọa độ
        const parentUITransform = parent.getComponent(UITransform);
        if (!parentUITransform) {
            console.error("Node cha thiếu component UITransform!");
            return;
        }

        // 3. Lấy tọa độ TUYỆT ĐỐI của điểm chạm trong World Space
        const touchLocation = event.getUILocation();

        // 4. Chuyển đổi tọa độ World Space này sang Node Space của node cha
        //    Hàm này sẽ tự động tính toán vị trí, tỉ lệ, góc xoay của node cha
        const localPos = parentUITransform.convertToNodeSpaceAR(new Vec3(touchLocation.x, touchLocation.y, 0));

        // 5. Gán tọa độ đã được chuyển đổi một cách chính xác cho node con
        this.node.setPosition(localPos);
    }
    
    protected onTouchEnd(event: EventTouch): void {
        if (this._isTouchCollision) {
            this.match();
        } else {
            if (this.iconXPrefab) {
                const iconXNode = instantiate(this.iconXPrefab);
                this.node.parent.addChild(iconXNode);
                iconXNode.setPosition(this.node.getPosition());

                tween(iconXNode)
                    .delay(1.0)
                    .call(() => {
                        if (iconXNode.isValid) {
                            iconXNode.destroy();
                        }
                    })
                    .start();
            }

            // Thực hiện logic thả sai chỗ như cũ
            AudioManager.instance.playSound(ESound.DROP);
            tween(this.node).to(0.2, {position: this._startPos}, {easing: "smooth"}).start();
            tween(this.node).to(0.15, {scale: this._startScale}, {easing: "smooth"}).start();
        }

        // Logic chung sau khi thả item
        GameManager.instance._tempTime = 0;
        GameManager.instance.is5SecondActiveGuide = true;
        GameManager.instance.scrollView.enabled = true;
    }

    // Các hàm setActiveOn, setActiveOff, match giữ nguyên
    public setActiveOn(): void {
        this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    public setActiveOff(): void {
        this.node.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private match(): void {
         AudioManager.instance.playSound(ESound.PLACE);

    // Phát âm thanh "Ting" sau 1 giây
    setTimeout(() => {
        AudioManager.instance.playSound(ESound.Ting);
    }, 1000); // 1000 milliseconds = 1 giây

        GameManager.instance.successItem(this._tag);
        GameManager.instance.itemNumDestroy++;

        this.node.destroy();
    }
}