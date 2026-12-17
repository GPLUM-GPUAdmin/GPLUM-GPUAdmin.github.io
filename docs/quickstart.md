---
title: Quick-start guide
---

# Quick-start guide

This page takes you from downloading the code to finishing a first small
simulation. The same example (3,000 planetesimals around a solar-mass star) is
run in four ways, from the simplest to the full GPU version:

| | Way to run | Parallelisation | You need |
|---|---|---|---|
| 1 | [Serial](#serial) | none | a C++17 compiler |
| 2 | [OpenMP](#openmp) | threads on one machine | a C++17 compiler with OpenMP |
| 3 | [OpenMP + MPI](#mpi) | processes × threads | + MPI |
| 4 | [OpenMP + MPI + GPU](#gpu) | processes × threads + GPUs | + NVIDIA GPU and CUDA |

All four are built from the same source. Three options in `src/Makefile` decide
which one you get: `use_OpenMP`, `use_MPI` and `use_gpu_cuda`. In the
distributed `src/Makefile` all three are off, so a plain `make` gives the serial
version. Without `use_gpu_cuda` the code runs on CPUs only and needs neither a
GPU nor CUDA; with `use_gpu_cuda` the tree-force calculation runs on GPUs.
GPLUM-GPU is the code to use in all four cases, including CPU-only
calculations for which GPLUM was used before.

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

The compiler and the options are set in `src/Makefile`. An option is off while
its line starts with `#`, and on when the `#` is removed:

```makefile
#use_OpenMP = yes     # off
use_OpenMP = yes      # on
```

After editing `src/Makefile`, build in the directory `src`. The result is one
executable, `src/gplum.out`.

```bash
cd src
make clean
make
cd ..
```

The last line returns to the top directory `GPLUM-GPU`.

!!! warning "Always run `make clean` before `make`"
    `make` does not notice that `src/Makefile` has changed. Without
    `make clean` you may keep running the previous executable.

### The example

The directory `sample` contains a parameter file, `parameter.dat`, and an
initial condition, `INIT3000.dat` (3,000 equal-mass planetesimals between 0.9 and
1.1 au). The parameter file runs this system up to `t_end = 10`. The time unit is
1 yr / 2π, so this is about 1.6 years, and it takes several seconds on a laptop.

### Where the runs are made

Each way of running gets its own run directory inside the `GPLUM-GPU`
directory, under `test_run`. The executable, the parameter file and the initial
condition are copied into it. After all four ways, the directory looks like
this:

```text
GPLUM-GPU/
├── src/            source code; make creates gplum.out here
├── sample/         parameter.dat, INIT3000.dat and the sample scripts
└── test_run/       made in the steps below
    ├── serial/     way 1
    ├── openmp/     way 2
    ├── mpi/        way 3
    └── gpu/        way 4
```

Every section below lists all the steps for one way of running. Each one
starts and ends in the top directory `GPLUM-GPU`, the directory that
`git clone` created.

!!! note "Leave `distributed_io` off for this example"
    In the distributed `src/Makefile`, `distributed_io` is off: the program
    reads the single file `INIT3000.dat` and writes single snapshot files,
    whatever the number of MPI processes. Large runs turn it on, so that every
    MPI process reads and writes its own file; see [Larger runs](#larger).

## 1. Serial { #serial }

**You need:** a C++17 compiler (for example a recent GCC). Check with `g++ --version`.

**Step 1: Set `src/Makefile`.** Nothing has to be changed. Use the file as it
is distributed:

```makefile
CC = g++ -std=c++17
#use_OpenMP = yes
#use_MPI = yes
#use_gpu_cuda = yes
```

**Step 2: Build.** In the top directory `GPLUM-GPU`:

```bash
cd src
make clean
make
cd ..
```

**Step 3: Make the run directory** `test_run/serial` and copy the executable,
the parameter file and the initial condition into it:

```bash
mkdir -p test_run/serial
cd test_run/serial
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**Step 4: Run.** You are now in `GPLUM-GPU/test_run/serial`:

```bash
./gplum.out -p parameter.dat
```

The program prints the parameters and then two lines per step:

```text
Time: 0.01562500  NumberOfParticle: 3000  NumberOfCol: 0  NumberOfFrag: 0
                  HardEnergyError: 2.191630556347455e-15  EnergyError: 1.996749671958918e-13  MaxEnergyError: 1.996749671958918e-13
```

It ends with a table of timings. The results are in
`GPLUM-GPU/test_run/serial/Results`; see [Check the result](#check).

**Step 5: Return to the top directory.**

```bash
cd ../..
```

## 2. OpenMP { #openmp }

**You need:** the same compiler; GCC supports OpenMP without anything extra.

**Step 1: Set `src/Makefile`.** Turn on `use_OpenMP`:

```makefile
CC = g++ -std=c++17
use_OpenMP = yes
#use_MPI = yes
#use_gpu_cuda = yes
```

**Step 2: Build.** In the top directory `GPLUM-GPU`:

```bash
cd src
make clean
make
cd ..
```

**Step 3: Make the run directory** `test_run/openmp` and copy the files into
it. The executable has to be copied again, because it has just been rebuilt:

```bash
mkdir -p test_run/openmp
cd test_run/openmp
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**Step 4: Run.** You are now in `GPLUM-GPU/test_run/openmp`. Set the number of
threads with `OMP_NUM_THREADS`:

```bash
export OMP_NUM_THREADS=4
./gplum.out -p parameter.dat
```

Near the top of the output, check that the number of threads is what you asked for:

```text
Number Of Processes:	1
Number Of Threads Per Process:	4
```

**Step 5: Return to the top directory.**

```bash
cd ../..
```

## 3. OpenMP + MPI { #mpi }

**You need:** in addition, an MPI library. The sample scripts are written for
Open MPI. Check with `mpicxx --version` and `mpirun --version`. On a cluster,
MPI usually becomes available with a command such as `module load ompi`; use
`module avail` to see the names on your machine.

**Step 1: Set `src/Makefile`.** Change `CC` to the MPI compiler, and turn on
`use_OpenMP` and `use_MPI`:

```makefile
#CC = g++ -std=c++17
CC = mpicxx -std=c++17
use_OpenMP = yes
use_MPI = yes
#use_gpu_cuda = yes
```

**Step 2: Build.** In the top directory `GPLUM-GPU`:

```bash
cd src
make clean
make
cd ..
```

**Step 3: Make the run directory** `test_run/mpi` and copy the files into it:

```bash
mkdir -p test_run/mpi
cd test_run/mpi
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**Step 4: Run.** You are now in `GPLUM-GPU/test_run/mpi`. Choose the number of
MPI processes (`-np`) and of threads per process (`OMP_NUM_THREADS`):

```bash
export OMP_NUM_THREADS=2
mpirun -np 2 ./gplum.out -p parameter.dat
```

Near the top of the output, check both numbers:

```text
Number Of Processes:	2
Number Of Threads Per Process:	2
```

Choose the two numbers so that

> (MPI processes) × (OpenMP threads per process) = (CPU cores you use).

**Step 4, with the sample script instead.** For example, on 40 cores you can
use 10 processes × 4 threads. The script `sample/run_single_node_cpu.sh`
calculates the number of threads, binds each process to its own cores and
starts the run. In the same run directory, `GPLUM-GPU/test_run/mpi`:

```bash
cp ../../sample/run_single_node_cpu.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_single_node_cpu.sh
```

`NRANKS` is the number of MPI processes and `CORES_PER_NODE` the number of CPU
cores you use. A second run in the same directory overwrites the `Results` of
the first one.

**Step 5: Return to the top directory.**

```bash
cd ../..
```

## 4. OpenMP + MPI + GPU { #gpu }

**You need:** in addition, an NVIDIA GPU and the CUDA Toolkit. Check all three
parts before building:

```bash
nvidia-smi          # the GPUs of this machine and their model names
nvcc --version      # the CUDA compiler
mpicxx --version    # the MPI compiler wrapper
```

If `nvcc` is not found, CUDA is either not loaded (try `module load cuda`) or
installed in a place that is not in your `PATH`.

**Step 1: Set `src/Makefile`.** Use the MPI compiler and turn on all three
options:

```makefile
CC = mpicxx -std=c++17
use_OpenMP = yes
use_MPI = yes
use_gpu_cuda = yes
```

Two more values, further down in `src/Makefile`, depend on your machine:

| Setting | Meaning | How to find the value |
|---|---|---|
| `gpu_arch` | generation of the GPU (`90` in the distributed file) | `90` for H100 / GH200, `80` for A100, `70` for V100 (model name from `nvidia-smi`) |
| `CUDA_HOME` | directory where CUDA is installed (`/usr/local/cuda` in the distributed file) | `which nvcc` prints `<CUDA_HOME>/bin/nvcc` |

For a machine with A100 GPUs, for example:

```makefile
CUDA_HOME ?= /usr/local/cuda
gpu_arch = 80
```

**Step 2: Build.** In the top directory `GPLUM-GPU`:

```bash
cd src
make clean
make
cd ..
```

**Step 3: Make the run directory** `test_run/gpu` and copy the files into it:

```bash
mkdir -p test_run/gpu
cd test_run/gpu
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**Step 4: Run, simplest case: one MPI process per GPU.** You are now in
`GPLUM-GPU/test_run/gpu`:

```bash
export OMP_NUM_THREADS=8
mpirun -np 1 ./gplum.out -p parameter.dat
```

Each MPI process uses one GPU: process number *r* uses GPU number
*r* mod (number of visible GPUs). With two GPUs, `mpirun -np 2` therefore uses
both. To restrict the GPUs that are used, set `CUDA_VISIBLE_DEVICES`
(for example `export CUDA_VISIBLE_DEVICES=0`).

**Step 4, usual case: several MPI processes share one GPU.** The parts of the
calculation that stay on the CPU are parallelised with MPI and OpenMP, so
GPLUM-GPU is normally run with several processes per GPU. For this, the
NVIDIA Multi-Process Service (MPS) has to be running. The script
`sample/run_single_node_gpu.sh` starts MPS, starts the run, and stops MPS at
the end. In the same run directory, `GPLUM-GPU/test_run/gpu`:

```bash
cp ../../sample/run_single_node_gpu.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_single_node_gpu.sh
```

`NRANKS` is the number of MPI processes sharing the GPU, and `CORES_PER_NODE`
the number of CPU cores you use; the number of threads is
`CORES_PER_NODE / NRANKS`. The script loads its software with
`module load gcc cuda ompi`; change this line to the module names of your
machine, or remove it if your machine does not use modules. A second run in
the same directory overwrites the `Results` of the first one.

**Step 5: Return to the top directory.**

```bash
cd ../..
```

??? note "Common problems with the GPU build"
    - **`nvcc: command not found` or `cuda_runtime.h: No such file`** during
      `make`: `CUDA_HOME` does not point to the CUDA installation.
    - **`mpi.h: No such file`** while compiling the `.cu` file: the Makefile
      asks Open MPI for its include directory (`mpicxx --showme:compile`).
      Load the same Open MPI that you use as `CC`.
    - **The run stops at start-up on the GPU**: the value of `gpu_arch` is newer
      than the GPU. Rebuild with the right value (after `make clean`).
    - **Several processes on one GPU are very slow or fail**: MPS is not
      running. Use `sample/run_single_node_gpu.sh`, or one process per GPU.

## Check the result { #check }

The results are written into the directory `Results` (the parameter
`output_dir`) inside the run directory. For the serial run, this is
`GPLUM-GPU/test_run/serial/Results`.

| File | Contents |
|---|---|
| `snap000000.dat`, `snap000001.dat`, … | snapshots, one every `dt_snap` |
| `energy.dat` | time, number of particles and energies at every snapshot time |
| `collision000001.dat`, … | records of collisions |
| `remove000001.dat`, … | records of removed particles |
| `snap_tmp.dat` | file for restarting |
| `param.dat` | the parameters that were actually used, and the options of `src/Makefile` the executable was built with |
| `time.log` | wall-clock time of each part of the calculation |

For this example, a healthy run looks like this:

- The last step printed is `Time: 10.00000000`, and the run ends with a table of timings.
- `Results` contains `snap000000.dat` to `snap000010.dat`. Each file has one
  header line and one line per particle, so `snap000000.dat` has 3,001 lines.
  When particles collide and merge, the number of particles decreases, and
  later snapshots have fewer lines. The number of lines minus one should
  equal `NumberOfParticle` printed at that time.
- `EnergyError` stays very small, of the order of 10<sup>−12</sup>.

The four ways of running solve the same problem. The serial and OpenMP runs
give identical numbers; with MPI or GPUs the last digits differ, because the
order of the floating-point operations changes, but the energy error stays at
the same level.

To see which of the four ways a result came from, look at `param.dat`. It lists
the options of `src/Makefile` that the executable was built with. For the GPU
build on an A100, for example, the list begins as follows.

```text
Compile Options (src/Makefile):
use_OpenMP                  = yes
use_MPI                     = yes
use_gpu_cuda                = yes
gpu_arch                    = 80
```

To continue a run that has stopped, add `-r` and start the program in the same
run directory. The program then starts from `snap_tmp.dat` in the output
directory:

```bash
./gplum.out -p parameter.dat -r
```

## Larger runs { #larger }

**Generate the initial condition in the program.** With `makeInit = 1` in the
parameter file, the program creates `n_init` planetesimals between `a_in` and
`a_out` by itself, and `init_file` is not used.

**Use per-process files.** For large numbers of particles, turn on
`distributed_io` in `src/Makefile`. Every MPI process then writes its own
snapshot file, with the process number at the end of the file name. An initial
condition file has to be split in the same way before the run; the tool
`analysis/split_snapshot.cpp` does this, and its usage is written at the top of
that file. With `makeInit = 1` no splitting is needed.

**Run on a supercomputer.** `sample/run_Miyabi.sh` is a job script for
Miyabi-G (PBS, GH200, `gpu_arch = 90`). It starts MPS on every node and
then starts the run. Replace `YOUR_GROUP` with your project name and adjust the
`#PBS -l select=...` line to the number of nodes, MPI processes per node and
threads you want. `sample/run_CfCA.sh` is a job script for the GPU cluster of
CfCA, NAOJ (Slurm, A100, `gpu_arch = 80`). `sample/run_Fugaku.sh` is the
corresponding script for the CPU version on Fugaku.

## Things that often go wrong

- **`src/Makefile` was changed but nothing changed.** Run `make clean` first.
  The options the executable was actually built with are listed in
  `Results/param.dat`.
- **`make` fails with `mpi.h: No such file`.** `use_MPI` is on, but `CC` is
  still `g++`. Change `CC` to `mpicxx`.
- **The initial condition is not found, although the file is there.** The
  executable was built with `distributed_io` on and looks for per-process
  files. Turn it off and rebuild, or split the file.
- **A parameter seems to be ignored.** Parameter names are case-sensitive
  (`Header`, not `header`), and a name the program does not know is skipped
  without a message. Compare with `Results/param.dat`.
- **`dt_tree` must be a power of two** (`2^-6` in the example), and `dt_snap` a
  multiple of it.
- **Results from an earlier run are overwritten.** Use a new directory, or a
  new `output_dir`, for every run.

## Where to go next

- [User's Guide (PDF)](assets/UsersGuide_GPLUM-GPU_english.pdf): all Makefile
  options, all parameters, the file formats and the physics.
- `sample/parameter.dat`: every parameter with a short comment.
- [Animation gallery](gallery.md) and [Publications](publications.md): what the
  code has been used for.
