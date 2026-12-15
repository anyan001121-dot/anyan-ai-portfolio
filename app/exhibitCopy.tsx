import type { ProjectId } from "./projects";
import type { ReactNode } from "react";

type Label = { description: ReactNode; hook?: string; action?: string; status?: string };
export const exhibitCopy: Record<ProjectId, Label> = {
  video: {
    status:"可运行后端", hook:"拒绝大模型“一本正经地编造”。", action:"查看溯源逻辑",
    description:"面对长视频检索中常见的“AI 幻觉”，我搭建了一套可溯源的证据核验 Agent。它能将视频观点逐条拆解，把每一句结论死死钉在原话文本与精确时间戳上；内置 Checkpoint 机制，哪怕长任务意外中断，也能从断点从容续跑。"
  },
  focus: {
    status:"已上线", hook:"为多线并行者设计的“低阻力”工作台。", action:"体验工作台",
    description:"当所有截止日期一起压过来，人往往瘫痪在“先做哪件”的内耗里。FocusFlow 用 AI 把庞杂目标切分成无痛的第一步，在界面上做减法，只留眼前这一件事；支持随时挂起切换、草稿秒级接回与任务树复盘。"
  },
  qar: {
    status:"MathorCup 全国二等奖", action:"查看建模推演",
    description:<>在百余项高噪声的真实飞行 QAR 参数里，真正决定安全边界的信号往往藏在深处。作为团队建模主力，我通过特征工程与统计降维，从海量传感器数据中精准筛出 <b>5 项核心预警指标</b>，构建出兼具高精度与强解释性的风险评估模型。</>
  },
  mood: {description:"把记录情绪的门槛降到“一次轻点”。它不逼你写长篇大论，而是将每天的心情悄悄种成一座会生长的数字花园，过几天回头翻看，自会看见时间的温柔。"},
  aybot: {description:"用五个节点串联起一次严谨的问答。它不仅给出答案，更把推理依据摊在阳光下——每一段回答引用了哪份资料、出自哪一页，皆可一键回查。"},
  quiz: {description:<>为秋招实战打磨的轻量化刷题工具。将 <b>727 道</b>真题结构化拆解为三大能力模块，答完即看深度解析，错题自动沉淀为专属复习清单，把盲目刷题变成精准补漏。</>},
  ev: {description:<>量化测算交通电动化对“双碳”目标的真实贡献。耦合产业增长曲线与碳排放模型，历史样本拟合优度 <b>R² 高达 0.973</b>，为绿色政策推演提供数据标尺。</>},
  thesis: {description:<>基于 <b>N = 3,808</b> 例真实样本的严谨统计推断。在控制多项混杂变量后量化验证：BMI 每上升 1 kg/m²，空腹血糖约升高 <b>1.2%</b>，而保护性高密度脂蛋白（HDL）约下降 <b>1.4%</b>。</>},
  movie: {description:<>试图在电影上映前读懂市场的偏好。对比集成学习与核方法在多维特征上的表现（随机森林 <b>AUC 达 0.769</b>，SVM 召回率 <b>45.5%</b>），量化拆解主创阵容与题材对商业回报的权重。</>}
};
