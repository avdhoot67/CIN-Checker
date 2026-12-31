# Phase 1 — Independent Research Audit & Technical Decision Review

> **Project:** FileSure CIN & LLPIN Checker  
> **Audited Document:** `docs/cin-format-research.md` (preserved unchanged)  
> **Audit Date:** 31 December 2026  
> **Purpose:** Critically audit every major claim, mapping, regex citation, and proposed validation rule in the initial Phase 1 research report — separating directly verified facts, corroborated real-entity observations, inferences, contradictions, and unsupported assumptions before committing to Phase 2 implementation.

---

## 1. Executive Audit Summary

The core structural foundation of `docs/cin-format-research.md` is sound: the 21-character CIN layout, multi-version NIC drift analysis, LLPIN opacity (no geographic/type/exact-date encoding), absence of check digits, and the hard boundary between syntactic validation and MCA21 registry verification all hold up under independent audit.

However, re-examination against real listed/registered company CINs, the actual CBDT `nonEmptyString` schema definitions, and statutory amendments exposed **8 substantive corrections and overclaims** in `docs/cin-format-research.md` that would have introduced false warnings, incorrect error severities, or overstated provenance if carried directly into Phase 2:

1. **`PN` (ROC Pune, Maharashtra) and `TZ` (ROC Coimbatore, Tamil Nadu) were wrongly flagged as "Unresolved / secondary blog claim" (§4.2).** Both are real, decades-old MCA CIN codes on major listed Indian companies (e.g., Bajaj Auto, Bharat Forge, Thermax, Lakshmi Machine Works, Elgi Equipments, Prime Urban Development). Positions 7–8 are therefore **State / ROC Jurisdiction Codes**, not strictly 1-to-1 state codes.
2. **CBDT JSON Schema regexes (`[A-Z0-9]{21}`, `[A-Z0-9-]{8}`) were over-cited as proving MCA's internal positional grammar (§1, §2.2, §6.2, §11).** Direct inspection of `nonEmptyString` confirms the patterns are unanchored, allow a leading empty alternative inside `nonEmptyString`, and do not enforce per-position letter/digit/hyphen rules. They prove only CBDT's outer downstream length and character-set convention.
3. **CIN NIC segment mutability was missed (§2.4, §3.3).** Real NSE disclosure for Paradeep Phosphates Limited (`L24129OR1981PLC001020` → `L20122OR1981PLC001020`) confirms positions 2–6 (NIC code) can also change following an amendment to the Memorandum of Association (MoA) objects clause — not only state, listing status, or company class.
4. **State/UT bifurcation mutability and the `TG` vs. `TS` picture were overstated in favor of blog claims (§4.1, §4.2).** Real Hyderabad companies incorporated from 1984 to 2018 (Dr. Reddy's `L85195TG1984PLC004507`, Cyient `L72200TG1991PLC013134`, TSTRANSCO `U40102TG2014SGC094248`, T-Hub `U74900TG2015GAT099004`, Gap IT Services `U74999TG2017FTC116069`, Skyroot Aerospace `U74999TG2018PTC125073`) show MCA retroactively updated pre-2014 entities to `TG` and issued `TG` through 2018+, directly contradicting compliance blogs claiming a 2015–2023 `TS` convention. **Zero** verified real named companies were found with `TS`, `OD`, or `UT`.
5. **Ladakh `LH` vs. `JK` vs. `LA` (§4.2).** Real Ladakh companies corroborate **both `LH`** (`U52100LH2020PTC011254`, `U45400LH2008PTC002912` — proving pre-2019 entities were also retroactively moved to `LH`) **and `JK`** (`U79120JK2024PTC016804`). `LA` returned **zero** verified real company CINs.
6. **Company type evidence was conflated, and `FTC` nuance was omitted (§5.1).** Real companies corroborate **8 codes**: `PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, and `GAT` (e.g., T-Hub Foundation `U74900TG2015GAT099004`). However, major foreign subsidiaries (Google India, Microsoft India, Apple India) carry **`PTC`**, not `FTC`. Meanwhile, **`FLC`, `ULT`, `ULL`, and `GAP`** had **zero** verified real named company CINs during this audit (secondary-only).
7. **Hard-rejecting `< 1850` and calling `OPC < 2014` "historically impossible" are unsupported/incorrect (§3.5, §8.3, §8.4).** `Definitions_Article.pdf` Section 2(67)(i) references *"Acts relating to companies in force before the Indian Companies Act, 1866"* without naming `1850`. And a pre-2014 private company converted into an OPC retains its original incorporation year in positions 9–12, so `OPC` with `year < 2014` can be valid for a converted entity.
8. **Statutory nuance for Listing Status (Rule 2A, 2021) was omitted (§3.2), and the header date had a 1-day typo.** Rule 2A of the Companies (Specification of Definitions Details) Rules, 2014 (w.e.f. 1 April 2021) excludes certain debt-only listed private/public companies from being treated as "listed companies" under Section 2(52). Separately, `docs/cin-format-research.md` line 5 records `30 December 2026` instead of `31 December 2026`.

---

## 2. Confirmed Findings

Each claim below separates **evidence tier** (`Official`, `Institutional`, or `Secondary`) and **verification mode** (`Direct` inspection of downloaded artifact vs. `Inference` / `Search-corroborated`).

| Claim | Source URL | Document / Section | Evidence Tier | Direct vs. Inference |
| :--- | :--- | :--- | :--- | :--- |
| CIN is a 21-character alphanumeric identifier with 6 positional segments (`1`: L/U, `2–6`: NIC, `7–8`: State Code, `9–12`: Incorporation Year, `13–15`: Company Type, `16–21`: Registration Number). | https://mcacdm.nic.in/docs/metadata.pdf | Page 1, Row 1 (`CIN`); Page 2, Rows 1 & 3 | Official (MCA CDM) | **Direct** (visually inspected all 3 scanned pages) |
| Statutory definitions of Listed (`2(52)`), OPC (`2(62)`), Private (`2(68)`), Public (`2(71)`), Government (`2(45)`), Foreign (`2(42)`), Subsidiary (`2(87)`), Unlimited (`2(92)`), and Previous Company Law (`2(67)`, covering pre-1866 Acts through 1956 Act, Portuguese Commercial Code, and Sikkim Act 1961). | https://mcacdm.nic.in/docs/Definitions_Article.pdf | Pages 1–3, 8 | Official (MCA CDM) | **Direct** (text extracted & read) |
| NIC-2008 has 21 Sections (`A`–`U`), 88 Divisions, 238 Groups, 403 Classes, and 1,304 5-digit Sub-classes (ISIC Rev. 4), replacing NIC-2004/1998 (17 Sections `A`–`Q`, 1,021 sub-classes in NIC-1998). | https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf | Preface & Part I, pp. 6–11 | Official (MoSPI / CSO) | **Direct** (text read) |
| CBDT AY 2026-27 ITR-6 accepts CIN via `"pattern": "[A-Z0-9]{21}"` paired with `nonEmptyString` (no separators, uppercase ASCII, length 21). | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-6_2026_Main_V1.0.json | Line 394 (`CINissuedByMCA`); Line 28328 (`nonEmptyString`) | Official (CBDT — downstream consumer) | **Direct** for field constraint; **Inference** only if extended beyond outer length/charset |
| CBDT AY 2026-27 ITR-5 accepts LLPIN via `"pattern": "[A-Z0-9-]{8}"` paired with `nonEmptyString` (length 8 including `-`, uppercase ASCII). | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-5_2026_Main_V1.1.json | Line 453 (`LLPINissuedByMCA`); Line 2400 (`LLPIdentificationNo`); Line 22959 (`nonEmptyString`) | Official (CBDT — downstream consumer) | **Direct** for field constraint; **cannot** alone prove hyphen is always at position 4 |
| `IN-MCA` registry covers both CIN and LLPIN; live MCA lookup requires CAPTCHA; `data.gov.in` Company Master Data CSV column is `CORPORATE_IDENTIFICATION_NUMBER`; real `UR` + `PLC` examples `L24111UR1986PLC015895` and `U01111UR1995PLC017979`. | https://org-id.guide/list/IN-MCA | Full HTML (`Description`, `Search options`, `Examples`) | Institutional (Open Data Services) | **Direct** |
| **`PN` (ROC Pune, Maharashtra)** is a real, longstanding CIN jurisdiction code: Bajaj Auto `L65993PN2007PLC130076`, Bharat Forge `L25209PN1961PLC012046`, Thermax `L29299PN1980PLC022787`. | https://www.bharatforge.com (corporate disclosures); `zaubacorp.com` | Company profile / investor disclosures | Secondary / Corporate disclosures | **Search-corroborated** (multiple independent listed companies) |
| **`TZ` (ROC Coimbatore, Tamil Nadu)** is a real, longstanding CIN jurisdiction code: Lakshmi Machine Works `L29269TZ1962PLC000463`, Elgi Equipments `L29120TZ1960PLC000351`, Prime Urban Development `L70200TZ1936PLC000001`. | `zaubacorp.com`; `ptlonline.com` | Company profile / corporate disclosure | Secondary / Corporate disclosures | **Search-corroborated** |
| **`TG` (Telangana)** is confirmed on pre-2014 (retroactively updated) and 2014–2018+ entities: Dr. Reddy's `L85195TG1984PLC004507`, Cyient `L72200TG1991PLC013134`, TSTRANSCO `U40102TG2014SGC094248`, T-Hub `U74900TG2015GAT099004`, Gap IT Services `U74999TG2017FTC116069`, Skyroot Aerospace `U74999TG2018PTC125073`. | `zaubacorp.com`; `tofler.in`; `geospatialworld.net` | Company profiles | Secondary | **Search-corroborated** |
| **`OR` (Odisha)** is confirmed on active listed/PSU entities: NALCO `L27203OR1981GOI000920`, Paradeep Phosphates `L20122OR1981PLC001020`, OMC `U13100OR1956SGC000313`. | `nseindia.com`; `zaubacorp.com` | Exchange filing / company profiles | Secondary (NSE filing highest tier among these) | **Search-corroborated** |
| **`UR` (Uttarakhand)** is confirmed on active PSUs: THDC India `U45203UR1988GOI009822`, UJVN `U40101UR2001SGC025866`. | `zaubacorp.com` (+ `org-id.guide` Direct) | Company profiles | Secondary + Institutional | **Direct** (`org-id.guide`) + **Search-corroborated** |
| **`LH` and `JK` (Ladakh)** are both confirmed on real Ladakh entities: Ladakh Basket `U52100LH2020PTC011254`, Ladakh Construction `U45400LH2008PTC002912`, Ladakh Earthen Holidays `U79120JK2024PTC016804`. | `zaubacorp.com` | Company profiles | Secondary | **Search-corroborated** |
| **8 Company Type Codes corroborated on real named entities:** `PTC` (Google India `U72900KA2003PTC033028`, Microsoft India `U74899DL1988PTC032549`, Apple India `U30007KA1996PTC019630`), `PLC` (Tata Steel `L27100MH1907PLC000260`, Infosys `L85110KA1981PLC013115`), `OPC` (Official Page (OPC) `U72900UP2021OPC145273`), `GOI` (NALCO `L27203OR1981GOI000920`, THDC `U45203UR1988GOI009822`), `SGC` (TSTRANSCO `U40102TG2014SGC094248`, OMC `U13100OR1956SGC000313`), `NPL` (Reliance Foundation `U85110MH2010NPL207270`, Azim Premji Foundation `U93090KA2001NPL028740`, Tata Foundation `U85191MH2014NPL253500`), `FTC` (Gap IT Services `U74999TG2017FTC116069`), **`GAT`** (T-Hub Foundation `U74900TG2015GAT099004`). | `zaubacorp.com`; `tofler.in`; `tracxn.com`; `credhive.in` | Company profiles | Secondary | **Search-corroborated** |
| **Legacy `99999` NIC code and pre-1956 years are real:** Bombay Burmah `L99999MH1863PLC000002` (1863), Hindustan Organic Chemicals `L99999KL1960GOI082753`, CIDCO `U99999MH1970SGC014574`, Tata Steel `L27100MH1907PLC000260` (1907). | `zaubacorp.com`; `bseindia.com`; `nseindia.com` | Company profiles / exchange filings | Secondary | **Search-corroborated** |
| **NIC digits (pos. 2–6) can change post-incorporation:** Paradeep Phosphates changed from `L24129OR1981PLC001020` to `L20122OR1981PLC001020` following an MoA amendment. | `nseindia.com` | Exchange filing summary | Secondary | **Search-corroborated** |
| **Rule 2A (2021) carves out debt-only listed private/public companies** from Section 2(52) "listed company" status (w.e.f. 1 April 2021). | `taxguru.in`; `azbpartners.com`; `simpliance.in` | Companies (Specification of Definitions Details) Second Amendment Rules, 2021 | Secondary (law-firm & tax commentary) | **Search-corroborated** |
| **LLPIN encodes no state, entity type, or exact incorporation date:** sequential counter began at `AAA-0001` (2 Apr 2009); shared prefix `AAC-` spans KA (`AAC-5143`), DL (`AAC-6242`), and GJ (`AAC-8208`). | `sebi.gov.in` (filings); `zaubacorp.com`; `indiansalahkar.com` | Regulatory filings / LLP profiles | Secondary | **Search-corroborated** |
| **No check digit exists** in either CIN or LLPIN; syntactic validation cannot prove actual MCA allotment, legal name, active status, or whether a CIN was superseded. | `mcacdm.nic.in/docs/metadata.pdf` (no check-digit field); `org-id.guide/list/IN-MCA` | Metadata schema / identifier description | Official + Institutional | **Inference** (from full positional specification with zero check-digit slot) |

---

## 3. Corrections to the Original Research

Each row maps an error, omission, or overclaim in `docs/cin-format-research.md` (without modifying the original file) to the audited technical position.

| Original Location | What Was Wrong / Overstated | Corrected Technical Position |
| :--- | :--- | :--- |
| `§4.2` Table 4B (`PN`, `TZ`) & `§3.4` | Labeled `PN` (Pune) and `TZ` (Coimbatore) as *"Secondary blog claim / Unresolved"* and described positions 7–8 purely as *"State / UT Registration Code."* | **Promote `PN` (ROC Pune, Maharashtra) and `TZ` (ROC Coimbatore, Tamil Nadu) to Confirmed Multi-ROC Jurisdiction Codes.** Positions 7–8 represent **State / ROC Jurisdiction Code**, not a strict 1-to-1 state code. |
| `§1`, `§2.2`, `§6.2`, `§11` (CBDT JSON regex citations) | Stated CBDT ITR-5 `"pattern": "[A-Z0-9-]{8}"` *"proves"* canonical LLPIN is `AAA-NNNN` with hyphen at pos. 4, and treated `ITR-6` `"pattern": "[A-Z0-9]{21}"` as MCA-level proof. | Direct inspection of `ITR-5_2026_Main_V1.1.json` (lines 453, 2400, 22959) and `ITR-6_2026_Main_V1.0.json` (lines 394, 28328) shows: (a) both patterns are **unanchored** (no `^`/`$`), (b) `nonEmptyString` adds **no length bound** and contains a leading empty alternative `|...`, and (c) `[A-Z0-9-]{8}` accepts *any* 8-char permutation of `A–Z`, `0–9`, `-` (e.g., `12345678` or `--------`). These schemas are **downstream agency length/charset evidence only** — positional LLPIN rules (`^[A-Z]{3}-[0-9]{4}$`) come from MCA Form 16 / SEBI / real-entity records, not from the CBDT regex itself. |
| `§2.4` & `§3.3` (CIN mutability) | Table listed only state shift, class conversion, and listing status as events changing a CIN, while stating MCA never rewrites NIC digits. | Distinguish **bulk reclassification** (MCA does *not* rewrite old NIC-2004 codes en masse when MoSPI releases NIC-2008) from **entity-initiated MoA change** (Paradeep Phosphates changed `L24129OR1981PLC001020` → `L20122OR1981PLC001020`) and **state/UT bifurcation updates** (pre-2014 Hyderabad entities updated to `TG`; pre-2019 Ladakh entity `U45400LH2008PTC002912` updated to `LH`). |
| `§4.1` & `§4.2` (`TG` vs. `TS`, `OR` vs. `OD`, `UR` vs. `UT`, `LH` vs. `JK` vs. `LA`) | Grouped `TG` as "Disputed" alongside completely unverified codes, and left `LH` in the same "Disputed" bucket as `LA`. | Separate **Real-Entity-Corroborated** (`TG`, `OR`, `UR`, `LH`, `JK`) from **Zero-Real-Entity-Verified** (`TS`, `OD`, `UT`, `UK`, `LA`). Blogs claiming a 2015–2023 `TS` regime or `OD`/`UT` rollouts were **not** corroborated by real named company lookups in this audit. |
| `§5.1` (`FTC` & Table 5A evidence grouping) | Grouped 12 codes together under one table and implied `FTC` broadly marks foreign subsidiaries without noting `PTC` usage. | Split into **8 Real-Entity-Corroborated** (`PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAT`) vs. **4 Secondary-Only** (`FLC`, `ULT`, `ULL`, `GAP`). Explicitly note that major Indian subsidiaries of foreign parents (Google India, Microsoft India, Apple India) carry **`PTC`**, not `FTC` — so `PTC` never implies domestic ownership. |
| `§3.5` & `§8.3` (`< 1850` Hard Error) | Proposed hard-rejecting incorporation years `< 1850`. | **Downgrade to Warning.** `Definitions_Article.pdf` Section 2(67)(i) covers *"Acts relating to companies in force before the Indian Companies Act, 1866"* with no statutory `1850` floor cited. Hard-rejecting `< 1850` is an inference, not an official rule. |
| `§3.5` & `§8.4` (`OPC < 2014` labeled "historically impossible") | Described `U72200KA2013OPC097389` as *"historically impossible OPC incorporation year."* | **Correct rationale:** Under MCA conversion mechanics, a private company incorporated before April 2014 that later converts into an OPC retains its original incorporation year in positions 9–12. Treat `OPC` + `year < 2014` as a **Warning (possible conversion or data anomaly — verify on MCA)**, not impossible. |
| `§3.2` (Listing status legal nuance) | Cited Section 2(52) without the 2021 statutory carve-out. | Add **Rule 2A**, Companies (Specification of Definitions Details) Rules, 2014 (inserted w.e.f. 1 April 2021): private companies with privately placed listed NCDs, and certain debt/preference-listed public companies, are **not** "listed companies" under Section 2(52). Note also that pre-2021 `L` + `PTC` edge cases explain why `L` + `PTC` should remain a **Warning**, not a Hard Error. |
| Header line 5 | Recorded `Research Date: 30 December 2026`. | Actual local date is `31 December 2026` (noted here; original file left untouched per instructions). |

---

## 4. Unsupported Claims

The following claims either appeared in `docs/cin-format-research.md` or circulate widely in secondary Indian compliance sources, and **lack sufficient primary or real-entity evidence** to be presented as confirmed MCA rules:

1. **Post-S.O. 4850(E) 2-letter CIN codes (`DC`, `MR`, `ME`, `WR`, `UW`, `AD`):** Official Gazette notifications **S.O. 4850(E)** (23 Oct 2025; Gazette 24 Oct 2025) and **S.O. 6112(E)** (30 Dec 2025, effective 16 Feb 2026) confirm ROC territorial reorganizations — **not** whether MCA21 V3 emits those 2-letter codes in CIN positions 7–8. (`ME` also collides with blog claims for Meghalaya.)
2. **Transitional / alternate state codes `TS`, `OD`, `UT`, `UK`, `LA`:** Despite heavy repetition on compliance blogs, **zero** real named company CINs were verified for any of these five codes during this audit. (Note: `TS` *may* exist in Hyderabad master data snapshots for some years or be a blog artifact; live `data.gov.in` CSV inspection is required to settle it.)
3. **Secondary-only company type codes `FLC`, `ULT`, `ULL`, `GAP`:** Widely copied across CA/compliance blogs, but **zero** real named company CINs carrying those exact codes in positions 13–15 were confirmed during this audit. (Earlier search results matching strings like "FLC", "ULL", or "GAP" returned companies that merely had those letters in their *name*, while their CIN still carried `PTC` — a classic false-positive trap in web research.)
4. **`NPO` and `ULC` as official MCA CIN codes:** Appears to be blog terminology confusion for `NPL` and `ULT`/`ULL`.
5. **Unverified individual verification of all 37 codes in Table 4A:** Phase 1 listed 37 baseline state/UT codes in Table 4A, yet **20 smaller states/UTs** (`AN`, `AR`, `AS`, `CH`, `DD`, `DN`, `GA`, `GJ`, `HP`, `HR`, `JH`, `LD`, `MN`, `MP`, `MZ`, `NL`, `PB`, `RJ`, `SK`, `TR`) were carried from cross-checked secondary/`data.gov.in` lists without verifying a live named company CIN for each code individually during these sessions.
6. **Hard prohibition of `00000` NIC, `000000` CIN serial, or `0000` LLPIN serial:** No official MCA rule document confirming these values can never occur (even as legacy migration artifacts) was inspected.
7. **Hard prohibition of incorporation year `< 1850`:** Unverified lower bound.
8. **Exact FCRN length (6 vs. 7 chars) and FLLPIN format (`F`-prefix vs. `AAA-NNNN`):** Secondary sources contradict each other; no official MCA specification PDF was directly inspected.
9. **Universal MCA V3 rejection of unhyphenated LLPINs:** Inferred from secondary compliance articles, not directly tested against MCA V3 webforms.
10. **CBDT JSON regexes (`ITR-5`/`ITR-6`) as proof of MCA positional syntax:** As shown in §3, CBDT's unanchored patterns prove only CBDT's outer field validation rules.
11. **Use of `ITR-5` / `ITR-6` business codes to decode CIN NIC digits:** Confirmed distinct taxonomies; must never be mixed.

---

## 5. Unresolved Questions

These questions **cannot** be answered defensibly from static blog searches alone. They require inspecting live **MCA Company/LLP Master Data CSV extracts** (via `data.gov.in`) or **actual 2026 MCA V3 Certificates of Incorporation (INC-11 / Form 16 / FC-1 / Form 30)**:

1. **Exact distinct set of CIN positions 7–8 codes across live MCA Master Data:**
   - Do real records exist for `TS`, `OD`, `UT`, `UK`, `LA`, `AD`?
   - For incorporations on/after **16 February 2026** (S.O. 4850(E) / S.O. 6112(E)), does MCA21 V3 emit `DC`, `MR`, `ME`, `WR`, `UW`, or retain `DL`, `MH`, `WB`, `UP`?
   - Confirm each of the 20 smaller State/UT codes listed in §4 item 5 against live MCA records.
2. **Exact distinct set of CIN positions 13–15 codes across live MCA Master Data:**
   - Confirm whether `FLC`, `ULT`, `ULL`, `GAP` appear in real records and check whether any undocumented 3-letter codes exist (and confirm absence/presence of `NPO`, `ULC`).
3. **NIC-2025 (6 digits) integration roadmap:** MoSPI released 6-digit NIC-2025 on 18 November 2025. Has MCA announced (or will it announce) whether CIN remains 21 characters with NIC-2008/truncated codes, or changes format?
4. **Anomaly prevalence in MCA Master Data:** Do any genuine active/inactive MCA records carry `00000` NIC, `000000` ROC serial, `0000` LLPIN serial, pre-1850 incorporation years, or `OPC` with `year < 2014`?
5. **Exact official formats of FCRN and FLLPIN:** Required only if Phase 2+ decides to formally support (rather than just detect/reject) foreign entity identifiers.
6. **LLPIN rollover behavior beyond `AZZ-9999` / `ZZZ-9999`:** Long-term curiosity (no immediate impact at current registration counts).

---

## 6. Recommended Validation Severity for Each Rule

Severity definitions:
- **A. Hard error** — Identifier cannot satisfy the documented syntactic format (always rejected as invalid).
- **B. Warning** — Structurally plausible, but some metadata/formatting is unknown, disputed, unusual, or normalized.
- **C. Informational notice** — Valid format accompanied by helpful historical, batch, or explanatory context (never invalidates the identifier).
- **D. Unsupported** — Insufficient evidence to implement the rule as stated (must **not** be enforced).

### 6.1 Core Structural Baseline (Reference)

| Rule | Severity | Rationale & Evidence |
| :--- | :--- | :--- |
| CIN length ≠ 21 (after allowed outer trimming) | **A. Hard error** | Directly verified: `metadata.pdf` p. 1; CBDT ITR-6 schema. |
| CIN Pos. 1 not `L` or `U` | **A. Hard error** | Directly verified: `metadata.pdf` p. 1 (`Listing Status (L/U)`). |
| CIN Pos. 2–6, 9–12, or 16–21 contains non-digit | **A. Hard error** | Directly verified: `metadata.pdf` p. 1–2. |
| CIN Pos. 7–8 or 13–15 contains non-letter | **A. Hard error** | Directly verified: `metadata.pdf` p. 1–2. |
| LLPIN does not match `^[A-Z]{3}-[0-9]{4}$` (after any enabled normalization) | **A. Hard error** | Corroborated by real MCA/SEBI filings and CBDT ITR-5 length `{8}`. |
| Internal spaces/hyphens inside CIN (e.g., `U 74140 DL ...`) | **A. Hard error** *(strict default)* | Canonical CIN has no separators (`metadata.pdf`, ITR-6 `[A-Z0-9]{21}`). Optional strip-and-warn mode is a UX choice. |

### 6.2 Audited Evaluation of All 13 Requested Rules

| # | Rule / Input Case | Recommended Severity | Notes & Explicit Category D Boundary |
| :---: | :--- | :--- | :--- |
| **1** | **Unknown NIC codes** *(not present in NIC-2008 table)* | **C. Informational notice** | Legacy companies legitimately carry NIC-1998/2004 codes. **D. Unsupported:** Treating absence from NIC-2008 as a Hard Error or even claiming it is "likely invalid" without NIC-1998/2004 concordance. |
| **2** | **NIC `99999`** | **C. Informational notice** | Confirmed on real active listed and PSU companies (`L99999MH1863PLC000002`, `L99999KL1960GOI082753`, `U99999MH1970SGC014574`). **D. Unsupported:** Rejecting or warning as "dummy/fake." |
| **3** | **NIC `00000`** | **B. Warning** | Not a valid NIC-2008 sub-class; often a legacy/migration anomaly. **D. Unsupported:** Hard-rejecting as officially impossible without checking live MCA master data. |
| **4** | **Unknown company type codes** *(outside corroborated 8 + secondary 4, incl. `NPO`/`ULC`)* | **B. Warning** | Flag `NPO`/`ULC` specifically as *possible informal alias for `NPL`/`ULT`/`ULL`*; flag other `[A-Z]{3}` as *unrecognized/undocumented*. **D. Unsupported:** Hard-rejecting unknown `[A-Z]{3}` without an exhaustive official MCA enum. |
| **5** | **Transitional / unverified state codes** *(`TS`, `OD`, `UT`, `LA`, `UK`, `CG`, `ME`, `MI`, `BH`, `DC`, `MR`, `WR`, `UW`, `AD`)* | **B. Warning** | Flag as *unverified/transitional/disputed code — verify on MCA*. Note `ME` collision (Meghalaya vs. claimed Nagpur ROC). **D. Unsupported:** Either hard-rejecting them OR presenting them as officially confirmed. |
| **6** | **Historical / multi-ROC confirmed state codes** *(`OR`, `UR`, `DD`, `DN`, `PN`, `TZ`, `LH`, `JK`, `TG`, `AP`)* | **C. Informational notice** | Confirmed real jurisdictions (add helpful context, e.g., `PN` = ROC Pune, Maharashtra; `TZ` = ROC Coimbatore, Tamil Nadu; `LH`/`JK` = Ladakh/J&K). |
| **7** | **Future incorporation years** *(`year > currentYear` in IST / UTC+05:30)* | **A. Hard error** | A company cannot have an incorporation year in the future. Use IST calendar year (`UTC+05:30`), not UTC midnight near New Year's Eve. |
| **8** | **Pre-1956 incorporation years** | **C. Informational notice** (`1850–1955`) / **B. Warning** (`< 1850`) | `1850–1955` is explicitly valid under Sec. 2(67), Companies Act, 2013 (e.g., 1863, 1907). **D. Unsupported:** Hard-rejecting `< 1850` (downgraded from Phase 1 — no official `1850` floor exists). |
| **9** | **OPC incorporation-year anomalies** *(`OPC` with `year < 2014`)* | **B. Warning** | Explain *both* possibilities: pre-2014 private company converted into OPC (retains original year), OR data anomaly — verify on MCA. **D. Unsupported:** Hard-rejecting or labeling "historically impossible." |
| **10** | **Zero registration numbers** *(CIN `000000`, LLPIN `0000`)* | **B. Warning** | Suspicious placeholder/anomaly (LLPIN began at `AAA-0001`). **D. Unsupported:** Hard-rejecting as officially proven impossible without live MCA master-data check. |
| **11** | **Missing LLPIN hyphens** *(7-char `AAANNNN`)* | **B. Warning** *(recommended normalize-and-warn)* | Auto-format to canonical `AAA-NNNN` with formatting warning in default bulk mode; optionally allow a strict-canonical toggle returning **A. Hard error**. |
| **12** | **Duplicate identifiers** *(post-normalization duplicates in a batch)* | **C. Informational notice** | Batch-level flag citing duplicate count and row references. Does **not** make the identifier syntactically invalid. |
| **13** | **Non-ASCII characters** | **A. Hard error** *(letters, digits, symbols, control chars)* / **B. Warning** *(copy-paste normalization)* | Hard-reject non-ASCII letters/digits/symbols/control chars. Optionally normalize leading UTF-8 BOM (`\uFEFF`), boundary NBSP (`\u00A0`), and Unicode dashes (`–`, `—`, `−`, `‐`, `‑`) at LLPIN pos. 4 with **B. Warning**. |

### 6.3 Additional Rules Explicitly Excluded as **D. Unsupported**

Do **not** implement any of the following in Phase 2:
- Decoding State, ROC, Year, Industry, or Entity Type from an LLPIN.
- Hard-rejecting `L` + `PTC` (or `L` + `OPC` as syntax error; keep `L` + `OPC`/`PTC` as advisory **B. Warning** only, citing Rule 2A).
- Hard-rejecting `FTC` vs. `PTC` based on whether a company name looks "foreign."
- Claiming `FLC`, `ULT`, `ULL`, or `GAP` are primary-verified official codes.
- Presenting CBDT ITR-5/ITR-6 JSON schemas as proof of MCA's internal positional LLPIN/CIN rules.
- Using CBDT ITR business codes to decode CIN positions 2–6.

---

## 7. Final Recommended Product Decisions

### 7.1 Decisions Safe to Make Now (Ready for Phase 2)

| Question | Available choices | Recommended decision | Reason | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| Core CIN syntactic regex | (a) Loose `[A-Z0-9]{21}` (b) Segment regex `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` | **(b) Segment regex** | Enables accurate position-level error messages and decoding; strictly matches documented 6-segment layout. | Official `metadata.pdf` p. 1–2 (Direct). |
| Core LLPIN canonical format & decoding | (a) Treat as 7 chars without hyphen (b) Canonical 8 chars `^[A-Z]{3}-[0-9]{4}$`, opaque | **(b) Canonical 8 chars, opaque** | Matches Form 16, SEBI filings, and CBDT length `{8}`; avoids fabricating non-existent state/year metadata. | Real SEBI/MCA filings; CBDT `ITR-5` schema (length/charset corroboration). |
| Label for CIN positions 7–8 | (a) "State / UT Code" (b) "State / ROC Jurisdiction Code" | **(b) "State / ROC Jurisdiction Code"** | Multi-ROC codes `PN` (Pune) and `TZ` (Coimbatore) coexist with `MH` and `TN`. | Real listed CINs (Bajaj Auto, Bharat Forge, LMW, Elgi). |
| Confirmed jurisdiction code list baseline | (a) Exclude `PN`/`TZ`/`LH`/`TG` (b) Include `PN`, `TZ`, `LH`, `JK`, `TG`, `OR`, `UR` as recognized | **(b) Include all corroborated codes** | Eliminates false warnings on major active listed companies and real Ladakh/Telangana/Odisha/Uttarakhand entities. | Corroborated real company CINs (§2) + `org-id.guide` (`UR`). |
| Result status taxonomy & disclaimer | (a) Binary "Valid / Invalid" (b) 3-state (`Valid` / `Valid with Warnings` / `Invalid`) + Info + disclaimer | **(b) 3-state + Info + explicit "Not MCA Registry-Verified" disclaimer** | Neither CIN nor LLPIN has a check digit; binary "Valid" misleads users into assuming MCA existence/active status. | `metadata.pdf` (no check digit); `org-id.guide` (live lookup requires CAPTCHA). |
| Incorporation year bounds | (a) Hard floor `1956` (b) Hard floor `1850` (c) Hard error only if `> currentISTYear`; `< 1850` Warning; `1850–1955` Info | **(c) `> currentISTYear` Error; `< 1850` Warning; `1850–1955` Info** | Avoids rejecting legitimate pre-1956 (or hypothetical pre-1850) companies; prevents false errors near IST/UTC year boundary. | `Definitions_Article.pdf` Sec. 2(67) (Direct); Bombay Burmah (1863). |
| `OPC` with year `< 2014` | (a) Hard error (b) Warning mentioning conversion possibility | **(b) Warning mentioning conversion** | Pre-2014 private companies converted to OPC keep original incorporation year. | MCA conversion mechanics (Secondary). |
| NIC `99999`, `00000`, and zero serials | (a) Reject all (b) `99999` Info; `00000` / `000000` / `0000` Warning | **(b) `99999` Info; zeroes Warning** | Real listed/PSU companies carry `99999`; zero values lack official prohibition evidence. | Real CINs `L99999MH1863PLC000002`, `L99999KL1960GOI082753`. |
| Case folding, outer whitespace & duplicates | (a) Reject lowercase/whitespace (b) Trim, uppercase, deduplicate post-normalization with notices | **(b) Normalize with transparent notices + preserve raw input** | Bulk spreadsheet/email inputs frequently contain trailing spaces, lowercase text, and duplicates. | UX best practice + auditability requirement. |
| Non-ASCII chars | (a) Strip all non-ASCII silently (b) Hard error on non-ASCII letters/digits; Warning on normalized Unicode dashes/BOM/NBSP | **(b) Hard error on content; Warning on typographic punctuation** | Prevents silent corruption while tolerating harmless Word/PDF copy-paste dashes in LLPINs. | Technical correctness + bulk UX safety. |

### 7.2 Decisions Requiring Further Evidence or Human Approval Before Coding

| Question | Available choices | Recommended decision | Reason | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| Default handling of missing LLPIN hyphen (`AAB1234`) | (a) Hard error (b) Normalize to `AAB-1234` with Warning (c) User toggle defaulting to (b) | **(c) Toggle defaulting to (b) normalize-and-warn** *(needs human sign-off)* | Users frequently omit hyphens in spreadsheets; strict toggle supports compliance-grade checking. | Real-world bulk UX vs. MCA canonical `AAA-NNNN`. |
| NIC lookup table bundling | (a) Format-only (`\d{5}`) (b) Bundle MoSPI NIC-2008 (advisory decoding only) (c) Bundle NIC-2004 + NIC-2008 | **(a) or (b)** *(needs human sign-off on bundle size & scope)* | NIC-2008 covers modern incorporations cleanly but mis-describes legacy NIC-2004 CINs unless clearly labeled "NIC-2008 match — legacy companies may use NIC-1998/2004." | MoSPI `nic_2008_17apr09.pdf` (Direct). |
| Post-S.O. 4850(E) & unverified transitional state codes (`TS`, `OD`, `UT`, `LA`, `UK`, `DC`, `MR`, `ME`, `WR`, `UW`, `AD`) | (a) Hard error (b) Warning (unverified/disputed) (c) Wait for live `data.gov.in` CSV audit | **(b) Warning now; verify via `data.gov.in` CSV before promoting any code** | Zero verified real named CINs for these codes in this audit; prevents false rejections without inventing official status. | **Unresolved** (§4, §5). |
| Secondary-only company type codes (`FLC`, `ULT`, `ULL`, `GAP`) | (a) Omit from lookup (Warning) (b) Include labeled *"Secondary-documented (unverified on live MCA extract)"* (c) Verify via `data.gov.in` CSV first | **(b) with transparent badge, or (c)** *(needs human sign-off)* | Honest labeling avoids claiming official proof while still aiding reviewers if encountered. | **Unresolved** (§4, §5). |
| Smaller State/UT codes (20 codes not individually checked against live CINs) | (a) Accept as baseline per consistent secondary lists (b) Verify all 20 via `data.gov.in` CSV | **(b) Recommended low-effort check before release; safe as provisional baseline meanwhile** | Closes the last empirical gap in Table 4A. | Secondary consistency (§4 item 5). |
| Out-of-scope identifier hints (`FCRN`, `FLLPIN`, `PAN`, `GSTIN`, `DIN`) | (a) Generic "Invalid CIN/LLPIN" (b) Diagnostic hint ("Looks like a PAN/FCRN — out of scope") | **(b) Optional hint** *(needs human sign-off; avoid claiming FCRN/FLLPIN validity)* | Reduces user confusion when mixed tax/corporate columns are pasted. | FCRN/FLLPIN exact grammar **Unresolved**. |

---

## 8. Source References

### 8.1 Official Government Sources — Directly Inspected

| Source | URL | Section / Field Inspected | Inspection Method |
| :--- | :--- | :--- | :--- |
| MCA CDM — Metadata PDF (3 pp.) | https://mcacdm.nic.in/docs/metadata.pdf | Page 1 (`CIN`, `State Code`), Page 2 (`Company Class`, `Company Industrial Classification`) | Downloaded & visually inspected all 3 pages (`www.` subdomain failed TLS `SEC_E_WRONG_PRINCIPAL`) |
| MCA CDM — Important Terms & Definitions PDF (9 pp.) | https://mcacdm.nic.in/docs/Definitions_Article.pdf | Companies Act, 2013 Sec. 2(20), 2(42), 2(45), 2(52), 2(62), 2(67), 2(68), 2(71), 2(87), 2(92) | Downloaded & extracted full text |
| MoSPI / CSO — NIC-2008 PDF (193 pp.) | https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf | Preface, Part I pp. 6–11 (NIC-1998/2004/2008 hierarchy & 1,304 sub-classes) | Downloaded & extracted text |
| CBDT — ITR-5 AY 2026-27 JSON Schema V1.1 | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-5_2026_Main_V1.1.json | `LLPINissuedByMCA` (line 453), `LLPIdentificationNo` (line 2400), `nonEmptyString` (line 22959) | Downloaded & inspected JSON |
| CBDT — ITR-6 AY 2026-27 JSON Schema V1.0 | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-6_2026_Main_V1.0.json | `CINissuedByMCA` (line 394), `nonEmptyString` (line 28328) | Downloaded & inspected JSON |

### 8.2 Official Government Portals & Notifications — Referenced / Access Restricted

- **MCA Portal / Find CIN:** https://www.mca.gov.in/ and https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html *(HTTP `403` to CLI client; CAPTCHA confirmed via `org-id.guide`)*
- **OGD Platform India (MCA Master Data CSVs):** https://data.gov.in/search *(referenced via `org-id.guide`)*
- **Gazette Notifications & Statutory Amendments** *(search-referenced, full Gazette PDFs not downloaded)*:
  - Companies (Specification of Definitions Details) Second Amendment Rules, 2021 (**Rule 2A**, w.e.f. 1 April 2021)
  - MCA Notification **S.O. 4850(E)** (23 October 2025; Gazette 24 October 2025) & Amending Notification **S.O. 6112(E)** (30 December 2025; effective 16 February 2026)
  - PIB / MoSPI release on **NIC-2025** (18 November 2025)

### 8.3 Institutional Open-Data Standards — Directly Inspected

- **org-id.guide — `IN-MCA`:** https://org-id.guide/list/IN-MCA *(full HTML read; confirmed scheme scope, CAPTCHA requirement, `data.gov.in` CSV column, and real `UR` CIN examples)*

### 8.4 Secondary Sources Newly Used in This Audit (Search-Corroborated)

Used solely to verify real named company CINs, statutory rule summaries, and source contradictions (search results resolved through redirects; root domains listed):

- **Corporate / Exchange Disclosures:** `nseindia.com` (Paradeep Phosphates CIN change), `bharatforge.com` (Bharat Forge `PN` CIN), `ptlonline.com` (Prime Urban `TZ` CIN), `bseindia.com`, `sebi.gov.in` (real LLPIN filings)
- **Corporate Registry Aggregators:** `zaubacorp.com`, `tofler.in`, `tracxn.com`, `credhive.in`, `geospatialworld.net`, `indiansalahkar.com` (used to cross-check real named company CINs for `PN`, `TZ`, `TG`, `OR`, `UR`, `LH`, `JK`, `OPC`, `NPL`, `FTC`, `GAT`, `PTC`, `PLC`, `GOI`, `SGC`, `99999`, and `AAC-` LLPINs)
- **Legal / Tax Commentary:** `taxguru.in`, `azbpartners.com`, `simpliance.in` (Rule 2A text and scope), `ibclaw.in`, `sbrcllp.com` (S.O. 4850(E) / S.O. 6112(E)), `thehindu.com`, `thenewsminute.com`, `thinkbizfilings.com` (Telangana `TS`/`TG` reporting), `falconebiz.com`, `complykart.com`, `cspratik.com`, `companysregistration.com`, `eazyreach.app`, `indiafilings.com`, `quicko.com` *(flagged for incorrect LLPIN claim)*, `taxcaller.com` *(flagged for incorrect LLPIN claim)*
