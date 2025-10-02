import { _decorator, Component, Node, v3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Hieuung')
export class Hieuung extends Component {
    // --- Các thuộc tính cho hiệu ứng nhịp thở ---
    @property({
        tooltip: 'Tỷ lệ nhỏ nhất mà nút sẽ co lại'
    })
    minScale: number = 0.95;

    @property({
        tooltip: 'Tỷ lệ lớn nhất mà nút sẽ phồng ra'
    })
    maxScale: number = 1.05;

    @property({
        tooltip: 'Tốc độ của hiệu ứng nhịp thở'
    })
    speed: number = 1.5;

    // --- Thuộc tính MỚI cho hiệu ứng phóng to ban đầu ---
    @property({
        tooltip: 'Tốc độ phóng to từ 0 lên 1 lúc ban đầu'
    })
    initialSpeed: number = 2.5;

    private _timer: number = 0;
    // --- Biến MỚI để kiểm tra trạng thái ---
    private _isReadyForPulse: boolean = false;

    start() {
        // Bắt đầu với kích thước bằng 0
        this.node.setScale(v3(0, 0, 0));
    }

    update(deltaTime: number) {
        // KIỂM TRA: Hiệu ứng phóng to ban đầu đã xong chưa?
        if (!this._isReadyForPulse) {
            // --- TRẠNG THÁI 1: Phóng to từ 0 lên 1 ---
            let currentScale = this.node.scale.x;
            currentScale += deltaTime * this.initialSpeed;

            // Nếu đã phóng to tới hoặc vượt qua 1
            if (currentScale >= 1) {
                currentScale = 1; // Chốt lại kích thước là 1
                this._isReadyForPulse = true; // Đánh dấu là đã sẵn sàng cho trạng thái 2
                this._timer = 0; // Reset timer để hiệu ứng nhịp thở bắt đầu mượt mà
            }
            
            this.node.setScale(v3(currentScale, currentScale, currentScale));

        } else {
            // --- TRẠNG THÁI 2: Hiệu ứng nhịp thở (giống như code cũ) ---
            this._timer += deltaTime * this.speed;
            const sinValue = Math.sin(this._timer);
            const range = this.maxScale - this.minScale;
            // Công thức này bắt đầu tại scale 1 vì sin(0)=0
            const currentScale = this.minScale + (sinValue + 1) / 2 * range; 
            
            this.node.setScale(v3(currentScale, currentScale, currentScale));
        }
    }
}