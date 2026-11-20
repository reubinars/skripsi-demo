# Rancangan Demo — Model CNN Custom Terbaik

Dokumen ini adalah spesifikasi tunggal untuk demo skripsi. Ia punya **dua
pembaca**:

- **Bagian A** dikerjakan di **proyek skripsi** (`/home/reubinars/projects/skripsi`),
  karena butuh kode pelatihan dan data eksperimennya.
- **Bagian B** dikerjakan di **proyek demo baru**. Bagian B sengaja tidak
  bergantung pada kode skripsi sama sekali; ia hanya membaca satu folder hasil
  Bagian A, yaitu `demo_export/`.

> **Status: Bagian A SELESAI (1 Oktober 2026).** Folder `demo_export/` sudah
> jadi dan seluruh pemeriksaannya lulus — rinciannya di
> `demo_export/LAPORAN-EKSPOR.md`. Kalau Anda membaca dokumen ini di proyek
> demo, langsung ke **Bagian B**.

Asumsi tentang arahan pembimbing: demo dipakai untuk **memperlihatkan model
terbaik secara langsung saat sidang**, berjalan di laptop tanpa internet.
Kalau pembimbing meminta hal lain (misalnya demo yang diunggah ke web publik),
sesuaikan Bagian B; Bagian A tetap berlaku.

---

## 0. Keputusan yang sudah diambil

| Hal | Keputusan | Alasan |
|---|---|---|
| Arsitektur | **CNN Custom V0** | Median akurasi uji tertinggi di ketiga lengan (lihat Bagian 1) |
| Seed | **2** (bisa diganti, lihat 0.1) | Paling dekat ke median sel di kedua framework |
| Format model | **ONNX** | Proyek demo tidak perlu memasang PyTorch maupun TensorFlow |
| Mesin inferensi demo | **onnxruntime (CPU)** | Ringan, jalan offline, sama di laptop mana pun |
| Antarmuka | **Gradio** | Python, kanvas gambar tersedia, satu berkas |
| Bobot | **Dilatih ulang secara deterministik**, lalu diverifikasi sama persis dengan angka skripsi | Bobot terlatih tidak pernah disimpan oleh pipeline eksperimen |

### 0.1 Pilihan seed — keputusan Anda

| Pilihan | PyTorch | TensorFlow | Konsekuensi |
|---|---|---|---|
| **Seed 2 — wakil median (disarankan)** | 99,25% | 99,29% | Akurasi model demo = angka yang tertulis di BAB IV. Tidak ada pertanyaan "kenapa angkanya beda" |
| Seed 5 — run terbaik | 99,40% | 99,32% | Angka lebih tinggi, tetapi **harus disebut "run terbaik dari 10"**, bukan "akurasi model". Penguji dapat menyebutnya memilih-milih hasil |

Seed 5 kebetulan juga terbaik di kedua framework, karena bobot awal dan urutan
datanya identik. Seluruh rancangan di bawah memakai seed sebagai parameter;
menggantinya cukup di satu tempat.

---

## 1. Kenapa CNN Custom

Tahap A, 10 pengulangan per sel, median akurasi data uji:

| Arsitektur | PyTorch | TF GradientTape | TF model.fit | Parameter |
|---|---|---|---|---|
| **CNN Custom V0** | **99,270%** | **99,285%** | **99,285%** | 315.146 |
| ResNet-8 | 98,940% | 98,880% | 98,880% | 77.754 |
| LeNet-5 | 98,560% | 98,525% | 98,525% | 61.706 |

Sumber: `analysis_v2/t_klasifikasi.csv`. CNN Custom juga satu-satunya yang
stabil: ResNet-8 mengalami kolaps sesaat statistik BatchNorm pada 21 dari 30
run (`t_stabilitas_bn.csv`), sedangkan CNN Custom nol.

---

## 2. Masalah yang harus dipecahkan lebih dahulu

**Pipeline eksperimen tidak pernah menyimpan bobot terlatih.** Setiap run hanya
menulis berkas JSON hasil. Tidak ada `.pt`, `.keras`, atau `.onnx` di repo.

**Pemecahannya justru kekuatan pipeline ini:** Langkah 4 (uji determinisme)
membuktikan bahwa dua run berseed sama menghasilkan akurasi dan kurva loss yang
identik dengan selisih 0,00e+00. Jadi melatih ulang seed 2 akan menghasilkan
**model yang sama persis** dengan yang dilaporkan di skripsi — dan itu bisa
dibuktikan, bukan diasumsikan: akurasi ujinya harus sama dengan angka di
`results_v2/mnist_pt_loop_custom_V0_128_matched_2.json` sampai digit terakhir.

