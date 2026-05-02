-- ─────────────────────────────────────────────────────────────────────────────
-- Migration 008: auto-generate alerts from vitals_readings INSERT
--
-- Reads the columns produced by Group D2 (overall_status, risk_score,
-- is_falling, pulse, blood_oxygen, temperature) and inserts into `alerts`.
-- Does NOT modify any D2-owned column or table.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION generate_vitals_alert()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_severity  TEXT := NULL;
  v_reason    TEXT := NULL;
BEGIN
  -- ── 1. Critical conditions (highest priority, checked first) ─────────────

  -- Falling detected
  IF NEW.is_falling IS TRUE THEN
    v_severity := 'critical';
    v_reason   := 'Fall detected';

  -- D2 overall_status = critical
  ELSIF NEW.overall_status = 'critical' THEN
    v_severity := 'critical';
    v_reason   := format(
      'Critical status: HR %s bpm, SpO2 %s%%, Temp %s°C',
      NEW.pulse, round(NEW.blood_oxygen::numeric, 1), round(NEW.temperature::numeric, 1)
    );

  -- SpO2 critically low
  ELSIF NEW.blood_oxygen IS NOT NULL AND NEW.blood_oxygen < 88 THEN
    v_severity := 'critical';
    v_reason   := format('SpO2 critically low: %s%%', round(NEW.blood_oxygen::numeric, 1));

  -- Risk score critical threshold
  ELSIF NEW.risk_score IS NOT NULL AND NEW.risk_score >= 0.9 THEN
    v_severity := 'critical';
    v_reason   := format('Risk score critical: %s', round(NEW.risk_score::numeric, 2));

  -- ── 2. Warning conditions ─────────────────────────────────────────────────

  -- D2 overall_status = warning (but not critical)
  ELSIF NEW.overall_status = 'warning' THEN
    v_severity := 'warning';
    v_reason   := format(
      'Warning: HR %s bpm, SpO2 %s%%, Temp %s°C',
      NEW.pulse, round(NEW.blood_oxygen::numeric, 1), round(NEW.temperature::numeric, 1)
    );

  -- HR out of range
  ELSIF NEW.pulse IS NOT NULL AND (NEW.pulse < 50 OR NEW.pulse > 120) THEN
    v_severity := 'warning';
    v_reason   := format('Heart rate out of range: %s bpm', NEW.pulse);

  -- SpO2 low (warning level)
  ELSIF NEW.blood_oxygen IS NOT NULL AND NEW.blood_oxygen < 92 THEN
    v_severity := 'warning';
    v_reason   := format('SpO2 low: %s%%', round(NEW.blood_oxygen::numeric, 1));

  -- Temp elevated (warning)
  ELSIF NEW.temperature IS NOT NULL AND NEW.temperature > 38.5 THEN
    v_severity := 'warning';
    v_reason   := format('Elevated temperature: %s°C', round(NEW.temperature::numeric, 1));

  -- Risk score warning threshold
  ELSIF NEW.risk_score IS NOT NULL AND NEW.risk_score >= 0.7 THEN
    v_severity := 'warning';
    v_reason   := format('Risk score elevated: %s', round(NEW.risk_score::numeric, 2));
  END IF;

  -- ── 3. Only insert if we decided to raise an alert ────────────────────────
  IF v_severity IS NOT NULL THEN
    INSERT INTO alerts (device_id, patient_id, ts, severity, reason, payload, acknowledged)
    VALUES (
      NEW.device_id,
      NEW.patient_id,
      NEW.ts,
      v_severity,
      v_reason,
      jsonb_build_object(
        'pulse',         NEW.pulse,
        'blood_oxygen',  NEW.blood_oxygen,
        'temperature',   NEW.temperature,
        'risk_score',    NEW.risk_score,
        'overall_status',NEW.overall_status,
        'is_falling',    NEW.is_falling
      ),
      false
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Attach to vitals_readings INSERT (fires after each new row from device/seed)
DROP TRIGGER IF EXISTS trg_vitals_alert ON vitals_readings;
CREATE TRIGGER trg_vitals_alert
  AFTER INSERT ON vitals_readings
  FOR EACH ROW EXECUTE FUNCTION generate_vitals_alert();
