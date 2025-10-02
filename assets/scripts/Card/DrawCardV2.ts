// Thêm 'tween' và 'v3' vào danh sách import
import { _decorator, Component, Node, dynamicAtlasManager, Material, Sprite, UITransform, Vec2, Vec3, v2, tween, v3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('DrawCardV2')
export class DrawCardV2 extends Component {
    // --- Các thuộc tính cũ giữ nguyên ---
    private _backMaterialNode: Node;
    private _frontMaterialNode: Node;
    private _backMaterial: Material;
    private _frontMaterial: Material;
    private _touchLayer: Node;

    @property({
        type: Node,
        tooltip: "Node mô phỏng điểm chạm. Kéo Node bạn muốn dùng để điều khiển vào đây."
    })
    public pointNode: Node = null;

    private flipStartPos: Vec2 = null;

    // --- Các hàm cũ giữ nguyên ---
    start() {
        this._backMaterialNode = this.node.getChildByName("cardBg")!;
        this._frontMaterialNode = this._backMaterialNode.getChildByName("cardNum")!;
        this._backMaterial = this._backMaterialNode.getComponent(Sprite)!.getSharedMaterial(0)!;
        this._frontMaterial = this._frontMaterialNode.getComponent(Sprite)!.getSharedMaterial(0)!;
        this._touchLayer = this.node.getChildByName("touchLayer")!;

        let shadowDis = this._backMaterialNode.getComponent(UITransform)!.contentSize.width * this._backMaterialNode.getScale().x * 0.1;
        this._frontMaterial.setProperty('shadowDis', shadowDis);
    }

    update(dt: number) {
        if (this.flipStartPos && this.pointNode) {
            const pointWorldPos = this.pointNode.getComponent(UITransform)!.convertToWorldSpaceAR(Vec3.ZERO);
            const currentSecondPos = v2(pointWorldPos.x, pointWorldPos.y);
            this.runActionCard(this.flipStartPos, currentSecondPos);
        }
    }

    public startFlippingWithPoint() {
        if (!this.pointNode) {
            console.error("Lỗi: Chưa gán 'pointNode' cho DrawCardV2 script!");
            return;
        }
        const pointWorldPos = this.pointNode.getComponent(UITransform)!.convertToWorldSpaceAR(Vec3.ZERO);
        this.flipStartPos = v2(pointWorldPos.x, pointWorldPos.y);
    }

    public stopFlipping() {
        this.flipStartPos = null;
        this.resetPos();
    }

    resetPos() {
        let initPos = new Vec2();
        this._backMaterial.setProperty('firstPos', initPos);
        this._backMaterial.setProperty('secondPos', initPos);
        this._frontMaterial.setProperty('firstPos', initPos);
        this._frontMaterial.setProperty('secondPos', initPos);
    }

    runActionCard(firstPos: Vec2, secondPos: Vec2) {
        this._backMaterial.setProperty('firstPos', firstPos);
        this._backMaterial.setProperty('secondPos', secondPos);
        this._frontMaterial.setProperty('firstPos', firstPos);
        this._frontMaterial.setProperty('secondPos', secondPos);
    }
    
    public animateFlipDown(duration: number = 0.5, fromCorner: number = 0) {
        const uiTransform = this.node.getComponent(UITransform);
        if (!uiTransform) return;

        // 1. Xác định các điểm neo và điểm điều khiển dựa trên kích thước lá bài
        const w = uiTransform.width / 2;
        const h = uiTransform.height / 2;

        let firstPosLocal: Vec3; // Điểm neo (góc bài)
        let secondPosLocal_Start: Vec3; // Điểm điều khiển lúc bắt đầu (để bài lật hoàn toàn)
        
        // Xác định các góc dựa trên tham số fromCorner
        switch(fromCorner) {
            case 1: // Dưới-Trái
                firstPosLocal = v3(-w, -h, 0);
                secondPosLocal_Start = v3(w, h, 0);
                break;
            case 2: // Trên-Phải
                firstPosLocal = v3(w, h, 0);
                secondPosLocal_Start = v3(-w, -h, 0);
                break;
            case 3: // Trên-Trái
                firstPosLocal = v3(-w, h, 0);
                secondPosLocal_Start = v3(w, -h, 0);
                break;
            default: // 0: Dưới-Phải (mặc định)
                firstPosLocal = v3(w, -h, 0);
                secondPosLocal_Start = v3(-w, h, 0);
                break;
        }

        // Chuyển tọa độ local sang world space
        const firstPosWorld = uiTransform.convertToWorldSpaceAR(firstPosLocal);
        const secondPosWorld_Start = uiTransform.convertToWorldSpaceAR(secondPosLocal_Start);
        
        // Điểm kết thúc của animation chính là điểm neo
        const firstPos = v2(firstPosWorld.x, firstPosWorld.y);
        const secondPos_Start = v2(secondPosWorld_Start.x, secondPosWorld_Start.y);
        
        // 2. Tạo một đối tượng tạm để tween
        let control = { pos: secondPos_Start.clone() };

        // 3. Dừng các tween cũ (nếu có) và bắt đầu tween mới
        tween(control)
            .to(duration, { pos: firstPos }, { // Di chuyển 'pos' về vị trí của firstPos
                easing: 'cubicOut', // Làm cho chuyển động mượt hơn ở cuối
                onUpdate: () => {
                    // Cập nhật shader trong mỗi frame của tween
                    this.runActionCard(firstPos, control.pos);
                }
            })
            .call(() => {
                // Đảm bảo lá bài phẳng hoàn toàn khi kết thúc
                this.resetPos();
            })
            .start();
    }

    // ----- HÀM MỚI ĐƯỢC THÊM VÀO -----
    /**
     * Animate lật ngửa lá bài lên từ một góc.
     * @param duration Thời gian thực hiện animation.
     * @param fromCorner Góc bắt đầu lật (0: Dưới-Phải, 1: Dưới-Trái, 2: Trên-Phải, 3: Trên-Trái).
     * @param onComplete Hàm callback sẽ được gọi khi animation hoàn tất.
     */
    public animateFlipUp(duration: number = 0.5, fromCorner: number = 0, onComplete?: () => void) {
        const uiTransform = this.node.getComponent(UITransform);
        if (!uiTransform) return;

        // Đảm bảo lá bài ở trạng thái phẳng trước khi bắt đầu
        this.resetPos();

        // --- Các bước tính toán tọa độ giống hệt animateFlipDown ---
        const w = uiTransform.width / 2;
        const h = uiTransform.height / 2;

        let firstPosLocal: Vec3;
        let secondPosLocal_End: Vec3; // Đổi tên biến để rõ nghĩa hơn, đây là điểm KẾT THÚC

        switch(fromCorner) {
            case 1: // Dưới-Trái
                firstPosLocal = v3(-w, -h, 0);
                secondPosLocal_End = v3(w, h, 0);
                break;
            case 2: // Trên-Phải
                firstPosLocal = v3(w, h, 0);
                secondPosLocal_End = v3(-w, -h, 0);
                break;
            case 3: // Trên-Trái
                firstPosLocal = v3(-w, h, 0);
                secondPosLocal_End = v3(w, -h, 0);
                break;
            default: // 0: Dưới-Phải (mặc định)
                firstPosLocal = v3(w, -h, 0);
                secondPosLocal_End = v3(-w, h, 0);
                break;
        }

        const firstPosWorld = uiTransform.convertToWorldSpaceAR(firstPosLocal);
        const secondPosWorld_End = uiTransform.convertToWorldSpaceAR(secondPosLocal_End);
        
        const firstPos = v2(firstPosWorld.x, firstPosWorld.y);
        const secondPos_End = v2(secondPosWorld_End.x, secondPosWorld_End.y);
        
        // --- Logic Tween đảo ngược ---

        // KHÁC BIỆT 1: Điểm bắt đầu là điểm neo (vì lá bài đang phẳng)
        let control = { pos: firstPos.clone() };

        tween(control)
            // KHÁC BIỆT 2: Điểm kết thúc là góc đối diện (để lật hoàn toàn lá bài)
            .to(duration, { pos: secondPos_End }, {
                easing: 'cubicIn', // Dùng 'cubicIn' để animation nhanh dần, tạo cảm giác lật mạnh hơn
                onUpdate: () => {
                    this.runActionCard(firstPos, control.pos);
                }
            })
            .call(() => {
                // Gọi hàm callback khi hoàn tất (nếu có)
                if (onComplete) {
                    onComplete();
                }
            })
            .start();
    }
}