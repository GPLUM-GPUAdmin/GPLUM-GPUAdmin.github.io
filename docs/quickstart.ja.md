---
title: クイックスタート
---

# クイックスタート

ここでは、GPLUM-GPU のダウンロードから、コンパイル、サンプルの実行までを説明します。サンプルは、太陽質量の中心星のまわりの微惑星 3,000 体の計算です。同じサンプルを、以下の 4 通りの方法で実行します。

| | 実行方法 | 並列化 | 必要な環境 |
|---|---|---|---|
| 1 | [Serial](#serial) | なし | C++17 対応のコンパイラ |
| 2 | [OpenMP](#openmp) | スレッド並列 | OpenMP が使用可能な C++17 対応のコンパイラ |
| 3 | [OpenMP + MPI](#mpi) | プロセス並列 × スレッド並列 | 上記に加えて MPI |
| 4 | [OpenMP + MPI + GPU](#gpu) | プロセス並列 × スレッド並列 + GPU | 上記に加えて NVIDIA 製 GPU と CUDA |

4 通りとも、同一のソースコードからコンパイルします。どの実行ファイルが作成されるかは、`src/Makefile` の 3 つのオプション `use_OpenMP`、`use_MPI`、`use_gpu_cuda` で決まります。配布されている `src/Makefile` では、3 つともデフォルトで不使用です。そのため、何も変更せずに `make` を実行すると serial 版が作成されます。`use_gpu_cuda` を使用しない場合は CPU のみで計算し、GPU と CUDA は必要ありません。`use_gpu_cuda` を `yes` にすると、ツリー法の重力計算を GPU で行います。これまで GPLUM で行っていた CPU のみの計算も含めて、4 通りとも GPLUM-GPU を使用してください。

初めて使用する場合は、1 から順に試すことをおすすめします。必要な環境が 1 つずつ増えていくので、問題が起きたときに原因を特定しやすくなります。

## 準備

### ダウンロード

以下を実行して、GPLUM-GPU をダウンロードしてください。

```bash
git clone https://github.com/GPLUM-GPUAdmin/GPLUM-GPU.git
cd GPLUM-GPU
```

GPLUM-GPU が使用する FDPS と PIKG は、リポジトリに含まれています。別途ダウンロードする必要はありません。

### コンパイルの方法

`src/Makefile` で、コンパイラやオプションの設定ができます。行頭に `#` が付いているオプションは不使用です。オプションを使用するには、行頭の `#` を削除してください。

```makefile
#use_OpenMP = yes     # 不使用
use_OpenMP = yes      # 使用
```

`src/Makefile` を設定したら、ディレクトリ `GPLUM-GPU/src` に移動し、以下のコマンドを実行してください。ディレクトリ `GPLUM-GPU/src` に実行ファイル `gplum.out` が作成されます。

```bash
cd src
make clean
make
cd ..
```

最後の行で、ディレクトリ `GPLUM-GPU` に戻ります。

!!! warning "`make` の前に必ず `make clean` を実行してください"
    `src/Makefile` を変更しても、`make` だけでは再コンパイルされません。`make clean` を実行しないと、変更前の実行ファイルがそのまま残ります。

### サンプルファイル

サンプルファイルは、ディレクトリ `sample` にあります。`parameter.dat` はパラメータファイル、`INIT3000.dat` は初期条件ファイル（0.9–1.1 au に分布する等質量の微惑星 3,000 体）です。このパラメータファイルでは、`t_end = 10` まで計算します。時間の単位は 1 年 / 2π なので、約 1.6 年に相当します。計算はノート PC でも数秒で終了します。

### 計算を実行するディレクトリ

計算を実行するディレクトリは、実行方法ごとに、ディレクトリ `GPLUM-GPU` の中の `test_run` 以下に作成します。作成したディレクトリに、実行ファイル、パラメータファイル、初期条件ファイルをコピーします。4 通りすべてを実行すると、以下のような構成になります。

```text
GPLUM-GPU/
├── src/            ソースファイル（make で gplum.out が作成される）
├── sample/         parameter.dat、INIT3000.dat、サンプルのスクリプト
└── test_run/       以下の手順で作成する
    ├── serial/     1. Serial
    ├── openmp/     2. OpenMP
    ├── mpi/        3. OpenMP + MPI
    └── gpu/        4. OpenMP + MPI + GPU
```

以下の各節では、実行方法ごとに、すべての手順を順に示します。どの節も、ディレクトリ `GPLUM-GPU`（`git clone` で作成されたディレクトリ）から始まり、最後に同じディレクトリに戻ります。

!!! note "このサンプルでは `distributed_io` は不使用のままにしてください"
    配布されている `src/Makefile` では、`distributed_io` はデフォルトで不使用です。この場合、MPI のプロセス数によらず、1 つの初期条件ファイル `INIT3000.dat` を読み込み、スナップショットも 1 つのファイルに出力します。大規模な計算では `distributed_io` を `yes` にして、MPI のプロセスごとに別のファイルを入出力します。詳しくは[大規模な計算](#larger)を参照してください。

## 1. Serial { #serial }

**必要な環境：** C++17 対応のコンパイラ（GCC など）。`g++ --version` で確認できます。

**手順 1（`src/Makefile` の設定）：** 変更は不要です。配布されているファイルをそのまま使用します。

```makefile
CC = g++ -std=c++17
#use_OpenMP = yes
#use_MPI = yes
#use_gpu_cuda = yes
```

**手順 2（コンパイル）：** ディレクトリ `GPLUM-GPU` で、以下を実行してください。

```bash
cd src
make clean
make
cd ..
```

**手順 3（ディレクトリの作成）：** 計算を実行するディレクトリ `test_run/serial` を作成し、実行ファイル、パラメータファイル、初期条件ファイルをコピーしてください。

```bash
mkdir -p test_run/serial
cd test_run/serial
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**手順 4（実行）：** ディレクトリ `GPLUM-GPU/test_run/serial` で、以下のように実行してください。

```bash
./gplum.out -p parameter.dat
```

パラメータの一覧に続いて、ステップごとに以下の 2 行が出力されます。

```text
Time: 0.01562500  NumberOfParticle: 3000  NumberOfCol: 0  NumberOfFrag: 0
                  HardEnergyError: 2.191630556347455e-15  EnergyError: 1.996749671958918e-13  MaxEnergyError: 1.996749671958918e-13
```

最後に計算時間の内訳が出力され、計算が終了します。結果は `GPLUM-GPU/test_run/serial/Results` に出力されます。結果の確認方法は、[結果の確認](#check)を参照してください。

**手順 5（ディレクトリ `GPLUM-GPU` に戻る）：**

```bash
cd ../..
```

## 2. OpenMP { #openmp }

**必要な環境：** Serial と同じコンパイラ。GCC では、OpenMP を追加のインストールなしで使用できます。

**手順 1（`src/Makefile` の設定）：** `use_OpenMP` を `yes` にしてください。

```makefile
CC = g++ -std=c++17
use_OpenMP = yes
#use_MPI = yes
#use_gpu_cuda = yes
```

**手順 2（コンパイル）：** ディレクトリ `GPLUM-GPU` で、以下を実行してください。

```bash
cd src
make clean
make
cd ..
```

**手順 3（ディレクトリの作成）：** 計算を実行するディレクトリ `test_run/openmp` を作成し、ファイルをコピーしてください。実行ファイルはコンパイルし直したものなので、改めてコピーします。

```bash
mkdir -p test_run/openmp
cd test_run/openmp
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**手順 4（実行）：** ディレクトリ `GPLUM-GPU/test_run/openmp` で、以下のように実行してください。スレッド数は、環境変数 `OMP_NUM_THREADS` で指定します。

```bash
export OMP_NUM_THREADS=4
./gplum.out -p parameter.dat
```

出力の冒頭で、スレッド数が指定した値になっていることを確認してください。

```text
Number Of Processes:	1
Number Of Threads Per Process:	4
```

**手順 5（ディレクトリ `GPLUM-GPU` に戻る）：**

```bash
cd ../..
```

## 3. OpenMP + MPI { #mpi }

**必要な環境：** 上記に加えて、MPI ライブラリ。サンプルの実行スクリプトは Open MPI を想定しています。`mpicxx --version` と `mpirun --version` で確認できます。module コマンドを使用する計算機では、`module load ompi` などで使用可能になります。モジュール名は計算機によって異なるので、`module avail` で確認してください。

**手順 1（`src/Makefile` の設定）：** `CC` に MPI 用のコンパイラ `mpicxx` を指定し、`use_OpenMP` と `use_MPI` を `yes` にしてください。

```makefile
#CC = g++ -std=c++17
CC = mpicxx -std=c++17
use_OpenMP = yes
use_MPI = yes
#use_gpu_cuda = yes
```

**手順 2（コンパイル）：** ディレクトリ `GPLUM-GPU` で、以下を実行してください。

```bash
cd src
make clean
make
cd ..
```

**手順 3（ディレクトリの作成）：** 計算を実行するディレクトリ `test_run/mpi` を作成し、ファイルをコピーしてください。

```bash
mkdir -p test_run/mpi
cd test_run/mpi
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**手順 4（実行）：** ディレクトリ `GPLUM-GPU/test_run/mpi` で、以下のように実行してください。MPI のプロセス数を `-np` で、プロセスあたりのスレッド数を `OMP_NUM_THREADS` で指定します。

```bash
export OMP_NUM_THREADS=2
mpirun -np 2 ./gplum.out -p parameter.dat
```

出力の冒頭で、プロセス数とスレッド数が指定した値になっていることを確認してください。

```text
Number Of Processes:	2
Number Of Threads Per Process:	2
```

プロセス数とスレッド数は、以下の関係を満たすように設定してください。

> （MPI のプロセス数）×（プロセスあたりの OpenMP のスレッド数）＝（使用する CPU コア数）

**手順 4（サンプルのスクリプトを使用する場合）：** 例えば 40 コアを使用する場合は、10 プロセス × 4 スレッドとします。`sample/run_single_node_cpu.sh` は、スレッド数の計算と各プロセスのコアへの割り当てを行ったうえで計算を実行するスクリプトです。同じディレクトリ `GPLUM-GPU/test_run/mpi` で、以下のように使用します。

```bash
cp ../../sample/run_single_node_cpu.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_single_node_cpu.sh
```

`NRANKS` は MPI のプロセス数、`CORES_PER_NODE` は使用する CPU コア数です。同じディレクトリで再度実行すると、先に出力された `Results` は上書きされます。

**手順 5（ディレクトリ `GPLUM-GPU` に戻る）：**

```bash
cd ../..
```

## 4. OpenMP + MPI + GPU { #gpu }

**必要な環境：** 上記に加えて、NVIDIA 製 GPU と CUDA Toolkit。コンパイルの前に、以下の 3 つを確認してください。

```bash
nvidia-smi          # 搭載されている GPU とその型番
nvcc --version      # CUDA のコンパイラ
mpicxx --version    # MPI 用のコンパイラ
```

`nvcc` が見つからない場合は、CUDA が読み込まれていない（`module load cuda` などを試してください）か、インストール先が `PATH` に含まれていません。

**手順 1（`src/Makefile` の設定）：** `CC` に MPI 用のコンパイラを指定し、3 つのオプションをすべて `yes` にしてください。

```makefile
CC = mpicxx -std=c++17
use_OpenMP = yes
use_MPI = yes
use_gpu_cuda = yes
```

さらに、`src/Makefile` の下のほうにある以下の 2 つを、使用する計算機に合わせて設定してください。

| 設定 | 内容 | 値の確認方法 |
|---|---|---|
| `gpu_arch` | GPU のアーキテクチャ（配布されているファイルでは `90`） | H100 / GH200 は `90`、A100 は `80`、V100 は `70`（型番は `nvidia-smi` で確認） |
| `CUDA_HOME` | CUDA のインストール先（配布されているファイルでは `/usr/local/cuda`） | `which nvcc` の出力が `<CUDA_HOME>/bin/nvcc` |

例えば A100 を搭載した計算機の場合は、以下のようになります。

```makefile
CUDA_HOME ?= /usr/local/cuda
gpu_arch = 80
```

**手順 2（コンパイル）：** ディレクトリ `GPLUM-GPU` で、以下を実行してください。

```bash
cd src
make clean
make
cd ..
```

**手順 3（ディレクトリの作成）：** 計算を実行するディレクトリ `test_run/gpu` を作成し、ファイルをコピーしてください。

```bash
mkdir -p test_run/gpu
cd test_run/gpu
cp ../../src/gplum.out .
cp ../../sample/parameter.dat ../../sample/INIT3000.dat .
```

**手順 4（実行：1 GPU あたり 1 プロセスの場合）：** 最も簡単な実行方法です。ディレクトリ `GPLUM-GPU/test_run/gpu` で、以下のように実行してください。

```bash
export OMP_NUM_THREADS=8
mpirun -np 1 ./gplum.out -p parameter.dat
```

MPI の各プロセスは、GPU を 1 台使用します。ランク *r* のプロセスには、*r* mod（使用可能な GPU の数）番の GPU が割り当てられます。したがって、GPU が 2 台ある計算機で `mpirun -np 2` とすると、両方の GPU が使用されます。使用する GPU を制限する場合は、環境変数 `CUDA_VISIBLE_DEVICES` を設定してください（例：`export CUDA_VISIBLE_DEVICES=0`）。

**手順 4（実行：1 台の GPU を複数のプロセスで共有する場合）：** GPLUM-GPU では、GPU で行う重力計算以外の部分は MPI と OpenMP で並列化されています。そのため通常は、1 GPU あたり複数のプロセスで実行します。この場合は、NVIDIA Multi-Process Service (MPS) を起動しておく必要があります。`sample/run_single_node_gpu.sh` は、MPS の起動、計算の実行、MPS の終了を行うスクリプトです。同じディレクトリ `GPLUM-GPU/test_run/gpu` で、以下のように使用します。

```bash
cp ../../sample/run_single_node_gpu.sh .
NRANKS=10 CORES_PER_NODE=40 bash run_single_node_gpu.sh
```

`NRANKS` は GPU を共有する MPI のプロセス数、`CORES_PER_NODE` は使用する CPU コア数です。スレッド数は `CORES_PER_NODE / NRANKS` となります。スクリプト内の `module load gcc cuda ompi` は、使用する計算機のモジュール名に書き換えてください。module コマンドを使用しない計算機では、この行を削除してください。同じディレクトリで再度実行すると、先に出力された `Results` は上書きされます。

**手順 5（ディレクトリ `GPLUM-GPU` に戻る）：**

```bash
cd ../..
```

??? note "GPU 版のコンパイル・実行でよくある問題"
    - **コンパイル時に `nvcc: command not found` または `cuda_runtime.h: No such file` と表示される：** `CUDA_HOME` が CUDA のインストール先になっていません。
    - **`.cu` ファイルのコンパイル時に `mpi.h: No such file` と表示される：** Makefile は `mpicxx --showme:compile` で Open MPI のインクルードパスを取得します。`CC` に指定したものと同じ Open MPI を読み込んでください。
    - **実行開始直後に GPU の処理で停止する：** `gpu_arch` が、使用する GPU より新しいアーキテクチャになっています。正しい値を指定して、`make clean` からコンパイルし直してください。
    - **1 台の GPU を複数のプロセスで共有すると極端に遅い、または異常終了する：** MPS が起動していません。`sample/run_single_node_gpu.sh` を使用するか、1 GPU あたり 1 プロセスで実行してください。

## 結果の確認 { #check }

計算を実行したディレクトリに出力ディレクトリ `Results`（パラメータ `output_dir`）が作成され、以下のファイルが出力されます。Serial の場合は `GPLUM-GPU/test_run/serial/Results` です。出力の形式については、ユーザーズガイドを参照してください。

| ファイル | 内容 |
|---|---|
| `snap000000.dat`、`snap000001.dat`、… | スナップショットファイル（`dt_snap` ごとに出力） |
| `energy.dat` | スナップショットの時刻ごとの時刻、粒子数、エネルギー |
| `collision000001.dat`、… | 衝突の情報 |
| `remove000001.dat`、… | 除去された粒子の情報 |
| `snap_tmp.dat` | 再計算用ファイル |
| `param.dat` | 計算に使用されたパラメータと、実行ファイルのコンパイル時のオプション |
| `time.log` | 計算の各部分にかかった時間 |

このサンプルが正常に終了した場合、以下のようになります。

- 最後に出力されるステップが `Time: 10.00000000` で、その後に計算時間の内訳が出力される。
- 出力ディレクトリに `snap000000.dat` から `snap000010.dat` までがある。各ファイルはヘッダー 1 行と粒子 1 体につき 1 行なので、`snap000000.dat` は 3,001 行である。衝突合体が起きると粒子数が減るため、それ以降のスナップショットは行数が少なくなる。行数から 1 を引いた値が、その時刻に出力される `NumberOfParticle` と一致していれば正常である。
- `EnergyError` が 10<sup>−12</sup> 程度に保たれている。

4 通りの実行方法は、いずれも同じ系を計算しています。Serial と OpenMP では、結果は完全に一致します。MPI や GPU を使用した場合は、浮動小数点演算の順序が変わるため下位の桁が異なりますが、エネルギー誤差は同程度になります。

どの実行方法で計算した結果かを確認するには、`param.dat` を参照してください。`param.dat` には、実行ファイルのコンパイル時に使用された `src/Makefile` のオプションが出力されます。例えば A100 を搭載した計算機で GPU 版を実行した場合、以下のように始まります。

```text
Compile Options (src/Makefile):
use_OpenMP                  = yes
use_MPI                     = yes
use_gpu_cuda                = yes
gpu_arch                    = 80
```

計算を再スタートするときは、同じディレクトリで、オプション `-r` を指定して実行してください。出力ディレクトリにある再計算用ファイル `snap_tmp.dat` から初期条件を読み込み、計算をスタートします。

```bash
./gplum.out -p parameter.dat -r
```

## 大規模な計算 { #larger }

**初期条件をプログラム内で作成する場合：** パラメータファイルで `makeInit` を `1` にすると、`a_in` から `a_out` の範囲に `n_init` 体の微惑星が作成されます。この場合、`init_file` は使用されません。

**プロセスごとにファイルを入出力する場合：** 粒子数が多い計算では、`src/Makefile` の `distributed_io` を `yes` にしてください。スナップショットファイルは、MPI のプロセスごとに、ファイル名の末尾にランク番号が付いたファイルとして出力されます。初期条件ファイルを使用する場合は、あらかじめ同じ形式に分割しておく必要があります。分割には `analysis/split_snapshot.cpp` を使用します。使用方法は、ソースファイルの冒頭の説明を参照してください。`makeInit` を `1` にする場合は、分割は不要です。

**スーパーコンピュータで実行する場合：** `sample/run_Miyabi.sh` は、Miyabi-G（PBS、GH200、`gpu_arch = 90`）用のジョブスクリプトです。全ノードで MPS を起動してから計算を実行します。`YOUR_GROUP` を自分のプロジェクト名に書き換え、`#PBS -l select=...` の行を、使用するノード数、ノードあたりの MPI プロセス数、スレッド数に合わせて設定してください。`sample/run_CfCA.sh` は、国立天文台 CfCA の GPU クラスタ（Slurm、A100、`gpu_arch = 80`）用のジョブスクリプトです。`sample/run_Fugaku.sh` は、富岳で CPU 版を実行するためのジョブスクリプトです。

## よくある問題

- **`src/Makefile` を変更したのに結果が変わらない：** `make clean` を実行してからコンパイルし直してください。実行ファイルのコンパイル時に使用されたオプションは、出力ディレクトリの `param.dat` で確認できます。
- **コンパイル時に `mpi.h: No such file` と表示される：** `use_MPI` が `yes` で、`CC` が `g++` のままになっています。`CC` に `mpicxx` を指定してください。
- **初期条件ファイルがあるのに読み込めない：** 実行ファイルが `distributed_io` を `yes` にしてコンパイルされており、プロセスごとのファイルを読み込もうとしています。`distributed_io` を不使用にしてコンパイルし直すか、初期条件ファイルを分割してください。
- **パラメータの設定が反映されない：** パラメータ名は大文字と小文字を区別します（`header` ではなく `Header`）。定義されていないパラメータ名は、警告なしに無視されます。出力ディレクトリの `param.dat` で、計算に使用された値を確認してください。
- **`dt_tree` は 2 のべき乗**（サンプルでは `2^-6`）、`dt_snap` はその整数倍でなければなりません。
- **以前の計算結果が上書きされる：** 計算ごとに、別のディレクトリまたは別の `output_dir` を使用してください。

## 関連ドキュメント

- [GPLUM-GPU ユーザーズガイド（英語）](assets/UsersGuide_GPLUM-GPU_english.pdf)：Makefile のオプション、入力パラメータ、出力ファイルの形式などの詳細。
- [GPLUM ユーザーズガイド（日本語）](https://github.com/GPLUM-GPUAdmin/GPLUM-GPU/blob/main/doc/UsersGuide_GPLUM_japanese.pdf)：GPLUM と共通の部分は、こちらも参照してください。
- `sample/parameter.dat`：設定できるパラメータの一覧と、それぞれの簡単な説明。
- [アニメーション](gallery.md)、[論文](publications.md)：GPLUM / GPLUM-GPU を使用した研究。
