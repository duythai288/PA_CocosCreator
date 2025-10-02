import { _decorator, Component, Node, UIOpacity, sp } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Spine')
export class Spine extends Component {

    @property({
        type: [Node],
        tooltip: 'Kéo các Node Guide vào đây'
    })
    itemGuice: Node[] = [];

    @property({
        type: [Node],
        tooltip: 'Kéo các Node có màu và chứa Skeleton vào đây'
    })
    itemColor: Node[] = [];

     @property({
        type: [Node],
        tooltip: 'Kéo các Node có màu và chứa Skeleton vào đây'
    })
    itemPosition: Node[] = [];

    start() {
        
    }

    update(deltaTime: number) {
        // Lặp qua mảng itemColor để kiểm tra
        for (let i = 0; i < this.itemColor.length; i++) {
            const colorNode = this.itemColor[i];
            
            // Lấy component UIOpacity từ node màu
            const uiOpacity = colorNode.getComponent(UIOpacity);

            // --- Logic ẩn itemGuice từ yêu cầu trước ---
            if (this.itemGuice[i]) {
                if (uiOpacity && uiOpacity.opacity === 255) {
                    this.itemGuice[i].active = false;
                    this.itemPosition[i].active = false;
                }
            }
        }
    }
}