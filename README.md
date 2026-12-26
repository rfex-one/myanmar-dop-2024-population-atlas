# Myanmar Census 2024 Interactive Population Atlas (`myanmar-dop-2024-population-atlas`)

Independent static interactive demographic atlas calibrated to the official **Department of Population (`dop.gov.mm`) 2024 Myanmar Population and Housing Census** total (**`51,316,756`**) across **`15` States/Regions**, **`126` Districts**, **`331` Townships**, and **`14,204` MIMU Wards & Village Tracts**.

## 3-Tier Population Access & Resolution Policy

| Tier | Resolution & Format | Audience | License & Access |
| :--- | :--- | :--- | :--- |
| **1. Public Non-Commercial Atlas** | Interactive **10 m Browse-Only Layer**, **Branded 10 m Map Snapshots (`.png`)**, **A4 PDF Fact Sheets**, **16:9 Presentation Slides**, & State/Township Summary CSV *(plus direct pointer to free paired `20 m` 14-Class LULC + `20 m` Bare-Earth DTM & upstream Google GEM-15 reference in [`rfgeomaps-community-maps`](https://github.com/rfex-one/rfgeomaps-community-maps))* | Citizens, Students, Media, Grant Reports | **`CC BY-NC 4.0`** (Instant Free Non-Commercial; zero raw 10 m population raster download) |
| **2. Open Institutional Pack** | **`20 m` (now) & `15 m` (planned)** reference population rasters + paired **`20 m` 14-Class LULC & `20 m` Bare-Earth DTM** + ward summary tables + **Post-EQ2025 Maxar Open Data STAC Reference** (`post_eq2025_maxar_open_data/`) | Verified **NGOs, UN / MIMU, Government Ministries, Universities & Humanitarian Relief** | **`CC BY-NC 4.0`** (Free On Verified Request at `rfgeomaps.com/contact.html?access=institutional`) |
| **3. Commercial Telecom & Enterprise** | **`10 m` Nationwide, `5 m` (`60` Priority Cities / `9,021 km²`), `2 m` & `1 m` Full-Metro (`2,743 km²`)** integrated directly with **`11.95M` building footprints**, Day/Night mobility & 3D vertical floor splits | MNOs, TowerCos, Banks, Enterprise GIS | **Commercial Enterprise License** (`rfgeomaps.com/population-maps.html`) |

## Post-EQ2025 Humanitarian Satellite Reference (`CC BY-NC 4.0`)

See [`post_eq2025_maxar_open_data/`](./post_eq2025_maxar_open_data/README.md) for direct streaming catalog links to the **Maxar Open Data Program** (*Earthquake-Myanmar-March-2025*, `CC BY-NC 4.0`, cataloged via [`opengeos/maxar-open-data`](https://github.com/opengeos/maxar-open-data)). Kept strictly segregated inside this `CC BY-NC 4.0` non-commercial repository — never mixed into `CC BY 4.0` or commercial RFGeoMaps datasets.

## Verification
```bash
python scripts/validate_pop2024_atlas.py
```

Support & follow: https://buymeacoffee.com/sithuhein_rfex · https://www.linkedin.com/in/sithu-hein-0917099b/ · https://github.com/rfex-one

> **Non-Commercial Data Segregation (`CC BY-NC 4.0`):** This dataset is licensed strictly under `CC BY-NC 4.0` for public, academic, NGO, and humanitarian use and is segregated from US commercial compute/grant repositories.
