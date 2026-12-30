import type { DocumentType, KnowledgeDocument } from '../features/knowledge-base/state'

// Small, isolated fixtures for store tests.
const examples: [string, DocumentType, string, string, string][] = [
  ['PostgreSQL Installation Guide', 'Documentation', 'PostgreSQL Docs', '2026-05-18',
    'The Linux installation checklist covers package selection, cluster initialization, and service startup. Confirm the server version with SELECT version() from psql.'],
  ['Resolving Connection Timeouts', 'Troubleshooting Guide', 'Support Wiki', '2026-05-17',
    'The application timed out while connecting to the primary. Compare the configured host and port with the server settings and check the connection pool wait time.'],
  ['How to Reset a User Password', 'FAQ', 'Support Portal', '2026-05-16',
    'Where can a user change their own password? The interactive psql password prompt lets the user enter a new value without including it in a SQL statement.'],
  ['PostgreSQL 17.2 Release Notes', 'Release Notes', 'PostgreSQL Docs', '2026-05-15',
    'Demo maintenance summary for the support team. Review client compatibility and replay the reporting workload in staging before scheduling the update.'],
  ['Index Types and Usage', 'Documentation', 'PostgreSQL Docs', '2026-05-14',
    'B-tree indexes support equality and range comparisons. GIN indexes are useful for searching composite values such as arrays. Compare query plans with EXPLAIN.'],
  ['Diagnosing Slow Queries', 'Troubleshooting Guide', 'Internal Wiki', '2026-05-12',
    'Identify statements with high execution times in pg_stat_statements. Compare row estimates with the observed results in a test environment and review sequential scans.'],
  ['What Is Write-Ahead Logging?', 'FAQ', 'Support Portal', '2026-05-11',
    'Write-ahead logging (WAL) records changes before the corresponding data pages are written. Crash recovery can replay those records.'],
  ['Backup and Restore with pg_dump', 'Documentation', 'PostgreSQL Docs', '2026-05-10',
    'A custom-format archive created by pg_dump can be read by pg_restore. Test restores in an isolated database and verify object counts.'],
  ['Monitoring Replication Lag', 'Documentation', 'Internal Wiki', '2026-05-09',
    'Inspect pg_stat_replication on the primary and compare write, flush, and replay positions. Note whether the standby is serving long-running queries.'],
  ['Too Many Clients Connected', 'Troubleshooting Guide', 'Support Wiki', '2026-05-08',
    'Group sessions by application name in pg_stat_activity. Compare the pool sizes of all application instances with the connection limit.'],
  ['PostgreSQL 17.1 Update', 'Release Notes', 'Release Bulletin', '2026-05-07',
    'Example rollout notes. The staging upgrade completed and the team verified scheduled backups and the connection pool smoke test.'],
  ['When Does Autovacuum Run?', 'FAQ', 'Support Portal', '2026-05-06',
    'The autovacuum launcher schedules work using table statistics and configured thresholds. Check the last autovacuum time in pg_stat_user_tables.'],
  ['Using JSONB Columns', 'Documentation', 'PostgreSQL Docs', '2026-05-05',
    'JSONB stores structured attributes alongside relational columns. Use the containment operator to filter rows that include a required set of properties.'],
  ['Investigating Lock Contention', 'Troubleshooting Guide', 'Internal Wiki', '2026-05-04',
    'Inspect waiting sessions and use pg_blocking_pids to identify blockers. Review the transaction start time and the application responsible for each lock.'],
  ['Can I Rename a Schema?', 'FAQ', 'Support Portal', '2026-05-03',
    'A schema owner with the required database privileges can rename a schema. Review application search paths and schema-qualified queries before the change.'],
  ['PostgreSQL 17 Overview', 'Release Notes', 'Release Bulletin', '2026-05-02',
    'Demo launch notes. The database team plans to evaluate incremental backups and compare maintenance windows on a copy of the reporting cluster.'],
  ['Understanding Transaction Isolation', 'Documentation', 'PostgreSQL Docs', '2026-05-01',
    'Read committed uses a fresh snapshot for each statement. Repeatable read keeps a consistent snapshot across successive reads in a transaction.'],
  ['Disk Usage After Large Deletes', 'Troubleshooting Guide', 'Support Wiki', '2026-04-29',
    'A regular vacuum makes space reusable inside the table. Check for old transactions that prevent removal of obsolete row versions.'],
  ['Where Are Server Logs Stored?', 'FAQ', 'Support Portal', '2026-04-27',
    'The logging destination depends on the server configuration. Inspect log_destination and logging_collector, then check log_directory if logging to files.'],
  ['Configuring Full Text Search', 'Documentation', 'PostgreSQL Docs', '2026-04-26',
    'A tsvector represents normalized terms in a document. A tsquery represents the search expression. Use the same language configuration for both.'],
  ['PostgreSQL 16 Maintenance Update', 'Release Notes', 'Release Bulletin', '2026-04-25',
    'Sample maintenance record for the legacy application. The team compared execution plans and validated the nightly export after the update.'],
  ['Missing Relation Errors', 'Troubleshooting Guide', 'Support Wiki', '2026-04-24',
    'Verify the current database, schema search path, and identifier capitalization. Check whether the deployment applied the expected migration.'],
  ['What Is a Materialized View?', 'FAQ', 'Support Portal', '2026-04-23',
    'A materialized view stores the result of a query. The data remains unchanged until a refresh, so reports should display the refresh time.'],
  ['Table Partitioning Basics', 'Documentation', 'PostgreSQL Docs', '2026-04-22',
    'Range partitioning divides rows using non-overlapping boundaries. A monthly event table can use the event timestamp as its partition key.'],
]

const demoDocuments: KnowledgeDocument[] = examples.map(
  ([title, type, source, date, content], i) => ({
    id: `demo-${i + 1}`, title, type, source, content, createdAt: date + 'T12:00:00Z',
  }),
)

export async function loadDemoDocuments() {
  return [...demoDocuments]
}
