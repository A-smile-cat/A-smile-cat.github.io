---
title: 太疯狂了！3GB 显存就能本地运行满血 MiniMax H3！不量化、不蒸馏，AMD、Intel 核显通通能跑，还能生成带立体声音频的 AI 视频！
date: 2026-12-03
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

AI 视频生成的硬件门槛，这次真的被打穿了！一个高达 128GB 的 MiniMax H3 视频生成大模型，如今竟然可以在普通电脑上本地运行！国内开源大神 nihui 基于腾讯开源的 ncnn 推理框架，推出了全新的 **h3-ncnn-vulkan** 项目。

![image](./assets/h3-ncnn/001.jpg)

不需要量化、不需要蒸馏，保留模型原有的高精度计算能力，最低只需要约 1.7GB 系统内存和 3GB 显存，就有机会生成 5 秒左右的视频，而且还能同步生成立体声音频！

![image](./assets/h3-ncnn/002.jpg)

更令人惊讶的是，这次彻底摆脱了 NVIDIA CUDA 生态的限制！只要显卡支持 Vulkan，无论是 NVIDIA、AMD，还是 Intel 显卡，都可以尝试运行。甚至不需要安装 CUDA、Python、PyTorch 和 FFmpeg，下载解压就能直接使用。除了文生音视频，它还支持首尾帧控制、图片与视频参考、LoRA，以及多种加速方案。那么，这个让普通电脑也能运行满血 AI 视频模型的开源项目，实际生成效果和运行速度究竟如何？接下来我们就来部署并进行实测！

![image](./assets/h3-ncnn/003.jpg)

# 本地部署

接下来，我们将分别介绍两种部署方案：一种是通过免费开源的本地模型部署工具 LocModel，一键完成安装和配置；另一种则是纯手动部署，适合希望深入了解运行环境、进行自定义配置的进阶用户。无论你是新手还是有经验的技术玩家，都能找到适合自己的部署方式。

## 1、一键部署

LocModel 是一款主打本地运行大模型、AI 绘图、视频生成与本地 Agent 的客户端工具。非常适合新手小白，因为不需要任何的复杂配置，下载后点点鼠标就能轻松搞定！

![image](./assets/h3-ncnn/004.jpg)

目前最新的v3.7.1 版本已经内置了 h3-ncnn-vulkan 视频推理引擎，安装即可使用。如果你之前已经安装过旧的版本，务必将其升级最新版才可以。

**LocModel 官网下载：https://locmodel.com**

下载安装后，进入到左侧的视频选项，打开后在里面旧可以看到有声视频，第一次启动需要下载安装模型，点击后会自动下载，过程需要点时间，总共有100多G，需要保证你的电脑有足够的硬盘空间，如果你不在海外的话，需要自己解决 “魔法上网”，否则是无法在下载的。

![image](./assets/h3-ncnn/005.jpg)

## 2、手动安装

（1）下载 MiniMax-H3 ncnn Vulkan 开源项目：【**点击前往**】 或 【**网盘下载**】

（2）一键启动脚本：【**点击前往**】，下载后将其解压并放入到在第一步解压的 h3-ncnn-vulkan 文件夹根目录下

（3）下载模型，模型总共3个不同的方案，大家可以根据自己的需要进行选择下，进入到解压后的 h3-ncnn-vulkan 文件夹根目录下，然后执 行下方的 CMD命令来进行下载模型。

**方案 A：仅下载文生视频+音频（T2VA，约 128 GB，）**

```
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/LICENSE" --include "h3/NOTICE" --include "h3/processor/*" --include "h3/text_encoder/*" --include "h3/vae/decoder.ncnn.*" --include "h3/audio_vae/decoder.ncnn.*" --include "h3/transformer/fl2va/transformer-core.ncnn.*" --include "h3/transformer/fl2va/fixed-build/modulations.ncnn.*" --include "h3/transformer/fl2va/fixed-modulations-bf16-steps50-none.bin"
```

**方案 B：在方案 A 基础上，追加首尾帧生视频模型（FL2VA，额外约 2.9 GB）**

```
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/vision/*" --include "h3/vae/encoder_spatial.ncnn.*" --include "h3/transformer/fl2va/fixed-modulations-bf16-steps50-video.bin"
```

**方案 C：一键下载全部模型（含文生、首尾帧、多模态参考，约 206 GB）**

```
pip install -U huggingface_hub
hf download nihui-szyl/h3-ncnn --local-dir models --include "h3/*"
```

执行上方的任意命令后，模型会自动下载，这个过程比较长，因为下载的是全精度的BF16模型权重，将近200G，当模型全部下载完成后，再执行一键启动命令，启动以后可以愉快的使用了！

![image](./assets/h3-ncnn/006.jpg)

![image](./assets/h3-ncnn/007.jpg)

**提示词:**

文生视频

```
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

![image](./assets/h3-ncnn/008.jpg)

首尾帧生成视频

![image](./assets/h3-ncnn/009.jpg)

```
电影级真实摄影风格，保持首尾帧人物的面容、发型、服装及环境高度一致。

镜头开始时，女子背对镜头，站在白雪覆盖的木屋前。微风轻轻吹动她的黑色长发和黑色皮草。随后，女子缓缓转动肩膀与上半身，自然地回眸，逐渐转过身体面向镜头。长发随着转身轻柔摆动，黑色皮草自然滑动，展现优雅的动态质感。

转身过程中，女子微微侧头，目光自然地看向镜头，露出精致漂亮的面容，神情从容、优雅，带有一丝迷人的微笑。最终自然停留在参考尾帧的姿态。

摄影机保持稳定，配合轻微的电影感推进，人物动作连贯流畅，头发、衣物和身体运动符合真实物理规律。背景木屋、积雪、树林及光影保持稳定。自然冷色调，电影级光影，浅景深，真实皮肤质感，高清细节。
```

![image](./assets/h3-ncnn/010.jpg)

![image](./assets/h3-ncnn/011.jpg)

```
*镜头1(Shot1)：俯拍舞剑，大透视(TheAction)***镜头2(Shot2)：眼神特写，升格(TheGaze)**
**画面描述：**切，特写升格镜头（慢动作），他猛地转头，眼晴瞬间静开/眼神锐利锁定**镜头3(Shot3)：发丝飘动，升格(TheHair)**
**画面描述：*切，特写升格镜头（慢动作），发丝随着他刚劲的动作在空中狂野飘扬。**镜头4(Shot4)：银饰晃动，升格(TheSilverOrnaments)**
**画面描述：*切，特写升格镜头（慢动作），耳畔的银饰剧烈冕动，折射光芒。*镜头5(Shot5)：剑新花瓣，升格(TheBlade)*
**画面描述：**切，特写升格镜头（慢动作），冰冷的剑刃精准切开半空中飘落的一片粉色桃花瓣。
镜头6（Shot 6）：收剑入鞘，气定神闲（The Final Sheath）
```

---

> **原文**：零度博客《太疯狂了！3GB 显存就能本地运行满血 MiniMax H3！不量化、不蒸馏，AMD、Intel 核显通通能跑，还能生成带立体声音频的 AI 视频！》，[原文链接](https://www.freedidi.com/26223.html)。本文文字与图片均转载自原文，未作改动，版权归原作者所有。
