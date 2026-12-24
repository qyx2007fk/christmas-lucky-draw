# ✦ MAISON NOËL · 圣夜鎏金奇迹殿堂

电影级开场幕布动画 + **原神级全屏流星祈愿演出** + **Nano Banana 定制白金驯鹿圣诞雪橇与 12 幅高定画作** + **同 IP 与设备指纹防多号锁** + **隐秘主理人监控台（支持一键接入 Supabase 云端同步）**。

🔗 **线上体验**：[https://qyx2007fk.github.io/christmas-lucky-draw/](https://qyx2007fk.github.io/christmas-lucky-draw/)

## ✨ 最新核心亮点

- **🦌 精美白金驯鹿雪橇画作 (`assets/santa-sleigh.jpg`)**：彻底替换代码简笔画，由 Nano Banana 定制绘制四匹雪白金角驯鹿拉着皇家绯红雕花雪橇，采用纯黑底 `screen` 无缝融图并伴随金色星尘尾迹划过巴黎皇宫穹顶。
- **🌠 原神级全屏流星祈愿演出 (`js/wish-cinema.js`)**：
  - 全屏 60fps 星空跃迁 → 划破苍穹的流星坠落 → **空中戏剧性变色（星光蓝 → 紫红 SR / 刺目熔金超新星 SSR 伴随金色闪电与竖琴圣歌）** → 地平线光束炸裂 → 星芒肖像揭晓 + 多段物理烟花雨（右上角支持「跳过祈愿」）。
- **🛡️ 真实公网 IP + 设备指纹防多号机制 (`js/ip-guard.js`)**：
  - 自动探测访客公网 IP、归属地与浏览器硬件指纹，同一 IP / 同一设备严格仅限抽奖 1 次；换新小号登录立即触发防刷拦截并实时上报至主理人监控台（主理人后台可按需一键「解封IP」或开关此策略）。
- **☁️ 内置 Supabase 云端跨设备同步 (`supabase-schema.sql`)**：
  - 无需依赖本地插件登录，直接将 [supabase-schema.sql](./supabase-schema.sql) 粘贴至 Supabase SQL Editor 运行，并在隐秘监控台（`#sentinel`）填入 Project URL 和 Publishable/Anon Key，即可秒切全网跨手机服务端 IP 唯一锁与实时数据同步！
