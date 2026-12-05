---
title: 3GB 显存跑满血 MiniMax H3：h3-ncnn-vulkan 本地部署指南（转载整理）
date: 2026-12-05
order: 2
category:
  - AI 技术
tags:
  - MiniMax H3
  - ncnn
  - Vulkan
  - AI 视频生成
  - 本地部署
---

> 本文转载并整理自零度博客《太疯狂了！3GB 显存就能本地运行满血 MiniMax H3！》，补充了部署前的核对清单与踩坑提醒。原文为视频实测向的教程，文字部分主要讲安装与提示词写法，本文只保留可复现的技术内容，效果演示请看原文。

::: warning 转载声明
- **原文作者**：零度博客（freedidi.com）admin
- **原文标题**：太疯狂了！3GB 显存就能本地运行满血 MiniMax H3！不量化、不蒸馏，AMD、Intel 核显通通能跑，还能生成带立体声音频的 AI 视频！
- **原文链接**：<https://www.freedidi.com/26223.html>（2026-12-03 发布）
- 版权归原作者所有，本站仅作学习存档；命令、链接等事实性内容已核对，观点与性能结论均引自原文。
:::

## 一、这件事的核心：把 128GB 的模型塞进 3GB 显存

原文的爆点有三个，缺一个都不成立：

| 维度 | 传统做法 | h3-ncnn-vulkan 的做法 |
|---|---|---|
| 推理后端 | NVIDIA CUDA（绑死 N 卡） | Vulkan（N 卡 / A 卡 / Intel 核显都能跑） |
| 模型精度 | 量化、蒸馏换显存 | 不量化、不蒸馏，保留原精度权重 |
| 运行环境 | Python + PyTorch + FFmpeg 全家桶 | 免安装，解压即用 |
| 显存占用 | 数十 GB 起 | 原文称最低约 3GB 显存 + 1.7GB 内存 |

