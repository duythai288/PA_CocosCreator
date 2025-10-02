import { _decorator, Component, Node, input, Input, EventTouch, tween, UIOpacity, Tween, UIOpacityComponent } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Item_Clore')
export class Item_Clore extends Component {

    @property({
        type: Node,
        tooltip: 'Node sẽ hiển thị và nhấp nháy khi chạm vào'
    })
    public guideColorNode: Node | null = null;

    // Chỉ cần một biến để quản lý tween duy nhất
    private _activeTween: Tween<UIOpacity> | null = null;

    start() {
        if (!this.guideColorNode) {
            console.warn('Vui lòng kéo node Guide_color vào thuộc tính của script Item_Clore');
            return;
        }
        // Ban đầu ẩn node đi
        this.guideColorNode.active = false;

        // Đăng ký các sự kiện chạm
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onDestroy() {
        this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    /**
     * Được gọi khi người dùng bắt đầu chạm vào node
     */
    private onTouchStart(event: EventTouch) {
        if (!this.guideColorNode) return;

        // Dừng tween cũ nếu có để tránh chạy nhiều hiệu ứng cùng lúc
        if (this._activeTween) {
            this._activeTween.stop();
        }

        const uiOpacity = this.guideColorNode.getComponent(UIOpacity);
        if (!uiOpacity) {
            console.warn('Node Guide_color cần có component UIOpacity.');
            return;
        }

        // --- BẮT ĐẦU HIỆU ỨNG ---
        // 1. Làm cho node có thể nhìn thấy và reset độ mờ
        this.guideColorNode.active = true;
        uiOpacity.opacity = 255;

        // 2. Tạo một tween duy nhất thực hiện việc nhấp nháy liên tục
        this._activeTween = tween(uiOpacity)
            // Chuỗi hành động nhấp nháy
            .to(0.5, { opacity: 0 })   // Mờ đi
            .to(0.5, { opacity: 255 }) // Hiện ra
            // Gom 2 hành động trên thành một khối
            .union()
            // Lặp lại khối đó mãi mãi
            .repeatForever()
            .start();
    }

    /**
     * Được gọi khi người dùng kết thúc chạm
     */
    private onTouchEnd(event: EventTouch) {
        if (!this.guideColorNode) return;

        // Dừng hiệu ứng đang chạy
        if (this._activeTween) {
            this._activeTween.stop();
            this._activeTween = null;
        }

        // Ẩn node đi
        this.guideColorNode.active = false;
    }
}