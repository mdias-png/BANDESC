CREATE TABLE classrooms (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL UNIQUE
);
CREATE TABLE users (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 login text NOT NULL UNIQUE, name text NOT NULL, password_hash text NOT NULL,
 role text NOT NULL CHECK (role IN ('student','teacher','manager','operator','auditor')),
 classroom_id bigint REFERENCES classrooms(id), active boolean NOT NULL DEFAULT true,
 must_change boolean NOT NULL DEFAULT true,
 CHECK ((role='student')=(classroom_id IS NOT NULL))
);
CREATE TABLE sessions (
 token_hash text PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id),
 expires_at timestamptz NOT NULL
);
CREATE TABLE login_attempts (
 login text PRIMARY KEY, window_start timestamptz NOT NULL, attempts integer NOT NULL
);
CREATE TABLE periods (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title text NOT NULL,
 starts_on date NOT NULL, ends_on date NOT NULL,
 budget_cents integer NOT NULL CHECK (budget_cents>=0),
 cdu_cents integer NOT NULL CHECK (cdu_cents>0),
 reserve_percent integer NOT NULL CHECK (reserve_percent BETWEEN 0 AND 99),
 elo_provision_cdu integer NOT NULL CHECK (elo_provision_cdu>=0),
 state text NOT NULL CHECK (state IN ('draft','open','closed')) DEFAULT 'draft',
 CHECK (ends_on>=starts_on AND ends_on-starts_on BETWEEN 6 AND 55)
);
CREATE UNIQUE INDEX one_open_period ON periods ((state)) WHERE state='open';
CREATE TABLE enrollments (
 period_id bigint REFERENCES periods(id), student_id bigint REFERENCES users(id),
 classroom_id bigint NOT NULL REFERENCES classrooms(id),
 PRIMARY KEY(period_id,student_id)
);
CREATE TABLE rule_versions (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 period_id bigint NOT NULL REFERENCES periods(id), code text NOT NULL,
 version integer NOT NULL CHECK(version>0), title text NOT NULL,
 pillar text NOT NULL CHECK(pillar IN ('consistencia','superacao','destaque')),
 evidence text NOT NULL, owner_role text NOT NULL CHECK(owner_role IN ('teacher','manager')),
 cdu integer NOT NULL CHECK(cdu BETWEEN 0 AND 10000),
 xp integer NOT NULL CHECK(xp BETWEEN 0 AND 10000),
 weekly_limit integer NOT NULL CHECK(weekly_limit BETWEEN 1 AND 35),
 enabled boolean NOT NULL DEFAULT true, created_by bigint NOT NULL REFERENCES users(id),
 created_at timestamptz NOT NULL DEFAULT now(), CHECK(cdu>0 OR xp>0),
 UNIQUE(period_id,code,version)
);
CREATE UNIQUE INDEX one_enabled_rule ON rule_versions(period_id,code) WHERE enabled;
CREATE TABLE quotas (
 period_id bigint REFERENCES periods(id), user_id bigint REFERENCES users(id),
 classroom_id bigint REFERENCES classrooms(id), block_no integer CHECK(block_no IN (0,1)),
 cdu_limit integer NOT NULL CHECK(cdu_limit>=0), xp_limit integer NOT NULL CHECK(xp_limit>=0),
 PRIMARY KEY(period_id,user_id,classroom_id,block_no)
);
CREATE TABLE ledger (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 period_id bigint NOT NULL REFERENCES periods(id), student_id bigint NOT NULL REFERENCES users(id),
 classroom_id bigint NOT NULL REFERENCES classrooms(id),
 actor_id bigint NOT NULL REFERENCES users(id), actor_role text NOT NULL CHECK(actor_role IN ('teacher','manager')),
 rule_id bigint NOT NULL REFERENCES rule_versions(id), rule_code text NOT NULL,
 event_key text NOT NULL, happened_on date NOT NULL, week_no integer NOT NULL CHECK(week_no BETWEEN 0 AND 7),
 block_no integer NOT NULL CHECK(block_no IN (0,1)), cdu integer NOT NULL CHECK(cdu>=0),
 xp integer NOT NULL CHECK(xp>=0), evidence text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(period_id,student_id,event_key)
);
CREATE INDEX ledger_student_period ON ledger(period_id,student_id,week_no);
CREATE INDEX ledger_actor_quota ON ledger(period_id,actor_id,classroom_id,block_no);
CREATE TABLE audit_log (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id bigint REFERENCES users(id),
 action text NOT NULL, entity text NOT NULL, detail jsonb NOT NULL DEFAULT '{}',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION forbid_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Histórico não pode ser alterado'; END; $$;
CREATE TRIGGER ledger_append_only BEFORE UPDATE OR DELETE ON ledger FOR EACH ROW EXECUTE FUNCTION forbid_history_change();
CREATE TRIGGER audit_append_only BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION forbid_history_change();