---

## 3. Gambaran sistem

```
PROYEK SKRIPSI                                   PROYEK DEMO
(torch-env & tensor-env)                         (env baru: onnxruntime, gradio)

run_one.py --save-model  ──► bobot_*.npz ──┐
  (latih ulang seed 2, verifikasi)          │
                                            ▼
                               export_demo.py (torch-env)
                                 ├─ muat npz ke CustomCNN PyTorch
                                 ├─ torch.onnx.export
                                 └─ uji kesepadanan ONNX
                                            │
                                            ▼
                                     demo_export/  ─────────────►  app.py
                                     (paket serah-terima)          (Gradio)
```

Satu-satunya jembatan antara kedua proyek adalah folder `demo_export/`.

---

# Bagian A — Dikerjakan di proyek skripsi

## A1. Tambah `--save-model` pada ketiga lengan

Tambahkan argumen `--save-model PATH` ke `common/runspec.py`. Kalau diisi, di
akhir run simpan bobot terlatih ke `PATH` dalam **format yang sama persis
dengan `cache/init/init_*.npz`**: tata letak Keras, kunci `{nama_lapisan}/{i}`,
plus kunci `__meta__`.

Memakai format yang sama berarti bobot hasil latih PyTorch maupun TensorFlow
dapat dimuat oleh pemuat yang **sudah terbukti benar** di Langkah 1–2
(selisih logit 3,9e-7 pada CNN Custom). Jangan menulis pemetaan bobot baru.

- **Sisi TensorFlow:** `layer.get_weights()` per nama lapisan sudah dalam tata
  letak Keras.
- **Sisi PyTorch:** konversi balik seperti di `verify/export_parity_torch.py`:
  konvolusi OIHW→HWIO, dan `fc1` memakai **kebalikan** permutasi perataan
  (PyTorch meratakan C,H,W; Keras H,W,C). Fungsi kebalikannya sudah ada di
  berkas itu — pakai ulang.

Tambahkan juga `load_npz(model, arch, variant, path)` ke `torch_side/models.py`
dan `tf_side/models.py`, yang memuat bobot dari jalur sembarang. Fungsi
`load_canonical` hanya membaca dari `cache/init/`.

**Dikerjakan:** `common/weights.py` (`save_trained`, `load_trained`,
`torch_dense_to_keras`), `ekspor_bobot` dan `load_npz` di kedua sisi. Tanpa
`--save-model`, perilaku pipeline tidak berubah — dibuktikan oleh A2.

## A2. Latih ulang seed terpilih — JANGAN ke `results_v2/`

```bash
python3 demo_latih_ulang.py --seed 2
```

Skrip itu menjalankan lengan `pt_loop` dan `tf_fit` dengan `--save-model`,
lalu memeriksa kriteria di bawah secara otomatis. Lognya di
`logs/demo_latih_ulang.log`.

`--out` **wajib** mengarah ke `demo_export/`. Menulis ke `results_v2/` akan
menimpa hasil penelitian.

**Kriteria lulus A2:**

| Pemeriksaan | Harus |
|---|---|
| `final.test.accuracy` hasil latih ulang | **Sama persis** dengan berkas yang sama di `results_v2/` |
| `init.init_checksum` | Sama persis |
| `final.test.confusion_matrix` | Sama persis, sel demi sel |

**Hasil:** LULUS untuk kedua framework — akurasi, confusion matrix, checksum
bobot awal, dan seluruh kurva loss sama persis, walaupun driver GPU sudah
berganti dari 610.74 ke 616.92 sejak eksperimen.

Kalau ada yang berbeda sedikit pun: **berhenti**. Itu berarti lingkungan sudah
berubah sejak eksperimen (driver, CUDA, versi pustaka). Laporkan; jangan
memakai model yang berbeda sambil menyebut angka skripsi.

## A3. Ekspor ONNX — `export_demo.py` (torch-env)

```bash
/home/reubinars/miniconda3/envs/torch-env/bin/python export_demo.py --seed 2
```

Pasang dulu di torch-env: `pip install onnx onnxruntime "numpy==2.4.3"` —
numpy dipatok supaya versinya tidak tergeser (terpasang: onnx 1.23.1,
onnxruntime 1.30.0).

