---
title: ホーム
hide:
  - toc
---

<div class="logo-row">
  <img src="/assets/logos/gplum_gpu_logo.png" alt="GPLUM-GPU のロゴ">
</div>

# Welcome to [GPLUM-GPU](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU)

GPLUM-GPU は、P<sup>3</sup>T 法を用いた惑星系形成 *N* 体計算用コード GPLUM の GPU 対応版です。
{ .lead }

[GPLUM](https://github.com/YotaIshigaki/GPLUM)（Ishigaki et al. 2021）は、CPU を搭載したスーパーコンピュータ向けに並列化された惑星系形成 *N* 体計算用コードです。GPLUM-GPU は GPLUM を拡張し、NVIDIA 製 GPU を搭載した計算機で使用できるようにしたものです。微惑星円盤からの惑星形成過程を、個々の微惑星の重力相互作用・衝突まで含めて計算します。

!!! note "GPLUM を使用している方は、GPLUM-GPU に移行してください"
    GPLUM の保守は終了しています。今後は GPLUM-GPU で開発を続けます。新しいバージョンの FDPS への対応、物理過程・数値スキームの追加、バグの修正は、GPLUM-GPU でのみ行います。

    GPLUM-GPU は、CPU のみで計算するコードとしてもコンパイルできます。GPU を使用するかどうかは、コンパイル時のオプション（`use_gpu_cuda`）で選択します。不使用の場合は、GPLUM と同じ計算を CPU のみで行い（serial 版、OpenMP 版、OpenMP + MPI 版）、GPU と CUDA は必要ありません。FDPS は 8.0a を使用しています。CPU のみで計算する場合も、GPLUM-GPU を使用してください。コンパイルと実行の方法は、[クイックスタート](quickstart.md)を参照してください。

- **P<sup>3</sup>T 法：** 遠方の粒子からの重力はツリー法とリープフロッグ法で、近接相互作用は独立タイムステップの 4 次 Hermite 法で積分します。カットオフ半径は、粒子の質量と中心星からの距離に応じて粒子ごとに決まります。
- **GPU による重力計算：** 計算時間の大部分を占めるツリー法の重力計算を、[FDPS](https://github.com/FDPS/FDPS) のマルチウォーク機能を用いて GPU で行います。
- **並列化：** 同一のソースコードから、serial 版、OpenMP 版、OpenMP + MPI 版、OpenMP + MPI + GPU 版をコンパイルできます。MPI、OpenMP、NVIDIA Multi-Process Service により複数 GPU・複数ノードの計算機で動作し、Miyabi-G の 1,024 ノード（CPU 73,728 コア、NVIDIA H100 GPU 1,024 基）で最大 10<sup>10</sup> 体の微惑星の計算を行っています。GPU を使用しない CPU 版は、富岳の 361 ノード（CPU 17,328 コア）でも動作しています。
- **扱える物理過程：** 衝突合体・破壊、ガス抵抗、Type-I 惑星移動を、コンパイル時のオプションで使用できます。
- **連星の積分：** 近接した連星を、Hermite 法の代わりに Kustaanheimo–Stiefel (KS) 正則化で積分できます。長時間存続する連星が形成される計算で使用します。

<div class="animations__grid animations__grid--single">
  <figure class="animation">
    <button type="button" class="animation__thumb" data-video="/assets/videos/3d_animation_web.mp4" aria-label="アニメーションを再生">
      <img src="/assets/posters/3d_animation_web.jpg" alt="" loading="lazy">
      <span class="animation__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
    </button>
    <figcaption>
      <p class="animation__title">GPLUM-GPU による微惑星円盤からの惑星形成過程の計算 [Jinno et al., under review]</p>
      <p class="animation__credit">その他のアニメーションは<a href="gallery/">アニメーション</a>のページを参照してください。</p>
    </figcaption>
  </figure>
</div>

## ダウンロード

GPLUM-GPU のソースコードは [github.com/GPLUM-GPUAdmin/GPLUM-GPU](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU) からダウンロードできます。現在の最新バージョンは GPLUM-GPU 1.0 です。

```bash
git clone https://github.com/GPLUM-GPUAdmin/GPLUM-GPU.git
```

- コンパイルからサンプルの実行までは、[クイックスタート](quickstart.md)を参照してください。
- Makefile のオプションやパラメータの詳細は、[GPLUM-GPU ユーザーズガイド（英語）](assets/UsersGuide_GPLUM-GPU_english.pdf)を参照してください。GPLUM の[日本語のユーザーズガイド](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU/blob/main/doc/UsersGuide_GPLUM_japanese.pdf)もあります。

## 引用

GPLUM-GPU を使用して得られた成果を発表する際は、以下の論文を引用してください。

1. Jinno, T., Ishigaki, Y., Iwakura, R., Saitoh, T. R., Funato, Y., & Makino, J.,
   "GPLUM-GPU: A high-performance GPU-accelerated *N*-body simulation code for
   planet formation with a particle–particle particle–tree scheme",
   submitted to Publications of the Astronomical Society of Japan.
2. Ishigaki, Y., Kominami, J., Makino, J., Fujimoto, M., & Iwasawa, M. 2021,
   "Particle–particle particle–tree code for planetary system formation with
   individual cut-off method: GPLUM",
   Publications of the Astronomical Society of Japan, 73, 660.
   [doi:10.1093/pasj/psab028](https://doi.org/10.1093/pasj/psab028)
3. Iwasawa, M., Tanikawa, A., Hosono, N., Nitadori, K., Muranushi, T., & Makino, J. 2016,
   "Implementation and performance of FDPS: A framework for developing parallel
   particle simulation codes",
   Publications of the Astronomical Society of Japan, 68, 54.
   [doi:10.1093/pasj/psw053](https://doi.org/10.1093/pasj/psw053)

## Contributors

- 石城 陽太：GPLUM の設計・実装
- [神野 天里](https://tenri-jinno.github.io/)：GPLUM-GPU の設計・実装・保守
- [岩倉 龍太郎](https://jmlab.jp/~iwakura/)：KS-implementation の設計・実装、GPLUM-GPU の保守

今後、GPLUM-GPU の開発に貢献された方を随時追加していきます。

## ライセンス

GPLUM-GPU は MIT ライセンスに準拠します。

> Copyright 2020 Yota Ishigaki, Junko Kominami, Junichiro Makino, Masaki Fujimoto, Masaki Iwasawa
>
> Modified by Tenri Jinno, Ryutaro Iwakura, Yota Ishigaki, Takayuki R. Saitoh, Yoko Funato and Junichiro Makino (c) 2026 Released under the MIT License.

ライセンスの全文は、リポジトリの [LICENSE](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU/blob/main/LICENSE) を参照してください。
