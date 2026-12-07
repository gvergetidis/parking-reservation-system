-- A reservation may have several payment attempts (for example after a
-- cancelled or failed Stripe Checkout session).
ALTER TABLE payment
DROP CONSTRAINT IF EXISTS uk3llq7oxcs9j7vlujfdf16jmu;

