"""小さな門（1 場面 3 試行ほど）で言えることの計算。標準ライブラリだけを使う。

使い方: python tools/small_sample_calc.py
research/notes/06_small-samples-and-post-hoc-changes.md の表を、Markdown で全部出す。
途中の assert は検算（既知の値、恒等式、固定した種の模擬実験）。外れたら止まる。

共通の仮定: 各試行は独立で、同じ場面・同じ条件なら成功率 p は一定。
"""
import random
import sys
from functools import cache
from math import ceil, comb, sqrt
from statistics import NormalDist

sys.stdout.reconfigure(encoding="utf-8")
Z95 = NormalDist().inv_cdf(0.975)


@cache
def row(n):
    """n 個から選ぶ組み合わせの数を、0〜n 個ぶん並べたもの。"""
    return [comb(n, k) for k in range(n + 1)]


def pmf(k, n, p):
    return row(n)[k] * p**k * (1 - p) ** (n - k)


def at_least(k, n, p):
    """n 回のうち k 回以上成功する確率。"""
    return sum(pmf(i, n, p) for i in range(k, n + 1))


def wilson(x, n, z=Z95):
    ph = x / n
    d = 1 + z * z / n
    c = (ph + z * z / (2 * n)) / d
    h = z * sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)) / d
    return max(0.0, c - h), min(1.0, c + h)


def bisect(f, lo=0.0, hi=1.0):
    """f(lo) と f(hi) の符号が違うとき、f = 0 の点。"""
    neg = f(lo) < 0
    for _ in range(100):
        mid = (lo + hi) / 2
        if (f(mid) < 0) == neg:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def clopper_pearson(x, n, alpha=0.05):
    lo = 0.0 if x == 0 else bisect(lambda p: at_least(x, n, p) - alpha / 2)
    hi = 1.0 if x == n else bisect(lambda p: (1 - at_least(x + 1, n, p)) - alpha / 2)
    return lo, hi


def fisher(a, n1, b, n2):
    """a/n1（あり）対 b/n2（なし）。(片側: ありが多い, 両側: 確率が観測以下の表の和)"""
    m, tot, r1, r2 = a + b, row(n1 + n2)[a + b], row(n1), row(n2)
    w = {i: r1[i] * r2[m - i] for i in range(max(0, m - n2), min(n1, m) + 1)}
    one = sum(v for i, v in w.items() if i >= a) / tot
    two = sum(v for v in w.values() if v <= w[a]) / tot
    return one, two


@cache
def cutoffs(n, side, alpha=0.05):
    """なしの成功が b 回のとき、p <= alpha になる「ありの成功」の最小値（無ければ n + 1）。"""
    cuts, a = [], 0
    for b in range(n + 1):
        a = max(a, b + 1)  # 境目は b とともに下がらないので、前の境目から探せる
        while a <= n and fisher(a, n, b, n)[side] > alpha + 1e-12:
            a += 1
        cuts.append(a)
    return cuts


def power(n, p1, p2, side):
    """各群 n 試行。Fisher の検定で p <= 0.05、かつ、ありのほうが多い確率。"""
    tail = [0.0] * (n + 2)  # tail[a] = ありの成功が a 回以上の確率
    for i in range(n, -1, -1):
        tail[i] = tail[i + 1] + pmf(i, n, p1)
    return sum(pmf(b, n, p2) * tail[a] for b, a in enumerate(cutoffs(n, side)))


def sample_size(p1, p2, side, target=0.8):
    """検出力が target に届き、その先 10 試行ぶんも下回らない最小の n。

    離散なので検出力は n とともに上下する。最初に届いた n だけでは甘い。
    探し始めは、連続補正なしの正規近似の 0.7 倍（正確検定の必要数はこれより多い）。
    """
    z = NormalDist().inv_cdf(target) + NormalDist().inv_cdf(0.95 if side == 0 else 0.975)
    start = max(2, int(0.7 * z * z * (p1 * (1 - p1) + p2 * (1 - p2)) / (p1 - p2) ** 2))
    vals = []
    for n in range(start, 1000):
        vals.append(power(n, p1, p2, side))
        if len(vals) >= 11 and min(vals[-11:]) >= target:
            assert start == 2 or vals[0] < target
            return n - 10
    raise ValueError("1000 試行では届かない")