主角是 **MiniMax H3**——一个参数体量对应约 128GB 权重的视频生成模型，能同时输出画面和**立体声音频**。国内开发者 **nihui**（ncnn 的主要作者之一）基于腾讯开源的 **ncnn** 推理框架，把整套推理搬到了 Vulkan 上，项目名为 [`nihui/h3-ncnn-vulkan`](https://github.com/nihui/h3-ncnn-vulkan)（仓库描述即「ncnn implementation of MiniMax-H3 for video and stereo audio generation from text, keyframes or multimodal references」）。

除了文生视频 + 音频（T2VA），项目还支持：

- 首尾帧生视频（FL2VA）
- 图片、视频多模态参考
- LoRA
- 若干加速方案

::: important 先把账算清楚
"3GB 显存" 指的是**运行时占用**，不是模型体积。完整 BF16 权重躺在硬盘上是 **128GB（T2VA）** 到 **206GB（全功能）**——显存门槛降低了，**硬盘门槛和下载时间并没有**。打算尝试前先确认剩余空间和网络条件。
:::

## 二、部署前的核对清单

原文给的是两套部署路径，动手前建议先过一遍这几项：

1. **显卡是否支持 Vulkan**：NVIDIA、AMD、Intel 独显/核显理论上都可以，但驱动需较新；核显共享系统内存，实际速度取决于内存带宽，别照搬独显的预期。
2. **硬盘空间**：仅 T2VA 就要约 128GB，全量约 206GB。
3. **下载条件**：模型托管在 Hugging Face，原文明确提示国内直连困难，需要自行解决网络问题。
4. **耐心**：全精度权重下载耗时以小时计，且首次启动还要加载模型。

## 三、方案一：LocModel 一键部署（适合新手）

[LocModel](https://locmodel.com) 是一个本地模型客户端，主打「下载即用」，覆盖本地大模型、AI 绘图、视频生成与本地 Agent。

操作路径：

1. 安装 **v3.7.1 或更新版本**（旧版本没有内置该推理引擎，必须升级）；
2. 打开左侧「视频」分类，找到「有声视频」；
3. 首次启动会触发模型下载，总量 100 多 GB，需保证硬盘空间与网络；
4. 下载完成后直接在界面里生成。

适合完全不想碰命令行的人；代价是模型目录、参数都被客户端托管，想调加速方案或换 LoRA 时不如手动部署自由。

## 四、方案二：手动部署（适合想调参的人）

### 4.1 三个下载件

| 步骤 | 内容 | 地址 |
|---|---|---|
| 1 | h3-ncnn-vulkan 开源项目（编译好的发行包） | [GitHub Releases](https://github.com/nihui/h3-ncnn-vulkan) |
| 1' | 同上，国内网盘镜像 | [夸克网盘](https://pan.quark.cn/s/0d6b485bfee1) |
| 2 | 一键启动脚本 | [网盘下载](https://pan.cloudeop.com/s/9CB96C17C1CB6463) |
| 3 | 模型权重（见下节三套方案） | Hugging Face `nihui-szyl/h3-ncnn` |

启动脚本解压后放进 `h3-ncnn-vulkan` 根目录，与主程序同级。

### 4.2 按需下载模型

进入 `h3-ncnn-vulkan` 根目录后执行（三选一，**B 之前必须先做 A**）：

**方案 A：只要文生视频 + 音频（T2VA，约 128GB）**

```bash
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/LICENSE" --include "h3/NOTICE" --include "h3/processor/*" --include "h3/text_encoder/*" --include "h3/vae/decoder.ncnn.*" --include "h3/audio_vae/decoder.ncnn.*" --include "h3/transformer/fl2va/transformer-core.ncnn.*" --include "h3/transformer/fl2va/fixed-build/modulations.ncnn.*" --include "h3/transformer/fl2va/fixed-modulations-bf16-steps50-none.bin"
```

**方案 B：在 A 之上追加首尾帧能力（FL2VA，额外约 2.9GB）**

```bash
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/vision/*" --include "h3/vae/encoder_spatial.ncnn.*" --include "h3/transformer/fl2va/fixed-modulations-bf16-steps50-video.bin"
```

**方案 C：全量下载（文生 + 首尾帧 + 多模态参考，约 206GB）**

```bash
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/*"
```

::: tip 为什么 A 只下了 `fl2va` 目录的一部分
注意 A 里的文件清单：`transformer-core` 是主干，`steps50-none` 是「无首尾帧条件」的调制参数；B 追加的 `steps50-video` 才是带首尾帧条件的调制参数，`vision` 与 `encoder_spatial` 则是编码参考帧所需的视觉编码器。因此 A→B 是**同一套主干、加装条件分支**，不是换模型，额外只要 2.9GB。
:::

下载完成后运行一键启动脚本即可。原文提到启动后可直接生成，也支持在配置里切换加速方案。

## 五、提示词怎么写：原文给出的两个范例

以下是原文演示用的提示词，可直接作为模板改写。

### 5.1 文生视频：分镜时间轴写法

原文的思路值得抄：**先定视觉风格，再按时码切分镜，最后单列音频**。

```text
【视觉与风格设定】
宋韵东方人文电影风格，真实生活流自然抓拍感。核心表现“繁华市井与清冷人物”的反差：楼下人声鼎沸、时光流动，楼上女子安静自持，偶然回眸仿佛时间暂停。50mm定焦，f1.4–f2.0浅景深，35mm胶片颗粒，轻微柔焦与halation，高光柔和。奶油米白、暖木色、灰青瓦色为主，点缀低饱和朱红与淡金色。北宋东京繁华街市，摊贩、灯笼、行人、二层木质阁楼，真实市井烟火气。
【分镜时间轴】
00:00-00:04｜东京街市与阁楼小姐
街市人流涌动，小姐倚栏寻找，眉间微收，安静等待。
00:04-00:08｜书生出现
俯拍人群，背书箱的书生停步抬头，认出小姐后轻轻挥手。
00:08-00:11.5｜小姐认出书生
小姐眼眸亮起，笑意漫开，团扇贴近胸前，随即转身快步离开阁楼。
00:11.5-00:16.5｜丫鬟追赶
丫鬟匆忙收拾团扇、披帛与包袱，追下楼梯：“小姐，您慢些！我这就来！”
00:16.5-00:21｜奔向街市
小姐回头忍笑，脚步不停；书生站在人群边缘安静等待，小姐穿过人群向他靠近。
00:21-00:25｜久别重逢
两人在街市相对而立，目光交汇后不约而同笑起来；丫鬟抱着包袱气喘吁吁赶到，三人定格在繁华市井中。
【音频】
市井交谈、摊贩叫卖、脚步与衣料摩擦声为主，搭配轻柔箫笛国风纯音乐。
```

模型自带音频通道，所以提示词里要显式描述**环境音与人声**，否则容易只出声场没内容。

### 5.2 首尾帧生视频：把「过程」写清楚

首尾帧模式的提示词重点不是画面风格，而是**两个关键帧之间发生了什么**：

```text
电影级真实摄影风格，保持首尾帧人物的面容、发型、服装及环境高度一致。

镜头开始时，女子背对镜头，站在白雪覆盖的木屋前。微风轻轻吹动她的黑色长发和黑色皮草。随后，女子缓缓转动肩膀与上半身，自然地回眸，逐渐转过身体面向镜头。长发随着转身轻柔摆动，黑色皮草自然滑动，展现优雅的动态质感。

转身过程中，女子微微侧头，目光自然地看向镜头，露出精致漂亮的面容，神情从容、优雅，带有一丝迷人的微笑。最终自然停留在参考尾帧的姿态。

摄影机保持稳定，配合轻微的电影感推进，人物动作连贯流畅，头发、衣物和身体运动符合真实物理规律。背景木屋、积雪、树林及光影保持稳定。自然冷色调，电影级光影，浅景深，真实皮肤质感，高清细节。
```

三个抓手：**首句锁定一致性**、**中间写动作的物理细节（头发、衣料、惯性）**、**末句明确落点在尾帧**。

## 六、几点提醒

- **显存 ≠ 门槛的全部**：3GB 能跑起来，但生成一条 5 秒片段的时间与显卡算力、内存带宽强相关，核显体验会明显弱于独显。
- **"不量化不蒸馏" 的代价是 I/O**：每次启动都要把权重读进显存/内存，机械硬盘会成为瓶颈，建议放 SSD。
- **网络与授权**：模型权重在 Hugging Face，下载请遵守该仓库许可证（清单里已包含 `LICENSE` 与 `NOTICE`，商用前务必自行确认）。
- **效果自评**：原文以视频形式展示生成结果，本文不转述具体评测结论，建议在本地跑通后按自己的题材试。

## 七、相关链接

| 资源 | 链接 |
|---|---|
| 原文 | <https://www.freedidi.com/26223.html> |
| 项目仓库 | <https://github.com/nihui/h3-ncnn-vulkan> |
| 模型权重 | <https://huggingface.co/nihui-szyl/h3-ncnn> |
| LocModel | <https://locmodel.com> |
| 项目镜像（夸克） | <https://pan.quark.cn/s/0d6b485bfee1> |
| 启动脚本（网盘） | <https://pan.cloudeop.com/s/9CB96C17C1CB6463> |
