# Myanmar Census 2024 Interactive Population Atlas (`myanmar-dop-2024-population-atlas`)

**Live Online Interactive Atlas (Browse & Branded Exports):** https://pop.rfex.app/ · **Commercial Population Maps:** https://rfgeomaps.com/population-maps.html

Independent interactive demographic atlas by **[RFGeoMaps](https://rfgeomaps.com/population-maps.html)** calibrated to published **Department of Population (`dop.gov.mm`) 2024 Myanmar Population and Housing Census** administrative totals (**`51,316,756`**) across **`15` States & Regions**, **`126` Districts**, **`331` Townships**, and **`14,204` MIMU Wards & Village Tracts**.

> **Official Source & Independent Modeling Notice:** Reconciled to published DOP 2024 administrative figures (`dop.gov.mm`) and MIMU PCodes (`https://themimu.info/`). Gridded spatial layers are independently modeled by RFGeoMaps (not an official government-issued raster and without government endorsement) and represent the **2024 pre-EQ2025 census baseline**. See [`ATTRIBUTION.md`](./ATTRIBUTION.md) for full licensing and attribution requirements.

## 3-Tier Population Access & Resolution Policy

| Tier | Resolution & Format | Audience | License & Access |
| :--- | :--- | :--- | :--- |
| **1. Public Online Atlas & Manual Exports** | Online interactive **10 m Browse-Only Layer**, **Branded 10 m Map Snapshots (`.png`)**, **A4 PDF Fact Sheets**, **16:9 Presentation Slides**, & State/District/Township Summary CSV *(zero raw `COG.tif` population raster download; for free open `20 m` LULC + `20 m` Bare-Earth DTM & 2026 vectors see [`rfgeomaps-community-maps`](https://github.com/rfex-one/rfgeomaps-community-maps))* | Citizens, Students, Media, Grant Reports | **`CC BY-NC 4.0`** (Instant Free Non-Commercial online browsing & branded exports) |
| **2. Open Institutional Pack (Gated)** | **`20 m` Census 2024 Static Baseline** (`PopCount` + `PopDensity` COGs, per-recipient watermarked) + ward summary tables + **Post-EQ2025 Maxar Open Data STAC Reference** (`post_eq2025_maxar_open_data/`) | Verified **NGOs, UN / MIMU, Government Ministries, Universities & Humanitarian Relief** (`.org` / `.edu` / `.gov`) | **`CC BY-NC 4.0`** (Free on verified institutional request at `https://rfgeomaps.com/contact.html?access=institutional`) |
| **3. Commercial Telecom & Enterprise** | **`20 m` Commercial, `10 m` Nationwide, `5 m` (`60` Priority Cities / `9,021 km²`), `2 m` & `1 m` Full-Metro (`2,743 km²`)** integrated with building footprints, **Day/Night mobility** & **3D vertical floor splits** | MNOs, TowerCos, Banks, Enterprise GIS | **Commercial Data License** (`https://rfgeomaps.com/population-maps.html`) |

## Post-EQ2025 Humanitarian Satellite Reference (`CC BY-NC 4.0`)

See [`post_eq2025_maxar_open_data/`](./post_eq2025_maxar_open_data/README.md) for direct streaming catalog links to the **Maxar Open Data Program** (*Earthquake-Myanmar-March-2025*, `CC BY-NC 4.0`, cataloged via [`opengeos/maxar-open-data`](https://github.com/opengeos/maxar-open-data)). Kept strictly segregated inside this `CC BY-NC 4.0` non-commercial repository — never mixed into `CC BY 4.0` or commercial RFGeoMaps datasets.

## Verification
```bash
python scripts/validate_pop2024_atlas.py
```

Support & follow: https://buymeacoffee.com/sithuhein_rfex · https://www.linkedin.com/in/sithu-hein-0917099b/ · https://github.com/rfex-one

> **Non-Commercial Data Segregation (`CC BY-NC 4.0`):** This dataset is licensed strictly under `CC BY-NC 4.0` for public, academic, NGO, and humanitarian use and is segregated from US commercial compute/grant repositories.
