import { _decorator, Component, Node, Sprite, tween, Tween, UITransform, size, Vec3, Color, Label } from 'cc';
import { ESound,AudioManager } from './AudioManager';

const { ccclass, property } = _decorator;

@ccclass('Text')
export class Text extends Component {
    @property({
        type: [Sprite],
        tooltip: 'Kéo các hình ảnh cần theo dõi vào đây'
    })
    public imageArray: Sprite[] = [];

    @property({
        type: [Node],
        tooltip: 'Các item sẽ hiển thị tạm thời trong 1 giây'
    })
    public itemArray: Node[] = [];

    @property({
        type: [Node],
        tooltip: 'Các animation sẽ hiển thị sau khi item tương ứng bị ẩn đi'
    })
    public AnimationArray: Node[] = [];

    @property({
        type: Node,
        tooltip: 'Node bàn tay cần di chuyển'
    })
    public handNode: Node = null;

    @property({
        type: [Node],
        tooltip: 'Các điểm mốc cho bàn tay di chuyển'
    })
    public pointsArray: Node[] = [];
    
    // ✨ THÊM MỚI: Thuộc tính cho Label
    @property({
        type: Label,
        tooltip: 'Kéo Node chứa component Label vào đây để đếm'
    })
    public countLabel: Label = null;

    @property({
        type: Node,
        tooltip: 'Hiển thị khi có đúng 4 hình bị hủy'
    })
    public storeNode: Node = null;

    @property({
        type: Node,
        tooltip: 'Node Backgrline cần thay đổi kích thước'
    })
    public backgrlineNode: Node = null;

    @property({
        type: Node,
        tooltip: 'Node Hoa sẽ hiển thị sau cùng'
    })
    public hoaNode: Node = null;

        @property({
        type: Node,
        tooltip: 'Node Hoa sẽ hiển thị sau cùng'
    })
    public Bubber: Node = null;

    @property({
    type: Node,
    tooltip: 'Node Hoa sẽ hiển thị sau cùng'
    })
    public Number: Node = null;

    private isAnimationTriggered: boolean = false;
    private imageDestroyedState: boolean[] = [];
    private imageLastPositions: Vec3[] = [];
    private isHandHiddenByMove: boolean = false;
    
    // ✨ THÊM MỚI: Biến đếm số lượng ảnh đã hủy
    private destroyedCount: number = 0;
    
    start() {
         AudioManager.instance.playSound(ESound.drag);
        if (this.storeNode) this.storeNode.active = false;
        if (this.hoaNode) this.hoaNode.active = false;

        this.imageDestroyedState = this.imageArray.map(() => false);

        for (const item of this.itemArray) {
            if (item) item.active = false;
        }
        for (const anim of this.AnimationArray) {
            if (anim) anim.active = false;
        }

        // ✨ THÊM MỚI: Khởi tạo giá trị ban đầu cho Label
        if (this.countLabel) {
            this.countLabel.string = '0';
        }

        this.isHandHiddenByMove = false;
        this.imageLastPositions = this.imageArray.map(sprite => 
            sprite ? sprite.node.getPosition().clone() : null
        );

        if (this.pointsArray && this.pointsArray.length > 1) {
            this.startHandAnimation();
        }
    }

    startHandAnimation() {
        if (!this.handNode || !this.pointsArray || this.pointsArray.length < 2 || !this.pointsArray[0] || !this.pointsArray[1]) {
            console.warn('Thiếu Node để bắt đầu animation cho Hand!');
            return;
        }
        
        Tween.stopAllByTarget(this.handNode);
        this.handNode.active = true;

        const handSprite = this.handNode.getComponent(Sprite);
        if (!handSprite) {
            console.warn('Node Hand không có component Sprite!');
            return;
        }
        const originalColor = handSprite.color.clone();

        const startPos = this.pointsArray[0].getPosition();
        const endPos = this.pointsArray[1].getPosition();
        
        const action = tween(this.handNode)
            .set({ position: startPos, scale: Vec3.ONE })
            .call(() => {
                handSprite.color = originalColor;
            })
            .to(0.2, { scale: new Vec3(0.9, 0.9, 0.9) })
            .to(1.5, { position: endPos })
            .parallel(
                tween().to(0.5, { scale: new Vec3(1.2, 1.2, 1.2) }),
                tween(handSprite).to(0.5, { color: new Color(originalColor.r, originalColor.g, originalColor.b, 0) })
            )
            .delay(0.5);

        tween(this.handNode).repeatForever(action).start();
    }
    
    update(deltaTime: number) {
        if (!this.isHandHiddenByMove) {
            for (let i = 0; i < this.imageArray.length; i++) {
                const imageSprite = this.imageArray[i];
                const lastPos = this.imageLastPositions[i];

                if (imageSprite && imageSprite.isValid && lastPos) {
                    const currentPos = imageSprite.node.getPosition();
                    if (!currentPos.equals(lastPos)) {
                        console.log(`Phát hiện ImageArray[${i}] di chuyển -> Ẩn Hand.`);
                        if (this.handNode) {
                            this.handNode.active = false;
                        }
                        Tween.stopAllByTarget(this.handNode);
                        this.isHandHiddenByMove = true;
                        break;
                    }
                }
            }
        }

        if (!this.storeNode || !this.backgrlineNode || !this.hoaNode || this.imageArray.length === 0) {
            return;
        }

        for (let i = 0; i < this.imageArray.length; i++) {
            const imageSprite = this.imageArray[i];

            if ((!imageSprite || !imageSprite.isValid) && !this.imageDestroyedState[i]) {
                this.imageDestroyedState[i] = true;
                console.log(`✅ Phần tử tại vị trí ${i} trong imageArray đã bị hủy!`);
                
                // ✨ THÊM MỚI: Tăng biến đếm và cập nhật Label
                this.destroyedCount++;
                if (this.countLabel) {
                    this.countLabel.string = this.destroyedCount.toString();
                }

                const itemNode = this.itemArray[i];
                const animationNode = this.AnimationArray[i];

                if (itemNode && animationNode) {
                    itemNode.active = true;
                    console.log(`-> ✨ Hiển thị tạm thời Item[${i}]!`);

                    tween(this.node)
                        .delay(1.0)
                        .call(() => {
                            itemNode.active = false; 
                            animationNode.active = true; 
                            console.log(`-> 💥 Hiển thị Animation[${i}]!`);
                        })
                        .start();
                }
            }
        }
        
        // Điều kiện kích hoạt hiệu ứng cuối cùng (dùng biến đếm đã có)
        if (this.destroyedCount === 4 && !this.isAnimationTriggered) {
           this.isAnimationTriggered = true;
                    this.scheduleOnce(() => {
                this.storeNode.active = true;
            }, 2);
           this.Bubber.active = false;
            this.Number.active = false;

           const uiTransform = this.backgrlineNode.getComponent(UITransform);
           if (uiTransform) {
               const currentWidth = uiTransform.contentSize.width;

               tween(uiTransform)
                   .delay(1.0)
                   .to(1.0, { contentSize: size(currentWidth, 4000) })
                   .call(() => {
                       this.hoaNode.active = true;
                   })
                   .start();
           }
        }
    }
}