1. Bangun `CustomCNN` V0 dengan `torch_side.models.build_model`.
2. Muat `bobot_pytorch.npz` dengan `load_npz`. Ulangi untuk
   `bobot_tensorflow.npz` — bobot hasil latih TensorFlow dimasukkan ke graf
   PyTorch lewat pemetaan nama yang sudah diverifikasi.
3. `model.eval()` — **wajib**, supaya dropout mati.
4. Ekspor:

   ```python
   torch.onnx.export(
       model, torch.zeros(1, 1, 32, 32), path,
       input_names=["input"], output_names=["logits"],
       dynamic_axes={"input": {0: "batch"}, "logits": {0: "batch"}},
       opset_version=17,
   )
   ```

5. Uji kesepadanan atas **seluruh 10.000 citra uji**.

Kenapa model TensorFlow tidak diekspor dengan `tf2onnx`: alat itu belum tentu
mendukung TensorFlow 2.21 dengan Keras 3, sedangkan jalur lewat graf PyTorch
memakai pemetaan bobot yang kesepadanannya sudah dibuktikan di Langkah 1.

**Kriteria lulus A3**, untuk masing-masing model:

| Pemeriksaan | Harus |
|---|---|
| Akurasi ONNX atas 10.000 citra uji | Sama persis dengan `final.test.accuracy` di A2 |
| Prediksi ONNX lawan prediksi framework asli | Sama pada 10.000 dari 10.000 citra |
| Maks \|selisih logit\| ONNX lawan framework asli | < 1e-4 |

Kalau tepat satu citra berbeda prediksi, periksa selisih dua probabilitas
teratasnya. Kalau di bawah 1e-5, itu seri numerik — catat, lalu terima.

**Hasil:** 16 dari 16 pemeriksaan LULUS. Selisih logit maksimum 1,7e-5
(PyTorch) dan 1,9e-5 (TensorFlow); bobot hasil latih TensorFlow di graf ONNX
berselisih probabilitas 8,3e-7 dari model Keras aslinya, dengan 10.000 dari
10.000 prediksi sama.

## A4. Isi paket serah-terima `demo_export/`

```
demo_export/
  manifest.json          metadata model (skema di bawah)
  model_pytorch.onnx     ~1,3 MB
  model_tensorflow.onnx  ~1,3 MB  (untuk fitur F4)
  golden.npz             uji kesepadanan untuk proyek demo
  mnist_test.npz         10.000 citra uji uint8 28x28 + label (~7,8 MB)
  prediksi_uji.npz       prediksi & probabilitas kedua model atas 10.000 citra
  hasil_skripsi.json     angka penelitian untuk panel F5
  preprocess_ref.py      salinan VERBATIM pad_then_normalize dari common/data.py,
                         ditambah apply_corruption dari common/corrupt.py
  bobot_*.npz            arsip bobot (tata letak Keras)
  latih_ulang/*.json     bukti A2
```

**Kunci di dalam setiap berkas `.npz`:**

| Berkas | Kunci | Bentuk |
|---|---|---|
| `golden.npz` | `mentah` (uint8), `label`, `masukan` (float32, NCHW), `logit_pytorch`, `logit_tensorflow` | 32 citra uji pertama |
| `mnist_test.npz` | `citra` (uint8 28×28), `label` | 10.000 |
| `prediksi_uji.npz` | `label`, `pred_pytorch`, `probs_pytorch`, `pred_tensorflow`, `probs_tensorflow` | 10.000 |

`golden.npz` dipakai proyek demo untuk membuktikan bahwa prapemrosesannya sama
persis dengan pelatihan. `logit_*` di dalamnya adalah keluaran onnxruntime,
jadi pembandingnya pun harus onnxruntime.

**`manifest.json`:**

```json
{
  "arsitektur": "custom", "varian": "V0", "seed": 2,
  "parameter": 315146,
  "model": {
    "pytorch":    {"berkas": "model_pytorch.onnx",    "akurasi_uji": 0.9925,
                   "salah_klasifikasi": 75, "sha256": "..."},
    "tensorflow": {"berkas": "model_tensorflow.onnx", "akurasi_uji": 0.9929,
                   "salah_klasifikasi": 71, "sha256": "..."}
  },
  "masukan": {"nama": "input", "bentuk": [null, 1, 32, 32], "dtype": "float32",
              "rentang": [-1.0, 1.0], "latar": -1.0, "tata_letak": "NCHW"},
  "keluaran": {"nama": "logits", "jenis": "logit, BELUM softmax"},
  "sumber_angka": "results_v2/mnist_*_custom_V0_128_matched_2.json",
  "dibuat_pada": "...", "versi": {"torch": "2.5.1", "tensorflow": "2.21.0"}
}
```

