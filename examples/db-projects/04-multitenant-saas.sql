PRAGMA foreign_keys = ON;
CREATE TABLE tenants (id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL);
CREATE TABLE projects (tenant_id INTEGER NOT NULL REFERENCES tenants(id), id INTEGER NOT NULL, name TEXT NOT NULL, PRIMARY KEY (tenant_id, id));
CREATE INDEX idx_projects_tenant ON projects(tenant_id, name);

INSERT INTO tenants VALUES (1, 'acme'), (2, 'globex');
INSERT INTO projects VALUES (1, 100, 'Alpha'), (2, 100, 'Beta');
SELECT COUNT(*) FROM projects WHERE tenant_id = 1;
