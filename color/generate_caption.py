"""
为每个中国传统色彩生成文雅描述（典籍佐证）
直接调用 Qwen VL API（纯文本模式），写入 colors_caption.json
支持断点续传：中断后可继续，已完成的不会被重复调用
"""

import json
import os
import time
from openai import OpenAI

# ========== 配置 ==========
API_KEY = "sk-218f93e45b7645a1af5ad5e1f307d4f6"
MODEL = "qwen-vl-max"
BASE_URL = "https://dashscope.aliyuncs.com/compatible-mode/v1"

INPUT_FILE = "colors.json"
OUTPUT_FILE = "colors_caption.json"

REQUEST_TIMEOUT = 60

PROMPT_TEMPLATE = (
    "请为这个中国传统色彩「{name}」（HEX: {hex}，RGB: {rgb}）撰写一段文雅优美的描述，"
    "要求：\n"
    "1. 引用1-2句古诗词或典籍原文作为佐证（需注明出处）\n"
    "2. 描述其色泽意象与文化意涵（30-60字）\n"
    "3. 语言典雅蕴藉，如同古人品评色彩\n"
    "格式要求（直接返回 JSON，不要其他文字）：\n"
    '  - "poem": "诗句原文（含出处）"\n'
    '  - "description": "色泽意象与文化意涵描述"\n'
)
# ==========================

_client = None


def get_client():
    global _client
    if _client is None:
        _client = OpenAI(api_key=API_KEY, base_url=BASE_URL, timeout=REQUEST_TIMEOUT)
    return _client


def call_qwen_vl(name: str, hex_val: str, rgb: str) -> dict:
    """调用 Qwen VL API 获取色彩描述"""
    prompt = PROMPT_TEMPLATE.format(name=name, hex=hex_val, rgb=rgb)

    client = get_client()
    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": [{"type": "text", "text": prompt}]}],
        max_tokens=512,
        temperature=0.7,
    )

    content = resp.choices[0].message.content.strip()

    json_str = content
    if "```json" in json_str:
        start = json_str.find("```json") + 7
        end = json_str.rfind("```")
        json_str = json_str[start:end].strip()
    elif "```" in json_str:
        start = json_str.find("```") + 3
        end = json_str.rfind("```")
        json_str = json_str[start:end].strip()

    try:
        parsed = json.loads(json_str)
        return {
            "poem": parsed.get("poem", ""),
            "description": parsed.get("description", ""),
        }
    except json.JSONDecodeError:
        return {"poem": "", "description": content}


def save_results(results: dict, filepath: str):
    """只保存有数据的条目"""
    with open(filepath, "w", encoding="utf-8") as f:
        valid = [
            v for v in sorted(results.values(), key=lambda x: x["_idx"])
            if v is not None
        ]
        # 去掉临时 _idx，不要污染原始 dict
        cleaned = [{k: v for k, v in item.items() if k != "_idx"} for item in valid]
        json.dump(cleaned, f, ensure_ascii=False, indent=2)


def main():
    if not os.path.exists(INPUT_FILE):
        print(f"找不到 {INPUT_FILE}")
        return

    with open(INPUT_FILE, "r", encoding="utf-8") as f:
        colors = json.load(f)

    total_count = len(colors)
    print(f"共 {total_count} 个色彩，开始处理...")

    done_names = set()
    results = {}

    if os.path.exists(OUTPUT_FILE):
        try:
            with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
                existing = json.load(f)
            for item in existing:
                if item and "caption" in item and "name" in item:
                    done_names.add(item["name"])
                    for ci, c in enumerate(colors):
                        if c["name"] == item["name"]:
                            item_copy = {**item, "_idx": ci}
                            results[ci] = item_copy
                            break
            print(f"检测到已有 {len(done_names)} 条记录，从断点继续...")
        except Exception as e:
            print(f"读取已有文件失败: {e}，将覆盖")

    pending = [(color, i) for i, color in enumerate(colors) if color["name"] not in done_names]
    total_pending = len(pending)

    if total_pending == 0:
        print("所有色彩已完成，无需重复调用。")
        return

    print(f"本次需处理 {total_pending} 条（已完成 {len(done_names)} 条）...")

    start = time.time()

    for i, (color, idx) in enumerate(pending):
        name = color["name"]
        hex_val = color["hex"]
        rgb = color["RGB"]

        result = {**color, "_idx": idx}

        try:
            caption = call_qwen_vl(name, hex_val, rgb)
            result["caption"] = caption
        except Exception as e:
            print(f"\n[{idx+1}] {name} 出错: {e}")
            result["caption"] = {"description": "", "poem": ""}

        results[idx] = result
        save_results(results, OUTPUT_FILE)

        if (i + 1) % 10 == 0 or (i + 1) == total_pending:
            pct = (i + 1) / total_pending * 100
            print(f"  进度: {i+1}/{total_pending} ({pct:.1f}%)")

    elapsed = time.time() - start
    print(f"\n完成！共处理 {total_count} 条，耗时 {elapsed:.1f} 秒")
    print(f"结果已保存至 {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