Angka akurasi di atas adalah nilai seed 2 yang sebenarnya; seluruh manifest
diisi oleh `export_demo.py`, bukan diketik tangan.

`preprocess_ref.py` dibangkitkan dengan `inspect.getsource` langsung dari
`common/data.py` dan `common/corrupt.py`, lalu dijalankan di namespace kosong
untuk membuktikan bahwa ia bekerja tanpa repo skripsi.

**`hasil_skripsi.json`** diisi dari `analysis_v2/` oleh skrip, bukan diketik:
median akurasi tiga arsitektur × tiga lengan, robustness CNN Custom untuk
sembilan kondisi, dan latensi/throughput/waktu latih CNN Custom.

---

# Bagian B — Dikerjakan di proyek demo baru

## B1. Lingkungan

```bash
conda create -n demo-skripsi python=3.11
conda activate demo-skripsi
pip install onnxruntime gradio numpy pillow
```

Tidak ada torch, tidak ada tensorflow. Salin folder `demo_export/` ke akar
proyek demo apa adanya.

## B2. Struktur proyek

```
demo-skripsi/
  demo_export/          disalin dari proyek skripsi, JANGAN diubah
  app.py                antarmuka Gradio
  model.py              memuat ONNX, prediksi, softmax
  preprocess.py         normalisasi kanvas + pad_then_normalize (dari preprocess_ref.py)
  verify.py             uji kesepadanan saat startup
  tests/
    test_golden.py      Kriteria lulus B (lihat B6)
```

## B3. Fitur, menurut prioritas

| # | Fitur | Prioritas | Yang diperlihatkan | Rumusan masalah |
|---|---|---|---|---|
| F1 | **Gambar digit** di kanvas → prediksi + 10 probabilitas | Wajib | Model bekerja | — |
| F2 | **Data uji MNIST**: sampel acak dengan label asli; tombol "tampilkan salah klasifikasi" | Wajib | Hasil uji yang sebenarnya, termasuk 75 kesalahannya | RM 1 |
| F3 | **Uji ketahanan**: pilih jenis gangguan dan tingkatnya, lihat prediksi berubah | Disarankan | Degradasi citra | RM 2 |
| F4 | **Banding framework**: model hasil latih PyTorch dan TensorFlow berdampingan | Disarankan | Arsitektur sama, hasil praktis sama | RM 1 |
| F5 | **Panel hasil penelitian**: tabel tiga arsitektur, robustness, komputasi | Opsional | Kenapa CNN Custom terpilih | RM 1–3 |

Kerjakan F1 dan F2 sampai lulus B6 sebelum menyentuh F3–F5.

**F2 adalah fitur paling jujur.** Gambar tangan di kanvas bukan distribusi
MNIST, jadi akurasinya pasti di bawah 99%. F2 memperlihatkan model pada data
yang benar-benar dipakai untuk melaporkan hasil.

**F3:** urutannya mentah → `pad_then_normalize` → `apply_corruption` → model,
sama dengan penelitian. Tampilkan juga angka penelitian untuk kondisi yang
sama dari `hasil_skripsi.json`, misalnya "pada 10.000 citra uji, salt & pepper
0,2 menurunkan akurasi menjadi 80,51% (retensi 81,20%)". Realisasi derau di
demo dibangkitkan baru tiap kali, jadi berbeda dengan realisasi tetap yang
dipakai penelitian — tulis itu di keterangan.

**F4:** tampilkan juga satu angka yang dihitung saat startup: "kedua model
berbeda prediksi pada N dari 10.000 citra uji". Keduanya model yang berbeda
(masker dropout dibangkitkan RNG masing-masing framework), jadi N bukan nol.
Untuk seed 2, **N = 57** (tercatat di `manifest.json` → `banding.berbeda`).

## B4. Tata letak

