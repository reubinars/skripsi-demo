# Laporan ekspor model pembanding arsitektur

Dibangkitkan `export_banding_arsitektur.py` pada 2026-10-03T16:25:34+0700.

Seed dipilih paling dekat ke median sel di kedua lengan: LeNet-5 seed 4, ResNet-8 seed 5.

| Hasil | Pemeriksaan | Rincian |
|---|---|---|
| LULUS | data uji = data uji pelatihan (checksum) | dba9cc15a0f7cd5b |
| LULUS | [lenet5/pytorch] seed bobot = 4 | seed di berkas 4 |
| LULUS | [lenet5/pytorch] bobot = model skripsi (akurasi tersimpan) | 98.55% lawan 98.55% |
| LULUS | [lenet5/pytorch] akurasi ONNX = akurasi skripsi | 98.55% lawan 98.55% |
| LULUS | [lenet5/pytorch] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [lenet5/pytorch] maks |selisih logit| ONNX - PyTorch < 0.0001 | 9.54e-06 |
| LULUS | [lenet5/tensorflow] seed bobot = 4 | seed di berkas 4 |
| LULUS | [lenet5/tensorflow] bobot = model skripsi (akurasi tersimpan) | 98.52% lawan 98.52% |
| LULUS | [lenet5/tensorflow] akurasi ONNX = akurasi skripsi, atau selisih terbukti efek TF32 | ONNX 98.51%, Keras GPU+TF32 98.52%, Keras GPU FP32 = ONNX 10000/10000; beda pada citra #2528 |
| LULUS | [lenet5/tensorflow] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [lenet5/tensorflow] maks |selisih logit| ONNX - PyTorch < 0.0001 | 9.54e-06 |
| LULUS | [lenet5/tensorflow] prediksi ONNX = Keras asli | 10000/10000 sama |
| LULUS | [lenet5/tensorflow] maks |selisih probabilitas| ONNX - Keras < 1e-5 | 2.21e-06 |
| LULUS | [resnet8/pytorch] seed bobot = 5 | seed di berkas 5 |
| LULUS | [resnet8/pytorch] bobot = model skripsi (akurasi tersimpan) | 98.92% lawan 98.92% |
| LULUS | [resnet8/pytorch] akurasi ONNX = akurasi skripsi | 98.92% lawan 98.92% |
| LULUS | [resnet8/pytorch] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [resnet8/pytorch] maks |selisih logit| ONNX - PyTorch < 0.0001 | 1.34e-05 |
| LULUS | [resnet8/tensorflow] seed bobot = 5 | seed di berkas 5 |
| LULUS | [resnet8/tensorflow] bobot = model skripsi (akurasi tersimpan) | 98.88% lawan 98.88% |
| LULUS | [resnet8/tensorflow] akurasi ONNX = akurasi skripsi | 98.88% lawan 98.88% |
| LULUS | [resnet8/tensorflow] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [resnet8/tensorflow] maks |selisih logit| ONNX - PyTorch < 0.0001 | 2.10e-05 |
| LULUS | [resnet8/tensorflow] prediksi ONNX = Keras asli | 10000/10000 sama |
| LULUS | [resnet8/tensorflow] maks |selisih probabilitas| ONNX - Keras < 1e-5 | 2.62e-06 |
| LULUS | seluruh model memuat 10.000 prediksi | 4 model |

**Kesimpulan: SELURUH PEMERIKSAAN LULUS**

| Model | Seed | Akurasi uji | Salah klasifikasi | SHA-256 ONNX |
|---|---|---|---|---|
| LeNet-5 (pt_loop) | 4 | 98.55% | 145 / 10.000 | `8ae95048abf5b57e…` |
| LeNet-5 (tf_fit) | 4 | 98.51% | 149 / 10.000 | `75390dd157c378a4…` |
| ResNet-8 (pt_loop) | 5 | 98.92% | 108 / 10.000 | `ab83222dcbdb00d9…` |
| ResNet-8 (tf_fit) | 5 | 98.88% | 112 / 10.000 | `ba23687830b81596…` |

## Catatan akurasi

- **LeNet-5 (tf_fit):** Akurasi skripsi 98.52% diukur di GPU dengan TF32 (bawaan TensorFlow); evaluasi FP32 penuh (ONNX, Keras CPU, Keras GPU tanpa TF32) memberi 98.51%. Berbeda prediksi pada citra #2528.
