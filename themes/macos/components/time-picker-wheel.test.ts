import {runTimePickerContract} from "../../../src/testing/time-picker-contract-suite";
import TimePickerWheel from "./TimePickerWheel.vue";

/**
 * macOS 主题的滚轮实现跑的是与库默认实现**完全同一份**用例。
 *
 * 这就是主题作者的自证方式：从 `@notnotype/nb-ui/testing` 拿套件，套自己的实现，
 * 全绿才算实现了 `time-picker@1`。库这边不需要知道有哪些第三方实现存在。
 *
 * 两个实现的长相和操作完全不同——一个能打字、候选是竖列表，一个不能打字、
 * 小时分钟是两根滚轮——却过同一份用例，正说明契约钉的是数据和行为，不是 DOM。
 */
runTimePickerContract("macos-wheel", TimePickerWheel);
