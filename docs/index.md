---
title: Home
hide:
  - toc
---

<div class="logo-row">
  <img src="/assets/logos/gplum_gpu_logo.png" alt="GPLUM-GPU logo">
</div>

# Welcome to [GPLUM-GPU](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU)

GPLUM-GPU is a GPU-accelerated, massively parallel *N*-body simulation code for planet formation.
{ .lead }

It follows the growth of planets from a disk of planetesimals by integrating the
gravitational interactions, close encounters and collisions of every particle.
GPLUM-GPU extends [GPLUM](https://github.com/YotaIshigaki/GPLUM)
(Ishigaki et al. 2021), a parallel code written for CPU-based supercomputers, to
machines equipped with NVIDIA GPUs.

!!! note "If you use GPLUM, please move to GPLUM-GPU"
    The original GPLUM is no longer maintained. Development continues in
    GPLUM-GPU: support for new versions of FDPS, new physics and numerical
    schemes, and bug fixes are added only here.

    GPLUM-GPU can also be built as a CPU-only code. The GPU is switched on or
    off by an option at compile time (`use_gpu_cuda`). With it off, GPLUM-GPU
    performs the same calculations as GPLUM on CPUs only, as a serial, OpenMP,
    or OpenMP + MPI program, and needs neither a GPU nor CUDA. It is built on
    FDPS 8.0a. Please use GPLUM-GPU for CPU-only calculations as well; the
    [Quick-start guide](quickstart.md) explains how to build and run the
    CPU-only versions.

- **P<sup>3</sup>T scheme.** Distant forces are computed with a tree and a
  leapfrog integrator; close encounters are integrated with a fourth-order
  Hermite scheme with individual time steps. The cut-off radius is set for each
  particle from its mass and distance from the star.
- **GPU-accelerated gravity.** The tree-force calculation, which dominates the
  cost, is offloaded to GPUs through the multiwalk interface of
  [FDPS](https://github.com/FDPS/FDPS).
- **From a laptop to a supercomputer.** The same source builds as a serial,
  OpenMP, MPI + OpenMP, or MPI + OpenMP + GPU program. With MPI, OpenMP and the
  NVIDIA Multi-Process Service it runs on multi-GPU, multi-node systems; runs
  with up to 10<sup>10</sup> planetesimals have been carried out on 1,024 nodes
  of Miyabi-G (73,728 CPU cores and 1,024 NVIDIA H100 GPUs). Built without
  GPUs, it also runs on 361 nodes of Fugaku (17,328 CPU cores).
- **Physics for planet formation.** Collisions (perfect accretion and
  fragmentation models), aerodynamic gas drag and Type-I migration can be
  switched on when the code is built.
- **Long-lived binaries.** Close binaries can be integrated with the
  Kustaanheimo–Stiefel (KS) regularization scheme instead of the Hermite
  scheme, which is useful when long-lived binaries form in a simulation.

<div class="animations__grid animations__grid--single">
  <figure class="animation">
    <button type="button" class="animation__thumb" data-video="/assets/videos/3d_animation_web.mp4" aria-label="Play animation">
      <img src="/assets/posters/3d_animation_web.jpg" alt="" loading="lazy">
      <span class="animation__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
    </button>
    <figcaption>
      <p class="animation__title">Planet formation from a planetesimal disk, computed with GPLUM-GPU [Jinno et al., under review]</p>
      <p class="animation__credit">More animations are in the <a href="gallery/">Animation gallery</a>.</p>
    </figcaption>
  </figure>
</div>

## Get the code

```bash
git clone https://github.com/GPLUM-GPUAdmin/GPLUM-GPU.git
```

- Source code: [github.com/GPLUM-GPUAdmin/GPLUM-GPU](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU) (current version: 1.0)
- First steps: [Quick-start guide](quickstart.md)
- Full reference: [User's Guide (PDF)](assets/UsersGuide_GPLUM-GPU_english.pdf)

## How to cite

When you publish results obtained with GPLUM-GPU, please cite the following papers.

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

- Yota Ishigaki: design and implementation of GPLUM
- [Tenri Jinno](https://tenri-jinno.github.io/): design, implementation and maintenance of GPLUM-GPU
- [Ryutaro Iwakura](https://jmlab.jp/~iwakura/): design and implementation of the KS implementation; maintenance of GPLUM-GPU

People who contribute to GPLUM-GPU in the future will be added to this list.

## License

GPLUM-GPU is distributed under the MIT License.

> Copyright 2020 Yota Ishigaki, Junko Kominami, Junichiro Makino, Masaki Fujimoto, Masaki Iwasawa
>
> Modified by Tenri Jinno, Ryutaro Iwakura, Yota Ishigaki, Takayuki R. Saitoh, Yoko Funato and Junichiro Makino (c) 2026 Released under the MIT License.

The full text is in the
[LICENSE](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU/blob/main/LICENSE) file of the repository.
