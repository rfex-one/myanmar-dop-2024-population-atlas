# Post-EQ2025 Myanmar Earthquake — Maxar Open Data Reference (`CC BY-NC 4.0`)

> **STRICT NON-COMMERCIAL LICENSE NOTICE (`CC BY-NC 4.0`):**
> Pre- and post-event high-resolution satellite imagery for the **28 March 2025 M7.7 Myanmar (Sagaing Fault) Earthquake** is provided by the **Maxar Open Data Program** under the **Creative Commons Attribution-NonCommercial 4.0 International (`CC BY-NC 4.0`)** license and cataloged via **`opengeos/maxar-open-data`** (MIT catalog tooling).
>
> - **Allowed:** Humanitarian emergency response, academic research, NGO / UN / MIMU damage assessment, and non-commercial recovery mapping with full attribution to Maxar Technologies & `opengeos`.
> - **Prohibited:** Commercial resale, commercial telecom RF map production, or mixing into `CC BY 4.0` / commercial repositories.

## How to Load Directly (Zero Bulk Re-Upload)

Rather than duplicating hundreds of gigabytes of Cloud-Optimized GeoTIFFs (COGs) into GitHub Releases, NGOs, universities, and GIS users can stream the official Maxar AWS Open Data COGs directly using the catalog pointers in [`maxar_myanmar_eq2025_stac_catalog.json`](./maxar_myanmar_eq2025_stac_catalog.json):

- **Upstream Catalog Repository:** https://github.com/opengeos/maxar-open-data
- **Event Collection:** `Earthquake-Myanmar-March-2025`
- **Upstream Cloud Bucket (COGs / ARD):** `s3://maxar-opendata` (AWS Open Data Registry)
- **QGIS / RFeX GIS Integration:** Load the GeoJSON / MosaicJSON / STAC collection URLs directly or pair with the `qgis-maxar-plugin` (`opengeos`, MIT) alongside the Myanmar DOP 2024 Population Atlas (`CC BY-NC 4.0`) for humanitarian impact assessment.

## Required Attribution

- Satellite Imagery: **Maxar Open Data Program** (`Earthquake-Myanmar-March-2025`), licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
- Open STAC / GeoJSON Catalog Tooling: **`opengeos/maxar-open-data`** (MIT License).
