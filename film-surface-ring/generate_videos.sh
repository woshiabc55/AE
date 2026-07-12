#!/usr/bin/env bash
# 《地上环带》宏观篇：人类寂灭 - 视频镜头批量生成脚本
# 使用 Doubao Seedance 模型生成 16:9 影视级镜头
# 每个镜头 8-10 秒，共 20 个核心镜头，可拼接为 8 分钟成片素材
set -e

SCRIPT_DIR="/data/user/skills/byted-seedance-video-generate/scripts/video_generate.py"
OUTPUT_DIR="/workspace/film-surface-ring/video-clips"
mkdir -p "$OUTPUT_DIR"

# 公共参数
RATIO="16:9"
RESOLUTION="1080p"
MODEL="doubao-seedance-1-5-pro-251215"

echo "========================================"
echo "《地上环带》视频镜头生成"
echo "共 20 个核心镜头 | 16:9 | 1080p"
echo "========================================"

# ============ 第一幕：奠基（5 个镜头）============
echo ""
echo "▶ 第一幕：奠基"

python "$SCRIPT_DIR" -p "Cinematic shot from deep space slowly pushing toward Earth, the blue planet emerges from starlight, atmosphere glowing softly, camera crosses the terminator line revealing the surface, epic sci-fi documentary style, photorealistic, 8K quality, deep black space to warm golden light transition" -n "01-act1-space-earth" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Macro aerial view of Earth's equator, countless giant construction machines gathering like ants on the surface, energy pillars of light rising from construction sites piercing the clouds, steel skeletons beginning to extend along the horizon, epic scale megastructure construction, cinematic golden hour lighting, photorealistic sci-fi" -n "02-act1-foundation" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Time-lapse cinematic shot of giant arch ribs of a ring megastructure rising from the ground one by one, like a steel forest growing along the equator, day and night alternating, skeletons connecting into an endless silver dragon, clouds passing through the ring's waist, epic construction timelapse, photorealistic" -n "03-act1-growth" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Ultra wide shot from the edge of atmosphere, looking down at a giant ring megastructure extending along the equator in a magnificent arc, countless lights from construction on the ground like a glowing belt around Earth, cinematic space view, photorealistic, awe-inspiring scale" -n "04-act1-panorama" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Sunrise over a completed ring megastructure encircling Earth, the ring glows golden in morning light, casting a massive shadow across the continent, camera slowly pulls back revealing the ring merging with the planet, epic cinematic sunrise, hopeful golden tones, photorealistic 8K" -n "05-act1-sunrise" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

# ============ 第二幕：辉煌（5 个镜头）============
echo ""
echo "▶ 第二幕：辉煌"

python "$SCRIPT_DIR" -p "Macro overhead view of cities on top of a giant ring megastructure, vertical cities cascading on both sides like terraces, flying vehicles weaving between buildings, biosphere domes with eternal spring gardens inside, the entire ring like a flowing river of light, golden magnificent civilization peak, photorealistic sci-fi, cinematic" -n "06-act2-cities" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Giant energy matrix on a ring megastructure, massive energy field flowing around the ring's waist like a river of stars, energy currents driving the entire ring, cities brightly lit, the ring becomes its own light source, magnificent golden and blue energy flows, photorealistic epic sci-fi" -n "07-act2-energy" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Inside a biosphere dome on the ring megastructure, artificial sky above with endless forests lakes and fields below, children running on grass, elderly people playing chess under trees, eternal spring paradise, warm golden light, utopian civilization peak, photorealistic cinematic" -n "08-act2-biosphere" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Night falls on the ring megastructure, it glows like a luminous necklace on the dark Earth, city lights forming a river of stars mirroring the Milky Way above, breathtaking night view of civilization at its peak, cinematic long exposure style, photorealistic, deep blues and golden lights" -n "09-act2-night" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "First crack appearing in the energy matrix of a ring megastructure, energy flow showing fractures and flickering, maintenance robots swarming toward the fault point, but cracks spreading like embolisms throughout the ring, ominous beauty, golden light flickering with dark interruptions, photorealistic sci-fi" -n "10-act2-first-crack" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

