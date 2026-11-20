# Paired training-origin results

Approved layout: retain three architecture columns. Inside each, display PyTorch-trained and TensorFlow-trained results together, driven by the same canvas and corruption controls. Remove the origin selector. The user approved this approach and retained native execution.

Approaches considered: paired results within each architecture (selected, direct comparison without switching); two framework rows of three cards (not selected, more vertical space).

Each architecture card contains a shared architecture header, two explicitly labeled predicted digits/confidence values, a ten-digit distribution with paired probability columns, and independent clean baselines and demo CPU timings. Both training-origin results remain visible on narrow screens within their architecture card. Do not label the ONNX runtime as executing native PyTorch or TensorFlow.

One prediction request evaluates all six exports using one clean tensor and one corrupted tensor. Return a flat list of six architecture/origin result records atomically. The request has no origin field. Clean caching is keyed by input digest and includes all six baselines. Preserve stale-response, clear, startup verification, sample handling, and corruption behavior. Metadata and accuracy notes include both origins.

Maintain the existing light design system. Use text labels alongside distinct PyTorch/TensorFlow series colors. Preserve 12px numerical readability, keyboard controls, and no horizontal overflow. No new model artifacts or thesis changes.

Verification: endpoint returns six unique architecture/origin combinations; all six get identical tensor bytes at each corruption setting; both results are shown without a selector; slider/clear updates all six together; real drawing and MNIST examples; desktop and mobile layout checks. Server stays stopped after testing.
