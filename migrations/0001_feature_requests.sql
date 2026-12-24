CREATE TABLE IF NOT EXISTS feature_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(title) BETWEEN 6 AND 100),
  details TEXT NOT NULL CHECK(length(details) BETWEEN 12 AND 600),
  author TEXT,
  published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS feature_visibility ON feature_requests(published, author);

CREATE TABLE IF NOT EXISTS feature_votes (
  request_id INTEGER NOT NULL REFERENCES feature_requests(id) ON DELETE CASCADE,
  voter TEXT NOT NULL,
  PRIMARY KEY (request_id, voter)
);

INSERT OR IGNORE INTO feature_requests (title,details,published) VALUES
('Export a mailto link as a QR code','Download a PNG or SVG for a printed sign so people can scan it to start a prefilled email.',1),
('Compare spam reports side by side','See whether authentication and content scores improved after changing an email.',1),
('Select individual email permutations','Pick just the address patterns you want to verify or export.',1),
('Customize email export columns','Include domains, classifications and occurrence counts in an extracted CSV list.',1),
('Compare two email verification lists','Highlight addresses that changed status since the last validation export.',1),
('Check BIMI readiness','Find out which domain settings still need work before a brand logo can appear in inboxes.',1);
