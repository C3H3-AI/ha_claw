"""工具注册表一致性检查。

背景：`TOOL_REGISTRY`（工具描述表）和 `build_tool_map()`（实际注册表）是两份
独立维护的数据。它们一旦不同步，就会出现：

  - 有注册无描述 → 模型能看到工具，却不知道它是干什么的
  - 有描述无注册 → 描述表里挂着一个不存在的工具，误导后续维护者

安全修复过程中（把 ApplyProposal 从模型工具表里摘掉）就踩到过这个坑，所以
把它固化成可反复运行的检查。

用法（在 HA 容器内）：
    python3 /config/tool_audit.py          # 只报告
    python3 /config/tool_audit.py --strict # 有差异时退出码 1

在 HA 容器里运行是因为要 import homeassistant。
"""

import sys

sys.path.insert(0, "/usr/src/homeassistant")

from custom_components.claw_assistant.tools.registry import (  # noqa: E402
    TOOL_REGISTRY,
    build_tool_map,
)


def main() -> int:
    strict = "--strict" in sys.argv
    tool_map = build_tool_map()
    registered = set(tool_map)
    described = set(TOOL_REGISTRY)

    print("=" * 70)
    print(f"build_tool_map 注册: {len(registered)}  TOOL_REGISTRY 描述: {len(described)}")
    print("=" * 70)

    only_registered = sorted(registered - described)
    only_described = sorted(described - registered)

    print(f"\n【有注册但无描述】{len(only_registered)} 个")
    for t in only_registered:
        print(f"  - {t}  (class={tool_map[t].__name__})")
    if not only_registered:
        print("  （无）")

    print(f"\n【有描述但未注册】{len(only_described)} 个")
    for t in only_described:
        print(f"  - {t}")
    if not only_described:
        print("  （无）")

    # 额外检查：描述里的 desc 不能为空
    empty_desc = [k for k, v in TOOL_REGISTRY.items() if not (v.get("desc") or "").strip()]
    print(f"\n【描述为空】{len(empty_desc)} 个")
    for t in sorted(empty_desc):
        print(f"  - {t}")

    total = len(only_registered) + len(only_described) + len(empty_desc)
    print("\n" + "=" * 70)
    if total == 0:
        print("✅ 两份数据完全一致")
        return 0
    print(f"⚠️  共 {total} 处不一致")
    return 1 if strict else 0


if __name__ == "__main__":
    sys.exit(main())