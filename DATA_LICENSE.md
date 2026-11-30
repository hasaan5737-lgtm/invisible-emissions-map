# Methane dataset attribution

**Provider** — United Nations Environment Programme (UNEP), International Methane Emissions Observatory (IMEO), Eye on Methane / Methane Alert and Response System (MARS).

**Dataset** — World's Top 50 Methane Emitters, November 2026 snapshot. [Original download](https://methanedata.unep.org/download-dataset) and [data dictionary](https://methanedata.unep.org/dict-top-emitters).

**Licence** — [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/). This applies to the adapted methane data.

`data/methane-sources.json` is the supplied educational adaptation of the original CSV. The conversion normalized field names and added UTC suffixes to timestamps. Missing feedback is represented as JSON `null`. The website groups three original coal sectors for the filter and legend, and retains the original labels in source details. The adaptation retains all 50 source records.

The site uses the snapshot to teach satellite observation and coordination on methane mitigation. It is an independent educational project.
