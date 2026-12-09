# Haar Wavelet Explorer

**Interactive multiresolution analysis for 1D signals and 2D images, built with plain JavaScript.**

Explore how Haar wavelets separate coarse structure from fine detail. Adjust a threshold, reconstruct the signal or image and compare the result with the original using error metrics and visual feedback.

Academic project for the **Visualisation de Données** course at Polytech Grenoble.

**Authors: Arhan UNAY and Hani Dirani SAFAWI.**

## Features

### Signal analysis

- Generate reproducible smooth or irregular signals, or use the class example `[9, 7, 3, 5]`.
- Import JSON/CSV/TXT values or enter a custom array.
- Inspect every input value, one-step calculations and all decomposition/reconstruction levels.
- Apply strict hard thresholding to detail coefficients while preserving the global mean.
- Compare original and reconstructed signals in SVG plots.
- Read RMSE, maximum error, remaining detail counts, a coefficient histogram and the error-versus-threshold curve.

### Image filtering

- Start with the **bundled NASA sample** or load your own image.
- Compare the original and reconstructed images **side by side**.
- Adjust the image threshold with a slider or exact numeric input.
- Inspect live RMSE, maximum error, retained details and the proportion of nonzero details removed.
- Reset the threshold to zero or reload the sample image.

The image extension applies a separable **2D Haar transform** to rows and columns. It preserves the signal exercise and adds a visual way to explore the same thresholding principle.

## Run

```bash
git clone https://github.com/arhis222/haar-wavelet-explorer.git
cd haar-wavelet-explorer
```

Open **`index.html`** in a modern browser. The application has **no external dependencies, installation step or network requirement**. The sample image is embedded in the HTML, so the complete demonstration works offline.

The interface is in French; this README provides an English overview.

## Try it

| Experiment | Settings | Expected behaviour |
| --- | --- | --- |
| Exact signal reconstruction | Class example, threshold 0 | Recover `[9, 7, 3, 5]`. |
| Remove small signal details | Class example, threshold 1.5 | Obtain `[8, 8, 4, 4]`, with RMSE 1. |
| Compare signal structure | Smooth and irregular signals at the same size | Inspect how the error and retained coefficients vary with the threshold. |
| Exact image reconstruction | Image threshold 0 | Recover the preprocessed grayscale image, up to floating-point precision. |
| Remove image detail | Increase the image threshold | Observe the loss of fine detail alongside the numerical error. |
| Keep only the image mean | Image threshold 128 | Obtain a uniform image at the global mean intensity. |

## Method and interpretation

For each pair `(a, b)`, the transform uses the course's **non-normalised convention**:

```text
mean   m = (a + b) / 2
detail d = (a - b) / 2

a = m + d
b = m - d
```

The transform recursively decomposes the averages. Hard thresholding removes a detail only when **`abs(d) < T`**. A coefficient exactly equal to the threshold remains. The global mean is preserved.

Signal input must contain a power-of-two number of finite values, from **2 to 4096**. Sample input files are included for smooth and irregular data.

Image input is centre-cropped to a square, resized to **256 × 256** and converted to grayscale. The inverse transform reconstructs the thresholded coefficients. Errors are calculated **before** the rounding and clipping used to display pixels.

Thresholding creates zero coefficients and trades detail for reconstruction error. The number of retained coefficients is **not a compressed-file size**, and this application does not implement a compression codec. Image errors compare against the preprocessed grayscale input, not the original full-resolution colour image.

## Tests

With Node.js installed:

```bash
node test.cjs
```

The suite covers the class example, exact reconstruction, strict thresholds, mean preservation, error monotonicity, constant inputs, invalid values and deterministic signal generation. It also checks 2D reconstruction across six image sizes, including 256 × 256, and confirms that reconstruction does not mutate the source coefficients.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | Complete offline application, 1D/2D transform logic, SVG charts and canvas image views |
| `test.cjs` | Numerical regression and script-syntax tests |
| `donnees-lisses.txt` | Smooth example signal |
| `donnees-irregulieres.txt` | Irregular example signal |
| `resultats-exemples.json` | Saved 1D numerical results |
| `assets/astronaut-sample.png` | Unchanged sample image extracted for documentation |
| `Cours2_Multiresolution_General.pdf` | Course material supplied with the exercise |
| `TD-Multiresolution-Visualisation.pdf` | Original exercise statement |

## Sample image and credits

![NASA astronaut sample used by the image demonstration](assets/astronaut-sample.png)

The bundled photograph of **Eileen Collins** comes from NASA and is distributed as [`skimage.data.astronaut()`](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut). The scikit-image documentation identifies it as public domain. The application embeds a copy and processes it locally; scikit-image is not a runtime dependency.

The original exercise concerns 1D arrays. The 2D image demonstration is an extension of that work. Course materials and third-party assets retain their respective attribution and terms.