```
┌─────────────────────────────────────────────────────────────────────┐
│ CNN Custom V0 · 315.146 parameter · akurasi uji 99,25% (seed 2)     │
│ ✓ Model terverifikasi: 10.000 prediksi sama dengan hasil skripsi    │
├─────────────────────────────────────────────────────────────────────┤
│ [Gambar Digit] [Data Uji MNIST] [Uji Ketahanan] [Banding] [Hasil]   │
├──────────────────────────────┬──────────────────────────────────────┤
│                              │  Prediksi: 7          (98,4%)        │
│        kanvas 280×280        │  7 ████████████████████  98,4%       │
│     (latar putih, kuas       │  1 █                      1,1%       │
│      hitam, tebal ~18 px)    │  2 ▏                      0,3%       │
│                              │  ...                                 │
│                              │  Masukan model (32×32): [pratinjau]  │
│  [Hapus]  [Prediksi]         │  Waktu inferensi demo: 0,4 ms (CPU)  │
└──────────────────────────────┴──────────────────────────────────────┘
```

**Selalu tampilkan pratinjau masukan 32×32** — citra yang benar-benar dilihat
model. Saat prediksi salah, pratinjau inilah yang menjelaskan kenapa.

Komponen keluaran probabilitas: `gr.Label(num_top_classes=10)` menerima
`{"0": p0, ..., "9": p9}`.

## B5. Prapemrosesan kanvas — bagian paling rawan

Model dilatih pada digit MNIST: putih di atas hitam, muat dalam kotak 20×20,
pusat massanya di tengah bingkai 28×28. Gambar kanvas yang langsung
diperkecil ke 28×28 **tidak** berbentuk seperti itu, dan model 99% akan
terlihat buruk di depan penguji.

```
Kanvas RGBA 280×280
  1. ke grayscale uint8
  2. kalau latarnya terang (rata-rata > 127): BALIK → digit putih di atas hitam
  3. kalau maks < 30: kanvas kosong → tampilkan pesan, JANGAN prediksi
  4. potong kotak pembatas piksel > 30
  5. ubah ukuran dengan menjaga rasio sehingga sisi terpanjang = 20 px (LANCZOS)
  6. tempel di tengah bingkai nol 28×28
  7. geser sehingga pusat massa jatuh di (14, 14)
     → isi nol pada bagian yang tergeser; JANGAN np.roll (ia membungkus)
  ─────────── sampai sini khusus kanvas; citra MNIST mulai dari langkah 8 ───────────
  8. pad_then_normalize (salinan VERBATIM dari preprocess_ref.py)
       padding 28→32 dengan 0 pada skala MENTAH, lalu (x/255 − 0,5)/0,5
       → latar −1, digit +1, bentuk (1, 32, 32, 1) NHWC
  9. transposisi ke NCHW (1, 1, 32, 32) untuk ONNX
 10. model → logit → softmax
```

Langkah 8 adalah satu-satunya bagian yang harus **identik** dengan pelatihan,
dan `golden.npz` membuktikannya. Langkah 1–7 adalah tambahan demo yang tidak
ada di penelitian.

## B6. Kriteria lulus

Jalankan `python verify.py` saat startup aplikasi, dan juga sebagai
`pytest tests/`. Aplikasi **tidak boleh** menampilkan tanda "✓ terverifikasi"
kalau salah satu gagal.

| # | Uji | Harus |
|---|---|---|
| 1 | `golden.mentah` → langkah 8–9 | Sama **bit demi bit** dengan `golden.masukan` |
| 2 | `golden.masukan` → ONNX | Logit selisih < 1e-4 dari `golden.logit_*` |
| 3 | 10.000 citra `mnist_test.npz` → langkah 8–10 | Akurasi **sama persis** dengan `manifest.json` |
| 4 | Prediksi uji #3 | Sama dengan `prediksi_uji.npz` pada 10.000 dari 10.000 |
| 5 | SHA-256 berkas `.onnx` | Sama dengan `manifest.json` |
| 6 | Uji kanvas: 100 citra uji, dibalik jadi hitam di atas putih, diperbesar 10×, digeser acak di kanvas 280×280, lalu langkah 1–10 | Akurasi ≥ 98% |

Uji 6 memeriksa langkah 1–7. Ambang 98% sengaja di bawah 99,25% karena
perbesaran lalu pengecilan memang mengubah piksel sedikit. Kalau hasilnya di
bawah 90%, hampir pasti langkah 2 (pembalikan) atau langkah 7 (pemusatan) yang
salah.

Uji 3 butuh sekitar 1–2 detik di CPU. Jalankan sekali saat startup.

---

## C. Jebakan yang harus dihindari

