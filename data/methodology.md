# CanopyWatch Data Methodology

## Equity Score Formula

```
Equity Score (0–100) =
  (1 - canopy_deficit_pct / 30) × 35    # canopy component (35%)
  + (income_k / 100) × 30               # income component (30%)
  + (1 - heatPremium_norm) × 20         # heat component (20%)
  + (1 - disability_pct / 40) × 15      # disability component (15%)
```

Higher score = more equitable conditions.

Implementation notes (in `index.html`, functions `equityScore` and `heatRiskScore`):

- `canopy_deficit_pct` = percentage points below the 30% canopy goal (0 if at or above it).
- `heatPremium_norm` = heat premium rescaled 0–1 across the 36 neighborhoods (coolest = 0, hottest = 1).
- Every component is capped to 0–1 before weighting, so scores always stay between 0 and 100. Before November 2026, incomes above $100k or canopy deficits above 30 points could push the raw formula outside that range.
- Scores are calculated when the page loads. They were previously typed by hand and differed from this formula by up to 23 points.

## Heat-Health Risk Index

```
Risk Score (0–100) = 100 × (
    min(1, canopy_deficit_pct / 30) × 0.40
  + heatPremium_norm × 0.30
  + min(1, disability_pct / 40) × 0.30 )
```

## CO₂ Capture Estimate

Based on i-Tree formula: approximately 0.22 tons CO₂ per mature street tree per year,
with neighborhood canopy area estimated from coverage percentage × neighborhood area.

## Stormwater Estimate

EPA EnviroAtlas: 1 acre of urban tree canopy manages approximately 1,600–2,000 gallons
of stormwater annually through interception and evapotranspiration.

## Heat Premium

NOAA/Climate Central urban heat island data combined with Philadelphia-specific
surface temperature analysis from Landsat 8 thermal imagery (2019–2023 average).
