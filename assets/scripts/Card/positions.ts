import { _decorator, Component, Node, tween, v3, Vec3 } from 'cc';
import { DrawCardV2 } from './DrawCardV2'; // Import script DrawCardV2
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {

    @property(DrawCardV2)
    card: DrawCardV2 = null;

   // Mã mới - Chạy ngay lập tức
start() {
    this.playCardIntro();
}

    playCardIntro() {
        if (!this.card || !this.card.pointNode) {
            console.error("Chưa gán Card hoặc Point Node trong GameManager!");
            return;
        }

        const point = this.card.pointNode;
        const startPosition = point.getPosition(); // Lấy vị trí local ban đầu
        const moveDistance = -600; // Khoảng cách di chuyển

        // 1. Báo cho lá bài bắt đầu theo dõi pointNode
        this.card.startFlippingWithPoint();

        // 2. Tạo một tween để di chuyển pointNode
        tween(point)
            .to(0, { position: v3(startPosition.x, startPosition.y - moveDistance, startPosition.z) }) // Di chuyển xuống dưới
            .to(1, { position: startPosition }) // Quay trở lại vị trí ban đầu
            .call(() => {
                // 3. Báo cho lá bài ngừng theo dõi và reset
                this.card.stopFlipping();
            })
            .start();
    }
}