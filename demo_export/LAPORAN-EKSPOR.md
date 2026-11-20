# Laporan ekspor model demo

Dibangkitkan `export_demo.py` pada 2026-10-01T19:48:00+0700.

Model: CNN Custom V0, seed 2, 315,146 parameter.

| Hasil | Pemeriksaan | Rincian |
|---|---|---|
| LULUS | data uji = data uji pelatihan (checksum) | dba9cc15a0f7cd5b |
| LULUS | [pytorch] seed bobot = 2 | seed di berkas 2 |
| LULUS | [pytorch] bobot = model skripsi (akurasi tersimpan) | 99.25% lawan 99.25% |
| LULUS | [pytorch] akurasi ONNX = akurasi skripsi | 99.25% lawan 99.25% |
| LULUS | [pytorch] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [pytorch] maks |selisih logit| ONNX - PyTorch < 0.0001 | 1.72e-05 |
| LULUS | [tensorflow] seed bobot = 2 | seed di berkas 2 |
| LULUS | [tensorflow] bobot = model skripsi (akurasi tersimpan) | 99.29% lawan 99.29% |
| LULUS | [tensorflow] akurasi ONNX = akurasi skripsi | 99.29% lawan 99.29% |
| LULUS | [tensorflow] prediksi ONNX = graf PyTorch | 10000/10000 sama |
| LULUS | [tensorflow] maks |selisih logit| ONNX - PyTorch < 0.0001 | 1.91e-05 |
| LULUS | [tensorflow] prediksi ONNX = Keras asli | 10000/10000 sama |
| LULUS | [tensorflow] maks |selisih probabilitas| ONNX - Keras < 1e-5 | 8.34e-07 |
| LULUS | preprocess_ref.py mandiri = pelatihan (bit demi bit) | 32 citra, bentuk (32, 32, 32, 1) |
| LULUS | apply_corruption salinan = asli | salt & pepper 0,2 pada 8 citra |
| LULUS | kedua model memuat 10.000 prediksi | berbeda prediksi pada 57 citra |

**Kesimpulan: SELURUH PEMERIKSAAN LULUS**

## Model

| Sumber bobot | Akurasi uji | Salah klasifikasi | SHA-256 ONNX |
|---|---|---|---|
| pytorch (lengan `pt_loop`) | 99.25% | 75 / 10.000 | `588e4dc028e3bf63…` |
| tensorflow (lengan `tf_fit`) | 99.29% | 71 / 10.000 | `ab30dfc322961859…` |

Kedua model berbeda prediksi pada **57** dari 10.000 citra uji.