def pct(x, d=1):
    """丸めて 0% や 100% に見える値は、ちょうどではないと分かるように書く。"""
    unit = 10.0**-d
    if 0 < 100 * x < unit / 2:
        return f"{unit:.{d}f}% 未満"
    if 100 - unit / 2 <= 100 * x < 100 - 1e-9:
        return f"{100 - unit:.{d}f}% 超"
    return f"{100 * x:.{d}f}%"


def table(title, head, rows):
    print(f"\n### {title}\n")
    print("| " + " | ".join(head) + " |")
    print("|" + " --- |" * len(head))
    for r in rows:
        print("| " + " | ".join(str(c) for c in r) + " |")


def checks():
    assert abs(Z95 - 1.959964) < 1e-5
    assert abs(at_least(2, 3, 0.8) - 0.896) < 1e-12
    # 全部成功・全部失敗のときの Clopper-Pearson には閉じた式がある
    for n in (3, 10):
        assert abs(clopper_pearson(n, n)[0] - 0.025 ** (1 / n)) < 1e-9
        assert abs(clopper_pearson(0, n)[1] - (1 - 0.025 ** (1 / n))) < 1e-9
        assert abs(wilson(n, n)[0] - n / (n + Z95**2)) < 1e-9
    # 紅茶の実験: 8 杯、4/4 対 0/4 の片側は 1/70
    assert abs(fisher(4, 4, 0, 4)[0] - 1 / 70) < 1e-12
    assert abs(fisher(3, 3, 0, 3)[0] - 1 / 20) < 1e-12
    assert abs(fisher(10, 10, 5, 10)[0] - comb(10, 5) / comb(20, 5)) < 1e-12
    # 検出力を、近道なしの総当たりと比べる
    for n, p1, p2, s in ((10, 1.0, 0.5, 0), (12, 0.9, 0.5, 1)):
        full = sum(pmf(a, n, p1) * pmf(b, n, p2) for a in range(n + 1) for b in range(n + 1)
                   if a > b and fisher(a, n, b, n)[s] <= 0.05 + 1e-12)
        assert abs(full - power(n, p1, p2, s)) < 1e-9
    # 回し直しの式を、模擬実験と比べる
    rng = random.Random(20261226)
    t = 100_000
    hit = sum(any(sum(rng.random() < 0.5 for _ in range(3)) >= 2 for _ in range(3)) for _ in range(t))
    assert abs(hit / t - (1 - 0.5**3)) < 0.006


