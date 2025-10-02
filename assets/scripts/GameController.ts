import { _decorator, Component, Node, log, UIOpacity } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameController')
export class GameController extends Component {

    @property({
        type: [Node],
        tooltip: 'Kéo các node có component UIOpacity vào đây. Script sẽ theo dõi độ mờ của chúng.'
    })
    public colliderImages: Node[] = [];

    @property({
        type: [Node],
        tooltip: 'Kéo các node ngôi sao tương ứng vào đây theo đúng thứ tự.'
    })
    public stars: Node[] = [];

    // Mảng này dùng để đánh dấu xem hiệu ứng đã được kích hoạt cho phần tử này chưa
    // để tránh việc gọi hiệu ứng lặp đi lặp lại mỗi frame.
    private _isTriggered: boolean[] = [];

    start() {
        if (this.colliderImages.length !== this.stars.length) {
            log('CẢNH BÁO: Số lượng phần tử trong mảng colliderImages và stars không bằng nhau!');
            return;
        }

        // Khởi tạo trạng thái và ẩn tất cả các ngôi sao
        this.colliderImages.forEach((imageNode, index) => {
            // Kiểm tra để chắc chắn rằng mỗi node được gán đều có component UIOpacity
            if (!imageNode.getComponent(UIOpacity)) {
                log(`LỖI: Node "${imageNode.name}" tại vị trí ${index} thiếu component UIOpacity.`);
            }
            // Ban đầu, chưa có hiệu ứng nào được kích hoạt
            this._isTriggered[index] = false;
        });

        this.stars.forEach(starNode => {
            if (starNode) {
                starNode.active = false;
            }
        });
    }

    update(deltaTime: number) {
        this.colliderImages.forEach((imageNode, index) => {
            // Nếu hiệu ứng cho phần tử này đã được kích hoạt rồi thì bỏ qua, không cần kiểm tra nữa.
            if (this._isTriggered[index]) {
                return;
            }

            // Lấy component UIOpacity từ node
            const uiOpacity = imageNode.getComponent(UIOpacity);

            // Điều kiện mới:
            // 1. Component UIOpacity phải tồn tại (uiOpacity != null)
            // 2. Giá trị opacity phải bằng 255
            if (uiOpacity && uiOpacity.opacity === 255) {
                // Đánh dấu là đã kích hoạt ngay lập tức để không bị gọi lại ở frame sau
                this._isTriggered[index] = true;
                
                // Gọi hàm để hiển thị ngôi sao sau 2 giây
                this.showStarAfterDelay(index);
            }
        });
    }

    /**
     * Kích hoạt hiển thị ngôi sao sau một khoảng thời gian
     * @param index Vị trí của phần tử trong mảng
     */
    showStarAfterDelay(index: number) {
        const starNode = this.stars[index];
        if (!starNode) {
            log(`Không tìm thấy ngôi sao tương ứng tại vị trí ${index}`);
            return;
        }

        // Hẹn giờ 2 giây, sau đó thực thi hàm bên trong
        this.scheduleOnce(() => {
            starNode.active = true;
        }, 0.5); // Thời gian chờ 2 giây
    }
}