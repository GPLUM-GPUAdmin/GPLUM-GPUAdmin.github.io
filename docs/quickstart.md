---
title: Quick-start guide
---

# Quick-start guide

This page takes you from downloading the code to finishing a first small
simulation. The same example (3,000 planetesimals around a solar-mass star) is
run in four ways, from the simplest to the full GPU version:

| | Way to run | Parallelisation | You need |
|---|---|---|---|
| 1 | [Serial (GPLUM)](#serial) | none | a C++17 compiler |
| 2 | [OpenMP (GPLUM)](#openmp) | threads on one machine | a C++17 compiler with OpenMP |
| 3 | [OpenMP + MPI (GPLUM)](#mpi) | processes × threads | + MPI |
| 4 | [OpenMP + MPI + GPU (GPLUM-GPU)](#gpu) | processes × threads + GPUs | + NVIDIA GPU and CUDA |

All four are built from the same source. Three switches of `src/Makefile` decide
which one you get: `use_OpenMP`, `use_MPI` and `use_gpu_cuda`. With
`use_gpu_cuda=no` the code runs on CPUs only, as GPLUM does; with
`use_gpu_cuda=yes` the tree-force calculation runs on GPUs, and this is GPLUM-GPU.

If this is your first time, start with way 1 and go down the list. Each step
adds one requirement, so when something fails you know which part to look at.

## Before you start

### Get the code

```bash
git clone https://github.com/GPLUM-GPUAdmin/GPLUM-GPU.git
cd GPLUM-GPU
```

FDPS and PIKG, the libraries GPLUM-GPU depends on, are included in the
repository. Nothing else has to be installed.

### How building works

You build in the directory `src`, and the result is one executable, `gplum.out`.

```bash
cd src
make clean
make <switches>
```

The switches are written as `name=yes` or `name=no` after `make`. A switch given
on the command line overrides the value written in `src/Makefile`, so you do not
have to edit the Makefile.

!!! warning "Always run `make clean` before `make`"
    `make` does not notice that a switch has changed. Without `make clean` you
    may keep running the previous executable.

### The example

The directory `sample` contains a parameter file, `parameter.dat`, and an
initial condition, `INIT3000.dat` (3,000 equal-mass planetesimals between 0.9 and
1.1 au). The parameter file runs this system up to `t_end = 10`. The time unit is
1 yr / 2π, so this is about 1.6 years, and it takes several seconds on a laptop.

For each way of running, make a new directory and copy three files into it:

```bash
mkdir -p ~/gplum_test/serial
cd ~/gplum_test/serial
cp /path/to/GPLUM-GPU/src/gplum.out .
cp /path/to/GPLUM-GPU/sample/parameter.dat /path/to/GPLUM-GPU/sample/INIT3000.dat .
```

!!! note "Why the examples below use `distributed_io=no`"
    By default (`distributed_io=yes`) every MPI process reads and writes its own
    file, which is what large runs need. The initial condition must then be
    split into one file per process beforehand. With `distributed_io=no` the
    program reads the single file `INIT3000.dat` and writes single snapshot
    files, whatever the number of processes, which is simpler for a first test.
    See [Larger runs](#larger) for the default mode.

## 1. Serial (GPLUM) { #serial }

**You need:** a C++17 compiler (for example a recent GCC). Check with `g++ --version`.

**Build:**

```bash
cd /path/to/GPLUM-GPU/src
make clean
make CC="g++ -std=c++17" use_OpenMP=no use_MPI=no use_gpu_cuda=no distributed_io=no
```

**Run** (in the run directory prepared as above):

```bash
./gplum.out -p parameter.dat
```

The program prints the parameters and then two lines per step:

```text
Time: 0.01562500  NumberOfParticle: 3000  NumberOfCol: 0  NumberOfFrag: 0
                  HardEnergyError: 2.191630556347455e-15  EnergyError: 1.996749671958918e-13  MaxEnergyError: 1.996749671958918e-13
```

It ends with a table of timings. See [Check the result](#check).

## 2. OpenMP (GPLUM) { #openmp }

**You need:** the same compiler; GCC supports OpenMP without anything extra.

**Build:** leave `use_OpenMP` at its default (`yes`).

```bash
cd /path/to/GPLUM-GPU/src
make clean
make CC="g++ -std=c++17" use_MPI=no use_gpu_cuda=no distributed_io=no
```

**Run:** set the number of threads with `OMP_NUM_THREADS`.

```bash
export OMP_NUM_THREADS=4
./gplum.out -p parameter.dat
```

Near the top of the output, check that the number of threads is what you asked for:

```text
Number Of Processes:	1
Number Of Threads Per Process:	4
```

## 3. OpenMP + MPI (GPLUM) { #mpi }

**You need:** in addition, an MPI library. The sample scripts are written for
Open MPI. Check with `mpicxx --version` and `mpirun --version`. On a cluster,
MPI usually becomes available with a command such as `module load ompi`; use
`module avail` to see the names on your machine.

**Build:** use the MPI compiler wrapper as `CC`.

```bash
cd /path/to/GPLUM-GPU/src
make clean
make CC="mpicxx -std=c++17" use_gpu_cuda=no distributed_io=no
```

**Run:** choose the number of MPI processes (`-np`) and of threads per process.

```bash
export OMP_NUM_THREADS=2
mpirun -np 2 ./gplum.out -p parameter.dat
```

```text
Number Of Processes:	2
Number Of Threads Per Process:	2
```

Choose the two numbers so that

> (MPI processes) × (OpenMP threads per process) = (CPU cores you use).

For example, on 40 cores you can use 10 processes × 4 threads. The script
`sample/run_cplab12_cpu.sh` does this calculation, binds each process to its own
cores and starts the run:

```bash
cp /path/to/GPLUM-GPU/sample/run_cplab12_cpu.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_cplab12_cpu.sh
```

## 4. OpenMP + MPI + GPU (GPLUM-GPU) { #gpu }

**You need:** in addition, an NVIDIA GPU and the CUDA Toolkit. Check all three
parts before building:

```bash
nvidia-smi          # the GPUs of this machine and their model names
nvcc --version      # the CUDA compiler
mpicxx --version    # the MPI compiler wrapper
```

If `nvcc` is not found, CUDA is either not loaded (try `module load cuda`) or
installed in a place that is not in your `PATH`.

**Build:** `use_gpu_cuda` is `yes` by default. Two values depend on your machine.

| Switch | Meaning | How to find the value |
|---|---|---|
| `gpu_arch` | generation of the GPU | `90` for H100 / GH200, `80` for A100, `70` for V100 (model name from `nvidia-smi`) |
| `CUDA_HOME` | directory where CUDA is installed (default `/usr/local/cuda`) | `which nvcc` prints `<CUDA_HOME>/bin/nvcc` |

For a machine with A100 GPUs:

```bash
cd /path/to/GPLUM-GPU/src
make clean
make CC="mpicxx -std=c++17" gpu_arch=80 CUDA_HOME=/usr/local/cuda distributed_io=no
```

**Run, simplest case: one MPI process per GPU.**

```bash
export OMP_NUM_THREADS=8
mpirun -np 1 ./gplum.out -p parameter.dat
```

Each MPI process uses one GPU: process number *r* uses GPU number
*r* mod (number of visible GPUs). With two GPUs, `mpirun -np 2` therefore uses
both. To restrict the GPUs that are used, set `CUDA_VISIBLE_DEVICES`
(for example `export CUDA_VISIBLE_DEVICES=0`).

**Run, usual case: several MPI processes share one GPU.** The parts of the
calculation that stay on the CPU are parallelised over MPI processes, so
GPLUM-GPU is normally run with several processes per GPU. For this, the
NVIDIA Multi-Process Service (MPS) has to be running. The script
`sample/run_cplab12.sh` starts MPS, starts the run, and stops MPS at the end:

```bash
cp /path/to/GPLUM-GPU/sample/run_cplab12.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_cplab12.sh
```

`NRANKS` is the number of MPI processes sharing the GPU, and `CORES_PER_NODE`
the number of CPU cores you use; the number of threads is
`CORES_PER_NODE / NRANKS`. The script loads its software with
`module load gcc cuda ompi`; change this line to the module names of your
machine, or remove it if your machine does not use modules.

??? note "Common problems with the GPU build"
    - **`nvcc: command not found` or `cuda_runtime.h: No such file`** during
      `make`: `CUDA_HOME` does not point to the CUDA installation.
    - **`mpi.h: No such file`** while compiling the `.cu` file: the Makefile
      asks Open MPI for its include directory (`mpicxx --showme:compile`).
      Load the same Open MPI that you use as `CC`.
    - **The run stops at start-up on the GPU**: the value of `gpu_arch` is newer
      than the GPU. Rebuild with the right value (after `make clean`).
    - **Several processes on one GPU are very slow or fail**: MPS is not
      running. Use `sample/run_cplab12.sh`, or one process per GPU.
    - Do not pass `CFLAGS` or `NVCC_FLAGS` on the `make` command line; this
      removes the flags that the Makefile adds.

## Check the result { #check }

The results are written into the directory `Results` (the parameter `output_dir`):

| File | Contents |
|---|---|
| `snap000000.dat`, `snap000001.dat`, … | snapshots, one every `dt_snap` |
| `energy.dat` | time, number of particles and energies at every snapshot time |
| `collision000001.dat`, … | records of collisions |
| `remove000001.dat`, … | records of removed particles |
| `snap_tmp.dat` | file for restarting |
| `param.dat` | the parameters that were actually used |
| `time.log` | wall-clock time of each part of the calculation |

For this example, a healthy run looks like this:

- The last step printed is `Time: 10.00000000`, and the run ends with a table of timings.
- `Results` contains `snap000000.dat` to `snap000010.dat`, each with 3,001 lines
  (one header line and 3,000 particles).
- `EnergyError` stays very small, of the order of 10<sup>−12</sup>.

The four ways of running solve the same problem. The serial and OpenMP runs
give identical numbers; with MPI or GPUs the last digits differ, because the
order of the floating-point operations changes, but the energy error stays at
the same level.

To continue a run that has stopped, add `-r`. The program then starts from
`snap_tmp.dat` in the output directory:

```bash
./gplum.out -p parameter.dat -r
```

## Larger runs { #larger }

**Generate the initial condition in the program.** With `makeInit = 1` in the
parameter file, the program creates `n_init` planetesimals between `a_in` and
`a_out` by itself, and `init_file` is not used. This also works with the default
`distributed_io=yes`.

**Use per-process files.** For large numbers of particles, build with the
default `distributed_io=yes` (simply leave out `distributed_io=no`). Every MPI
process then writes its own snapshot file, with the process number at the end of
the file name. An initial condition file has to be split in the same way before
the run; the tool `analysis/split_snapshot.cpp` does this, and its usage is
written at the top of that file.

**Run on a supercomputer.** `sample/run_Miyabi.sh` is a job script for
Miyabi-G (PBS, GH200, build with `gpu_arch=90`). It starts MPS on every node and
then starts the run. Replace `YOUR_GROUP` with your project name and adjust the
`#PBS -l select=...` line to the number of nodes, MPI processes per node and
threads you want. `sample/run_Fugaku.sh` is the corresponding script for the CPU
version on Fugaku.

## Things that often go wrong

- **A switch was changed but nothing changed.** Run `make clean` first.
- **The initial condition is not found, although the file is there.** The
  executable was built with `distributed_io=yes` and looks for per-process
  files. Rebuild with `distributed_io=no`, or split the file.
- **A parameter seems to be ignored.** Parameter names are case-sensitive
  (`Header`, not `header`), and a name the program does not know is skipped
  without a message. Compare with `Results/param.dat`.
- **`dt_tree` must be a power of two** (`2^-6` in the example), and `dt_snap` a
  multiple of it.
- **Results from an earlier run are overwritten.** Use a new directory, or a
  new `output_dir`, for every run.

## Where to go next

- [User's Guide (PDF)](assets/UsersGuide_GPLUM-GPU_english.pdf): all Makefile
  switches, all parameters, the file formats and the physics.
- `sample/parameter.dat`: every parameter with a short comment.
- [Animation gallery](gallery.md) and [Publications](publications.md): what the
  code has been used for.