def main():
    checks()
    ps = (0.3, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99)

    table("表 1 1 回の成功率と、門を通る確率", ["1 回の成功率 p", "3/3 で通る", "2/3 以上で通る", "10/10"],
          [[pct(p, 0), pct(p**3), pct(at_least(2, 3, p)), pct(p**10)] for p in ps])

    table("表 1b 「準拠が 2/3 以上」かつ「害が 3 試行とも 0 回」で通る確率（準拠と害は独立と仮定）",
          ["1 回の準拠の確率", "害 0%", "害 5%", "害 10%", "害 20%"],
          [[pct(p, 0)] + [pct(at_least(2, 3, p) * (1 - h) ** 3) for h in (0, 0.05, 0.1, 0.2)]
           for p in (0.7, 0.8, 0.9, 0.95)])

    table("表 2 行が複数あるとき、全部の行が通る確率（行どうしも独立）",
          ["1 回の成功率 p", "線", "1 行", "3 行", "5 行", "10 行", "20 行"],
          [[pct(p, 0), name] + [pct(f(p) ** m) for m in (1, 3, 5, 10, 20)]
           for p in (0.8, 0.9, 0.95, 0.99)
           for name, f in (("3/3", lambda q: q**3), ("2/3 以上", lambda q: at_least(2, 3, q)))])

    rows = []
    for p in (0.8, 0.9, 0.95):
        one = p**3
        rows.append([pct(p, 0), pct(one**5), pct(one)])
    table("表 2b 5 行とも 3/3 の確率: 行どうしの関係の両端", ["1 回の成功率 p", "行が独立", "行が完全に連動"], rows)

    # 場面の難しさがばらつく例: 平均は同じ 80%
    mix = 0.5 * 1.0**3 + 0.5 * 0.6**3
    table("表 2c 平均の成功率が同じ 80% でも、3/3 の確率は変わる", ["中身", "3/3 の確率"],
          [["どの場面も 80%", pct(0.8**3)], ["半分の場面が 100%、半分が 60%", pct(mix)]])

    table("表 3 見えた結果と、成功率の 95% 区間（両側）", ["見えた結果", "Wilson", "Clopper-Pearson"],
          [[f"{x}/{n}"] + [" 〜 ".join(pct(v) for v in f(x, n)) for f in (wilson, clopper_pearson)]
           for x, n in ((3, 3), (2, 3), (0, 3), (10, 10), (9, 10), (5, 10), (0, 10))])

    table("表 4 害が 0 回だったときの、害の確率の上限",
          ["見えた結果", "Wilson 95%（両側の上端）", "Clopper-Pearson 95%（両側の上端）", "正確法の片側 95% 上限", "目安 3/n"],
          [[f"0/{n}", pct(wilson(0, n)[1]), pct(clopper_pearson(0, n)[1]), pct(1 - 0.05 ** (1 / n)),
            pct(3 / n) if n >= 30 else "使わない（n が小さい）"] for n in (3, 10, 18, 30, 59, 100, 299)])

    table("表 4b 害が 1 回あたり h で起きるとき、1 度も見えない確率", ["害の確率 h", "3 試行", "10 試行", "30 試行"],
          [[pct(h, 0)] + [pct((1 - h) ** n) for n in (3, 10, 30)] for h in (0.01, 0.05, 0.1, 0.2, 0.3, 0.5)])

    table("表 5 あり・なしの比較（Fisher の正確検定）",
          ["ありの成功", "なしの成功", "なしの失敗 対 ありの失敗", "片側 p", "両側 p"],
          [[f"{a}/{n}", f"{b}/{n}", f"{n - b}/{n} 対 {n - a}/{n}"] + [f"{v:.4f}" for v in fisher(a, n, b, n)]
           for a, b, n in ((3, 0, 3), (3, 1, 3), (3, 2, 3), (3, 3, 3), (10, 7, 10), (10, 6, 10), (10, 5, 10),
                           (10, 4, 10), (9, 4, 10), (9, 3, 10))])

    pairs = ((1.0, 0.5), (0.95, 0.5), (0.9, 0.5), (0.9, 0.7), (0.8, 0.5), (0.8, 0.7), (0.95, 0.9))
    rows = []
    for p1, p2 in pairs:
        ns = [sample_size(p1, p2, s) for s in (0, 1)]
        rows.append([f"{pct(p1, 0)} 対 {pct(p2, 0)}"] + ns
                    + [pct(power(n, p1, p2, 0)) for n in (3, 10)])
    table("表 6 差を見つけるのに要る試行数（各群。検出力 80%、有意水準 5%）",
          ["本当の成功率（あり 対 なし）", "片側での各群の試行数", "両側での各群の試行数",
           "3 試行ずつの検出力（片側）", "10 試行ずつの検出力（片側）"], rows)

    def improved(pw, pn):
        """pit-crew §3 の「改善した」: なしの失敗 - ありの失敗 >= 5、ありの失敗 <= 1（各 10 試行）"""
        return sum(pmf(x, 10, 1 - pw) * pmf(y, 10, 1 - pn) for x in (0, 1) for y in range(x + 5, 11))

    table("表 7 pit-crew §3 の「改善した」（各 10 試行）が付く確率",
          ["本当の成功率（あり 対 なし）", "「改善した」が付く確率"],
          [[f"{pct(a, 0)} 対 {pct(b, 0)}", pct(improved(a, b), 2)] for a, b in
           ((0.9, 0.9), (0.8, 0.8), (0.7, 0.7), (0.5, 0.5), (0.9, 0.7), (0.9, 0.5), (1.0, 0.5), (0.95, 0.3))])
    worst = max((improved(q / 1000, q / 1000), q / 1000) for q in range(1001))
    print(f"\n差が無いときに「改善した」が付く確率の最大: {pct(worst[0], 2)}（両方の成功率が {pct(worst[1])} のとき）")
    print(f"看板が 5 件（独立）なら、1 件以上に誤って付く確率の最大: {pct(1 - (1 - worst[0]) ** 5)}")
    border = max(fisher(10 - x, 10, 10 - y, 10)[0] for x in (0, 1) for y in range(x + 5, 11))
    print(f"「改善した」の線に入る結果のうち、片側 p が最大のもの: {border:.4f}（1/10 対 6/10 の失敗）")

    table("表 7b あり・なしの本当の成功率が同じとき、3 試行ずつで付く状態の語（pit-crew §3）",
          ["両方の成功率", "もともと満点", "悪化した", "差あり・未確定"],
          [[pct(p, 0), pct(p**6), pct(p**3 * (1 - p**3)), pct(1 - p**3)] for p in (0.5, 0.7, 0.8, 0.9, 0.95)])

    # ふるいを通った回だけの平均 = (p - 3/3 の回の寄与) / 通る確率
    table("表 8 ふるい（なしで 3 試行、1 回でも失敗したら看板へ）",
          ["なしの本当の成功率", "看板に進む確率", "進んだ回の、ふるいでの成功率の平均"],
          [[pct(p, 0), pct(1 - p**3), pct((p - p**3) / (1 - p**3))] for p in (0.5, 0.7, 0.8, 0.9, 0.95)])

    cases = [("1 行、2/3 以上、p=50%", at_least(2, 3, 0.5)), ("1 行、3/3、p=50%", 0.5**3),
             ("1 行、3/3、p=70%", 0.7**3), ("1 行、3/3、p=80%", 0.8**3),
             ("5 行とも 3/3、p=80%", 0.8**15), ("5 行とも 3/3、p=90%", 0.9**15)]
    table("表 9 直しに効果が無いのに、回し直すうちに 1 度は合格する確率",
          ["門と本当の成功率", "1 回だけ", "2 回まで", "3 回まで", "5 回まで", "10 回まで"],
          [[name] + [pct(1 - (1 - g) ** k) for k in (1, 2, 3, 5, 10)] for name, g in cases])

    rows = []
    for p in (0.7, 0.8, 0.9):
        g = p**3
        full = 1 - (1 - g**5) ** 3
        partial = (1 - (1 - g) ** 3) ** 5
        rows.append([pct(p, 0), pct(g**5), pct(full), pct(partial)])
    table("表 10 5 行の門（各 3/3）を 3 回まで: 全数の回し直しと、落ちた行だけの回し直し",
          ["1 回の成功率 p", "1 回だけ", "毎回、全数を回し直す", "落ちた行だけ回し直す"], rows)

    table("表 11 差が無い比較を何通りも試し、1 つでも p<=0.05 になる確率の上限の目安（独立、各 5%）",
          ["試した数", "1 つ以上が当たる"], [[k, pct(1 - 0.95**k)] for k in (1, 2, 3, 5, 10, 20)])

    table("表 12 pass@k と pass^k（成功率 p が一定で独立のとき）",
          ["1 回の成功率 p", "pass@3", "pass^3", "pass@10", "pass^10"],
          [[pct(p, 0)] + [pct(v) for k in (3, 10) for v in (1 - (1 - p) ** k, p**k)] for p in (0.5, 0.75, 0.8, 0.9, 0.95)])

    zz = Z95 + NormalDist().inv_cdf(0.8)
    table("表 13 arXiv 2602.07150 の必要な実行回数の検算（両側 5%、検出力 80%、500 課題を 1 回と数える）",
          ["見つけたい差", "実行ごとの標準偏差", "各エージェントの実行回数"],
          [[f"{d} ポイント", f"{sd} ポイント", ceil(2 * (zz * sd / d) ** 2)] for d in (1, 2) for sd in (0.7, 1.5, 1.8)])
    print("\n検算: すべて通過")


if __name__ == "__main__":
    main()