| Jebakan | Gejala | Pencegahan |
|---|---|---|
| Normalisasi sebelum padding | Bingkai abu-abu (0), bukan hitam (−1); uji B6 #1 gagal | Salin `pad_then_normalize` verbatim, jangan ditulis ulang |
| Lupa membalik warna kanvas | Hampir semua gambar diprediksi salah | Langkah B5.2 |
| Digit tidak dipusatkan | Benar kalau digambar di tengah, salah kalau di pojok | Langkah B5.7 |
| NHWC dikirim ke ONNX | Galat bentuk, atau keluaran sampah | ONNX dari PyTorch meminta NCHW |
| Softmax dua kali | Probabilitas semua mirip ~10% | Keluaran ONNX adalah **logit** |
| Ekspor tanpa `model.eval()` | Prediksi berubah-ubah untuk masukan yang sama | Wajib di A3 |
| Pemetaan bobot ditulis ulang | `fc1` salah urutan, akurasi ~10% | Pakai pemuat yang sudah diverifikasi |
| Latih ulang menulis ke `results_v2/` | Hasil penelitian tertimpa | `--out` ke `demo_export/` |
| Kuas kanvas terlalu tipis | Garis lenyap setelah diperkecil | Tebal ~18 px pada kanvas 280 px |
| Format keluaran kanvas Gradio | Galat saat membaca gambar | Periksa format komponen kanvas pada versi Gradio yang terpasang |

---

## D. Yang tidak boleh diklaim demo

1. **Demo bukan bukti penelitian.** Semua angka penelitian datang dari
   `analysis_v2/`, dengan 10 pengulangan di GPU. Demo hanya memperlihatkan
   satu model.
2. **Akurasi pada gambar kanvas ≠ akurasi uji.** Gambar mouse bukan distribusi
   MNIST. Kalau penguji menggambar dan model salah, itu wajar; tunjukkan
   pratinjau 32×32 dan pindah ke F2.
3. **Waktu inferensi demo ≠ latensi penelitian.** Demo memakai onnxruntime di
   CPU; penelitian mengukur framework asli di GPU (0,599 ms PyTorch, 1,031 ms
   model.fit). Beri label "waktu inferensi demo (CPU) — bukan angka
   penelitian".
4. **F4 bukan perbandingan kecepatan.** Kedua model dijalankan oleh mesin yang
   sama (onnxruntime). Yang dibandingkan hanya prediksinya.
5. Kalau memakai seed 5, sebut **"run terbaik dari sepuluh"**.

---

## E. Alur demo saat sidang (±3 menit)

1. **Hasil** (F5) — tabel tiga arsitektur: "CNN Custom dipilih karena median
   akurasinya tertinggi, 99,27–99,29%."
2. **Gambar Digit** (F1) — gambar 3, 7, lalu digit ambigu seperti 4/9 atau 1/7.
3. **Data Uji** (F2) — sampel acak, lalu "tampilkan salah klasifikasi": "Model
   ini salah pada 75 dari 10.000 citra uji; ini contohnya."
4. **Uji Ketahanan** (F3) — salt & pepper 0,2: prediksi mulai goyah. "Retensi
   akurasinya 81% — gangguan terberat di penelitian ini."
5. **Banding** (F4) — "Arsitektur sama, bobot awal sama, dua framework:
   prediksinya berbeda hanya pada 57 dari 10.000 citra."

Siapkan **rekaman layar** alur ini sebagai cadangan kalau laptop bermasalah
saat sidang.

---

## F. Urutan pengerjaan

| Langkah | Di proyek | Lulus bila |
|---|---|---|
| A1 | skripsi | ✅ `--save-model` menulis npz yang dapat dimuat `load_npz` |
| A2 | skripsi | ✅ Akurasi, init checksum, dan confusion matrix sama persis dengan `results_v2/` |
| A3 | skripsi | ✅ Kedua ONNX: akurasi sama persis, 10.000/10.000 prediksi sama |
| A4 | skripsi | ✅ `demo_export/` lengkap (7,4 MB); diuji di luar repo, uji B6 #1–#5 lulus |
| B1–B2 | demo | `python -c "import onnxruntime, gradio"` berhasil |
| B5 + F1 | demo | Uji B6 #1, #2, #6 lulus |
| F2 | demo | Uji B6 #3, #4, #5 lulus |
| F3–F5 | demo | Angka penelitian dibaca dari `hasil_skripsi.json` |
| — | demo | Rekaman layar cadangan alur E |