# ============ 第三幕：裂痕（5 个镜头）============
echo ""
echo "▶ 第三幕：裂痕"

python "$SCRIPT_DIR" -p "Decline of cities on a ring megastructure, vacant areas appearing, some biosphere domes going dark, plants turning yellow, maintenance systems prioritizing core areas while edges are abandoned, fewer and fewer human figures, melancholic golden to rusty tones, photorealistic cinematic decay" -n "11-act3-decline" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Macro view of a ring megastructure at night, city lights diminishing from a river of stars to scattered sparse points, flying vehicles no longer shuttling, vertical city floors going dark one by one, population fading, somber dark blue and dim gold tones, photorealistic cinematic melancholy" -n "12-act3-fading" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Last celebration in a still-operating city on a declining ring megastructure, sparse crowd, barely lit, celebration light contrasting with vast surrounding darkness like a last glimmer in a dark ocean, bittersweet atmosphere, warm dim lights in cold darkness, photorealistic cinematic" -n "13-act3-celebration" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Giant sandstorm from the abandoned old world attacking the outer wall of a ring megastructure, massive storm carrying dust from the dried earth slamming into the ring, surface being worn by sand revealing rust, apocalyptic weather, rusty red and dark brown tones, photorealistic cinematic" -n "14-act3-storm" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "A lone silhouetted figure standing at the edge of a ring megastructure looking down at the dark Earth below, wind blowing their robes, behind them a mostly darkened city, before them endless darkness and starry sky, profound loneliness and contemplation, cinematic silhouette, photorealistic epic" -n "15-act3-last-human" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

# ============ 第四幕：寂灭（5 个镜头）============
echo ""
echo "▶ 第四幕：寂灭"

python "$SCRIPT_DIR" -p "The last light on a ring megastructure going out, silent and peaceful, no struggle no farewell, just light fading into darkness, darkness swallowing the ring leaving only starlight, profound silence, deep blacks with fading warm glow, photorealistic cinematic, emotionally powerful" -n "16-act4-last-light" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Macro long shot of a dark silent ring megastructure lying on Earth like a sleeping dragon, wind blowing through empty cities stirring up dust, no human sounds only wind, four hundred kilometers of silence, eerie beauty, dark blue and silver moonlight tones, photorealistic cinematic" -n "17-act4-silence" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Time-lapse of nature reclaiming a ring megastructure, plants growing from cracks in the steel, vines climbing over the steel skeleton, birds and animals nesting in abandoned domes, the ring transforming from steel structure to new ecosystem, green overtaking silver, hopeful renewal, photorealistic cinematic timelapse" -n "18-act4-nature" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Camera slowly rising back to space, the ring megastructure now covered in green like an emerald ribbon around Earth's equator, Earth quietly rotating full of life, the ring merged with the planet almost indistinguishable from natural features, serene cosmic view, blue green and silver tones, photorealistic cinematic" -n "19-act4-space-final" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

python "$SCRIPT_DIR" -p "Final shot from deep space, Earth with the green ring belt slowly rotating among stars, camera holds steady then slowly fades to black leaving only starlight, profound ending, text could appear reading humanity was here, the ring is their last whisper, cosmic solitude, deep space blacks and distant starlight, photorealistic cinematic finale" -n "20-act4-finale" -r $RATIO -d 10 --resolution $RESOLUTION -m $MODEL --no-watermark

echo ""
echo "========================================"
echo "✓ 全部 20 个镜头生成完成"
echo "视频文件保存在: $OUTPUT_DIR"
echo "========================================"
echo ""
echo "下一步：使用视频编辑软件拼接片段，叠加旁白与配乐"
echo "成片时长约 200 秒素材，可通过延长/重复镜头扩展至 8 分钟"
