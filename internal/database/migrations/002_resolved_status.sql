-- Run once on an existing database: relabel excursions that were auto-closed without a QA signature.
UPDATE excursions e SET status = 'RESOLVED'
WHERE e.status = 'DISPOSITIONED'
  AND NOT EXISTS (SELECT 1 FROM dispositions d WHERE d.excursion_id = e.id);
