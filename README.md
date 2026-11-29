# Yagmur’s Neuro Atlas — Alzheimer’s MRI teaching guide

## Open
Extract the ZIP and open `index.html`, then choose Clinic → **MRI guide**. The guide uses the public MNI152 symmetric T1 average template; see `data/mri/MNI-COPYING.txt` for reuse terms. Packaged MRI data supports `file://` use. Existing 3D atlas and CDN features may need internet access and a WebGL-capable browser.

## Explore the MRI guide
The MRI guide places a grayscale MNI152 average reference on the left and a teaching illustration on the right. Both views stay on the same orientation and slice. Choose early/mild, middle/moderate, or late/severe to update the right-hand region map and read plain-language notes on possible brain changes and everyday experiences. Move through slices with either linked slider. Adjust brightness and contrast independently under each image. Select a region chip to jump to a useful slice.

MNI152 is a standard average template, not an Alzheimer’s patient or a verified individual healthy scan. The right side applies a simplified, stage-specific shading simulation to the same template to illustrate a teaching concept. It is not patient data, a validated segmentation, or a measured atrophy model; the underlying anatomy is not deformed. Colored areas are not validated segmentations or measured tissue loss. Stage descriptions are general; symptoms and progression differ between people. The MRI does not diagnose a person or determine a clinical or Braak stage.

## Validation
JavaScript syntax, page element references, MRI template parsing, synchronized slices, left/right rendering, stage-map differences, independent brightness controls, region navigation, reset, and ZIP integrity were checked. The interaction test uses the production page code with a mocked canvas/DOM; it is not a native Safari visual review.
