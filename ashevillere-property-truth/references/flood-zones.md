# Flood zone reference

Source: FEMA National Flood Hazard Layer, MapServer layer 28, queried at the
address point in WGS84.

## Zone codes

| Code | Meaning | Special Flood Hazard Area |
|---|---|---|
| `A` | 1% annual chance floodplain, no base flood elevation determined | Yes |
| `AE` | 1% annual chance floodplain, base flood elevation determined | Yes |
| `AH` | Shallow flooding, 1–3 ft depth | Yes |
| `AO` | Shallow sheet flow | Yes |
| `AR` | Temporary restoration zone (flood control being restored) | Yes |
| `A99` | 1% floodplain protected by federal flood control | Yes |
| `V` | Coastal high hazard (not applicable to Buncombe County) | Yes |
| `VE` | Coastal high hazard (not applicable to Buncombe County) | Yes |
| `X` | Outside the 1% annual chance floodplain | No |
| `D` | Undetermined hazard | No |

Federally backed mortgages require flood insurance when the property sits in a
Special Flood Hazard Area. That is a lending requirement, not this tool's
opinion.

## What "X" does and does not mean

Zone `X` means outside the 1% annual chance floodplain. It does not mean the
property has never flooded, cannot flood from flash runoff or a culvert, or is
safe from any storm. Hurricane Helene damaged many parcels outside mapped SFHA
boundaries, which is exactly why the damage panel exists separately.

Do not characterize zone X as "no flood risk." Say "outside the mapped 1%
annual chance floodplain."

## What `no-match` means

The FEMA layer returned no polygon at the point. Possibilities:

- the area is genuinely unmapped
- the point falls in a sliver between polygons
- the effective FIRM does not cover that location
- the coordinates are slightly off the parcel

This is **not** the same as zone X and must not be reported as such. Point the
user at the FEMA Flood Map Service Center or the county GIS.

## NC FRIS

North Carolina's own flood mapping (FRIS, `fris.nc.gov`) sometimes differs from
FEMA's, and a state layer can be more current than the adopted federal map.
This skill queries FEMA's NFHL directly. If a user needs the state view, send
them to `fris.nc.gov` or Buncombe County's hosted FRIS layer rather than
asserting two sources agree.

## LOMA / LOMR

A Letter of Map Amendment (LOMA) or Letter of Map Revision (LOMR) can move a
parcel out of an SFHA even though the effective map still shows it inside. This
skill does **not** check LOMA/LOMR status. If a user's property shows inside an
SFHA but they believe it was removed, tell them to ask the county or FEMA for
the LOMA/LOMR and note that this tool did not check it.
