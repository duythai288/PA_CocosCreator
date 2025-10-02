import { _decorator, Component, Node, v3, tween, UIOpacity } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Bub')
export class Bub extends Component {

    @property(Node)
    bup: Node | null = null;

    @property(Node)
    bubV2: Node | null = null;

    start() {
        if (this.bup) {
            this.bup.setScale(v3(0, 0, 0));
            tween(this.bup)
                .to(1, { scale: v3(1, 1, 1) }, { easing: 'backOut' })
                .start();
        }
        if (this.bubV2) {
            const initialScale = this.bubV2.getScale();
            const scaleUpValue = v3(initialScale.x * 1.05, initialScale.y * 1.05, initialScale.z);
            
            tween(this.bubV2)
                .to(0.3, { scale: scaleUpValue }, { easing: 'sineOut' })
                .to(0.4, { scale: initialScale }, { easing: 'sineIn' })
                .union()
                .repeatForever()
                .start();
        }
    }

    update(deltaTime: number) {
        
    }
}