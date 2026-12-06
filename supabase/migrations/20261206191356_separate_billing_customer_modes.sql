-- Preserve the Test customer while creating an independent Live customer for the same user.
alter table public.billing_customers
  drop constraint billing_customers_pkey;
alter table public.billing_customers
  add constraint billing_customers_pkey primary key (user_id, stripe_livemode);
