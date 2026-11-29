# NeuroAtlas v12.5 Final — Alzheimer pathology visualization provenance

The new Clinic mode is an **educational spatial illustration**, not a diagnostic product, participant scan or quantitative tau image. It does not assert independently registered entorhinal cortex, voxel-level tau burden, structural atrophy, or clinical symptom timing.

## Anatomy and scope

- `G_oc-temp_med-Parahip`: existing Destrieux-based **parahippocampal gyrus**, with only its anterior part used as an **approximate medial temporal/transentorhinal visual proxy** at Braak I–II. It is **not** an entorhinal segmentation and does not reproduce a histopathological boundary.
- `hippocampus_l` and `_r`: existing FreeSurfer-derived macroscopic hippocampal mesh, highlighted at Braak III–IV / V–VI; highlighting is regional, **not** measured tau concentration or atrophy.
- `amygdala_l` / `_r`: shown with qualitative associated limbic tau emphasis at III–IV and V–VI; this is not a measured regional burden or an independent stage-defining landmark.
- `G_temporal_middle`, `G_temporal_inf`, `G_pariet_inf-Angular`, `G_pariet_inf-Supramar`, `G_precuneus`, `G_front_middle` and related named regions: existing cortical parcels used as a *representative association-cortex emphasis* for V–VI, not a tau-PET dataset.
- Original atlas meshes, MRI, NIfTI targets, and the `MNI2009b ↔ MNI2009c` caveat have **not** been changed.
- Every stage depicts neurofibrillary **tau** topography conceptually. It does **not** conflate tau and amyloid-β deposition patterns, brain volume loss or cognitive impairment.

## Scientific sources (verified DOI and title)

1. Braak H, Braak E. **Neuropathological stageing of Alzheimer-related changes.** *Acta Neuropathologica* 82, 239–259 (1991). https://doi.org/10.1007/BF00308809. The original neuropathological stages.
2. Macedo AC et al. **The Use of Tau PET to Stage Alzheimer Disease According to the Braak Staging Framework.** *Journal of Nuclear Medicine* (2023). https://doi.org/10.2967/jnumed.122.265200. Review of translating Braak regions to PET.
3. Therriault J et al. **Biomarker-based staging of Alzheimer disease: rationale and clinical applications.** *Nature Reviews Neurology* (2024). https://doi.org/10.1038/s41582-024-00942-2. Separates in-vivo biomarker staging and clinical applications.
4. Long JM, Holtzman DM. **Alzheimer Disease: An Update on Pathobiology and Treatment Strategies.** *Cell* (2019). https://doi.org/10.1016/j.cell.2019.09.001. Amyloid, tau and neurodegeneration are related but distinct processes.
5. Therriault J et al. **Biomarker modeling of Alzheimer's disease using PET-based Braak staging.** *Nature Aging* (2022). https://doi.org/10.1038/s43587-022-00204-0. Primary in-vivo PET research; no participant data is redistributed here.

## Implementation choices

The pathology animation changes existing material colours and opacity, never anatomy positions or MRI coordinates. Phase 3 separately repairs winding/topology and applies bounded smoothing to display copies, not the underlying source payloads. Four stages are provided (healthy reference, I–II, III–IV and V–VI). Tau-stage intensity is normalized illustrative emphasis, **not quantitative pathology**. Early medial temporal appearance uses a partial gyrus surface proxy. There are no amyloid-plaque, nodule, volumetric shrinkage or ventricle-enlargement animations because no validated source data supporting such deformation was included.

This module should not be used for clinical assessment, decision support, diagnosis or treatment.

## Cerebellum: separate evidence, not a Braak tau-stage colour

Samstag, C. L. et al. (2025). *Neuropathological correlates of vulnerability and resilience in the cerebellum in Alzheimer's disease*. Alzheimer's & Dementia. https://doi.org/10.1002/alz.14428. This supports including the cerebellum as a meaningful anatomical/research context region without assigning it an unsupported stage-specific NFT burden.

## v12.5 final additions

7. Planche V et al. **Structural progression of Alzheimer’s disease over decades: the MRI staging scheme.** *Brain Communications* (2022). https://doi.org/10.1093/braincomms/fcac109. Atrophy does not fully overlap Braak tau topography; no registered structural deformation is available here.

NIA-AA neuropathology guidance: https://pmc.ncbi.nlm.nih.gov/articles/PMC3266529/ . The current late-stage display also includes approximate primary-region parcels in the final VI-like transition; colours remain qualitative. See `QA_REPORT_V12_5_FINAL_TR.md` for final scope and limitations.

## v12.5.10 — structural illustration (supersedes earlier no-deformation statements)

Clinic-only copies now support local-centred scaling of hippocampi, amygdalae, lateral ventricles, thalami and the existing corpus callosum. Cortical display copies move toward the corresponding white-surface vertices in selected association parcels during the late transition. The displacement is capped at 0.55 mm and 14% of the local pial–white vertex distance, with a triangle-orientation safety check. This is not a validated thickness or sulcal-width measurement, patient deformation, tissue-mechanics model, or a Braak-specific atrophy estimate. Primary-field proxies remain relatively spared until late; their slight tau colour is distinct from the geometry cue. The original atlas and MRI coordinates remain unchanged. In particular, structural changes can occur earlier than suggested by this teaching sequence.

8. Teipel SJ et al. **Progression of corpus callosum atrophy in Alzheimer disease.** *Archives of Neurology* 59(2), 243–248 (2002). https://doi.org/10.1001/archneur.59.2.243. Longitudinal MRI evidence supporting callosal atrophy; does not define a Braak V–VI-specific threshold. Planche et al. (reference 7) support thalamic and cortical structural involvement independently of histological staging.
